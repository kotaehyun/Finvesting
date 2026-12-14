/**
 * 업비트 지난 일봉 구멍 채우기.
 * 공개 API `GET /v1/candles/days`. count 최대 200, `to`는 그 시각 이전 캔들(업비트 개발자 문서).
 * 이미 있는 날짜는 건드리지 않는다. 오늘(한국 시간) 봉은 넣지 않는다.
 * 기본은 dry-run. APPLY=1 이면 INSERT. DAYS 기본 90. DAYS 상한은 기본 365. DAYS_MAX를 주면 그 값까지(최대 3650).
 * 실행은 사용자가 한다.
 *
 * 실행: pnpm --filter @finvesting/worker exec tsx src/scripts/backfill-upbit-history.ts
 * 적용: APPLY=1 pnpm --filter @finvesting/worker exec tsx src/scripts/backfill-upbit-history.ts
 */
import "../lib/env.js";
import { and, eq, gte } from "drizzle-orm";
import { parseEnvTargets, unionUnique, upbitMarketCode } from "@finvesting/core";
import { db, quotes } from "@finvesting/db";
import { loadQuoteTargets } from "../lib/instruments";

const APPLY = process.env.APPLY === "1";
const DAYS_CAP = Math.min(3650, Math.max(365, Number(process.env.DAYS_MAX ?? 365)));
const DAYS = Math.min(DAYS_CAP, Math.max(1, Number(process.env.DAYS ?? 90)));
const PAGE = 200;
const GAP_MS = Number(process.env.UPBIT_GAP_MS ?? 150);
const period1 = new Date(Date.now() - DAYS * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
const today = new Date().toLocaleString("sv-SE", { timeZone: "Asia/Seoul" }).slice(0, 10);

type Candle = {
  candle_date_time_kst: string;
  opening_price: number;
  high_price: number;
  low_price: number;
  trade_price: number;
  candle_acc_trade_volume: number;
};

const { upbit } = await loadQuoteTargets();
const fromDb = upbit.map((i) => upbitMarketCode(i.symbol));
const fromEnv = parseEnvTargets(process.env.UPBIT_TARGETS).map(upbitMarketCode);
const markets = unionUnique(fromDb, fromEnv);
console.log(`업비트 마켓 ${markets.length}개 · ${period1}부터 · ${APPLY ? "적용" : "dry-run"}`);

let inserted = 0;
let failed = 0;
for (const market of markets) {
  const held = upbit.find((i) => upbitMarketCode(i.symbol) === market);
  if (!held) {
    console.warn(`  ${market} 종목 id 없음`);
    continue;
  }
  try {
    const have = new Set(
      (
        await db
          .select({ date: quotes.date })
          .from(quotes)
          .where(and(eq(quotes.instrumentId, held.id), gte(quotes.date, period1)))
      ).map((r) => String(r.date).slice(0, 10)),
    );
    const values = [];
    let to: string | undefined;
    let guard = 0;
    while (guard < 40) {
      guard += 1;
      const q = new URLSearchParams({ market, count: String(PAGE) });
      if (to) q.set("to", to);
      const res = await fetch(`https://api.upbit.com/v1/candles/days?${q.toString()}`);
      if (!res.ok) {
        failed += 1;
        console.warn(`  ${market} ${res.status}`);
        break;
      }
      const candles = (await res.json()) as Candle[];
      if (!Array.isArray(candles) || candles.length === 0) break;
      let oldest = "";
      for (const c of candles) {
        const date = c.candle_date_time_kst.slice(0, 10);
        if (!oldest || date < oldest) oldest = date;
        if (date >= today || date < period1 || have.has(date)) continue;
        have.add(date);
        values.push({
          instrumentId: held.id,
          date,
          open: String(c.opening_price),
          high: String(c.high_price),
          low: String(c.low_price),
          close: String(c.trade_price),
          volume: String(Math.round(c.candle_acc_trade_volume)),
          source: "upbit",
        });
      }
      if (!oldest || oldest <= period1 || candles.length < PAGE) break;
      to = `${oldest}T00:00:00+09:00`;
      await new Promise((res) => setTimeout(res, GAP_MS));
    }
    if (values.length) console.log(`  ${market} +${values.length}`);
    if (APPLY && values.length) await db.insert(quotes).values(values).onConflictDoNothing();
    inserted += values.length;
  } catch (e) {
    failed += 1;
    console.warn(`  ${market} 실패`, ((e as Error).message ?? String(e)).split("\n")[0]);
  }
  await new Promise((res) => setTimeout(res, GAP_MS));
}
console.log(JSON.stringify({ markets: markets.length, bars: inserted, failed, apply: APPLY }));
process.exit(0);
