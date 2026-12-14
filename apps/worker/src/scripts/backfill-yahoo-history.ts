/**
 * Yahoo 종목의 지난 일봉 구멍 채우기 (ADR 0083). worker가 띄엄띄엄 돌던 기간의 빈 평일을 채운다.
 * yahoo.ts의 자동 채우기는 「마지막 저장일 이후」만 보므로, 그보다 앞의 구멍은 이 스크립트로 채운다.
 * 이미 있는 날짜는 건드리지 않는다(INSERT … ON CONFLICT DO NOTHING). 날짜는 거래소 시간대.
 * 기본은 dry-run(종목별 넣을 건수만). APPLY=1 이면 INSERT. DAYS로 기간(기본 90).
 * DAYS 상한은 기본 365. DAYS_MAX를 주면 그 값까지(최대 3650). 실행은 사용자가 한다.
 *
 * 실행: pnpm --filter @finvesting/worker exec tsx src/scripts/backfill-yahoo-history.ts
 * 적용: APPLY=1 pnpm --filter @finvesting/worker exec tsx src/scripts/backfill-yahoo-history.ts
 */
import "../lib/env.js";
import { and, eq, gte } from "drizzle-orm";
import YahooFinance from "yahoo-finance2";
import { db, instrumentIdentifiers, quotes } from "@finvesting/db";

const APPLY = process.env.APPLY === "1";
const DAYS_CAP = Math.min(3650, Math.max(365, Number(process.env.DAYS_MAX ?? 365)));
const DAYS = Math.min(DAYS_CAP, Math.max(1, Number(process.env.DAYS ?? 90)));
const GAP_MS = Number(process.env.YAHOO_GAP_MS ?? 1500);
const period1 = new Date(Date.now() - DAYS * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? String(v) : null);

const allIds = await db
  .select({ instrumentId: instrumentIdentifiers.instrumentId, ticker: instrumentIdentifiers.externalId })
  .from(instrumentIdentifiers)
  .where(eq(instrumentIdentifiers.provider, "yahoo"));
// 한 종목에 .KS·.KQ가 둘 다 있으면(.KS 실패 시 .KQ 재시도의 흔적) .KS만 쓴다. .KQ 응답이 같은 종목인지 알 수 없다.
const byInst = new Map<string, string>();
for (const { instrumentId, ticker } of allIds) {
  const cur = byInst.get(instrumentId);
  if (!cur || (cur.endsWith(".KQ") && ticker.endsWith(".KS"))) byInst.set(instrumentId, ticker);
}
const ids = [...byInst].map(([instrumentId, ticker]) => ({ instrumentId, ticker }));
console.log(`Yahoo 식별자 ${ids.length}개 · ${period1}부터 · ${APPLY ? "적용" : "dry-run"}`);

const yf = new YahooFinance({ suppressNotices: ["yahooSurvey"] });
let inserted = 0;
let failed = 0;
for (const { instrumentId, ticker } of ids) {
  try {
    const have = new Set(
      (await db.select({ date: quotes.date }).from(quotes)
        .where(and(eq(quotes.instrumentId, instrumentId), gte(quotes.date, period1)))).map((r) => r.date),
    );
    const c = await yf.chart(ticker, { period1, interval: "1d" });
    const tz = c.meta.exchangeTimezoneName || "UTC";
    const today = new Date().toLocaleString("sv-SE", { timeZone: tz }).slice(0, 10);
    const seen = new Set<string>();
    const values = [];
    for (const b of c.quotes ?? []) {
      if (!(b.date instanceof Date) || b.close == null || !Number.isFinite(b.close)) continue;
      const date = b.date.toLocaleString("sv-SE", { timeZone: tz }).slice(0, 10);
      // 오늘 봉은 장중일 수 있어 정규 수집에 맡긴다.
      if (date >= today || have.has(date) || seen.has(date)) continue;
      seen.add(date);
      values.push({
        instrumentId, date, open: n(b.open), high: n(b.high), low: n(b.low),
        close: String(b.close), volume: n(b.volume), source: "yahoo",
      });
    }
    if (values.length) console.log(`  ${ticker} +${values.length}`);
    if (APPLY && values.length) await db.insert(quotes).values(values).onConflictDoNothing();
    inserted += values.length;
  } catch (e) {
    failed++;
    console.warn(`  ${ticker} 실패`, ((e as Error).message ?? String(e)).split("\n")[0]);
  }
  await new Promise((res) => setTimeout(res, GAP_MS));
}
console.log(JSON.stringify({ identifiers: ids.length, bars: inserted, failed, apply: APPLY }));
process.exit(0);
