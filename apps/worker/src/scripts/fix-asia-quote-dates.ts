/**
 * 아시아 거래소 장중 시세가 뉴욕 날짜(전날)로 저장된 행을 Yahoo 일봉 값으로 1회 정정 (ADR 0083, 2026-12-11).
 * 원인: 예전 yahoo.ts가 당일 날짜를 모든 종목에 America/New_York로 잡았다.
 * 대상: Yahoo 행 중 .KS·.KQ·.T·.HK·^KS11·^KQ11·^N225·^HSI 이고, UTC 7시 전 수집 + 서울 날짜 전날로 저장된 것.
 * 한 종목에 .KS·.KQ가 둘 다 있으면 .KS 일봉만 쓴다. 이미 고친 행도 다시 나오며 값이 같으면 바뀌지 않는다.
 * 기본은 dry-run(목록만). APPLY=1 이면 Yahoo 일봉이 있는 날짜만 UPDATE. 삭제는 하지 않는다.
 *
 * 실행: pnpm --filter @finvesting/worker exec tsx src/scripts/fix-asia-quote-dates.ts
 * 적용: APPLY=1 pnpm --filter @finvesting/worker exec tsx src/scripts/fix-asia-quote-dates.ts
 */
import "../lib/env.js";
import { and, eq, sql } from "drizzle-orm";
import YahooFinance from "yahoo-finance2";
import { db, quotes } from "@finvesting/db";

const APPLY = process.env.APPLY === "1";

const rows = (await db.execute(sql`
  select q.instrument_id as "instrumentId", ii.external_id as ticker, q.date::text as date, q.close::text as close
  from market_quotes q
  join instrument_identifiers ii on ii.instrument_id = q.instrument_id and ii.provider = 'yahoo'
  where q.source = 'yahoo'
    and (ii.external_id ~ '\\.(KS|KQ|T|HK)$' or ii.external_id in ('^KS11','^KQ11','^N225','^HSI'))
    and not (ii.external_id like '%.KQ' and exists (
      select 1 from instrument_identifiers x
      where x.instrument_id = ii.instrument_id and x.provider = 'yahoo' and x.external_id like '%.KS'))
    and extract(hour from q.fetched_at at time zone 'UTC') < 7
    and q.date = ((q.fetched_at at time zone 'Asia/Seoul')::date - 1)
`)) as unknown as Array<{ instrumentId: string; ticker: string; date: string; close: string }>;

const byTicker = new Map<string, typeof rows>();
for (const r of rows) byTicker.set(r.ticker, [...(byTicker.get(r.ticker) ?? []), r]);
console.log(`대상 ${rows.length}행 · ${byTicker.size}종목 · ${APPLY ? "적용" : "dry-run"}`);

const yf = new YahooFinance({ suppressNotices: ["yahooSurvey"] });
const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? String(v) : null);
let updated = 0;
let missing = 0;
for (const [ticker, list] of byTicker) {
  const from = list.map((r) => r.date).sort()[0]!;
  try {
    const c = await yf.chart(ticker, { period1: from, interval: "1d" });
    const tz = c.meta.exchangeTimezoneName || "UTC";
    const bars = new Map(
      c.quotes.filter((b) => b.close != null).map((b) => [b.date.toLocaleString("sv-SE", { timeZone: tz }).slice(0, 10), b]),
    );
    for (const r of list) {
      const b = bars.get(r.date);
      if (!b) { missing++; console.log(`  ${ticker} ${r.date} 일봉 없음 — 그대로`); continue; }
      console.log(`  ${ticker} ${r.date} ${r.close} -> ${b.close}`);
      if (!APPLY) continue;
      await db.update(quotes).set({
        open: n(b.open), high: n(b.high), low: n(b.low), close: String(b.close), volume: n(b.volume), fetchedAt: new Date(),
      }).where(and(eq(quotes.instrumentId, r.instrumentId), eq(quotes.date, r.date)));
      updated++;
    }
  } catch (e) {
    console.warn(`  ${ticker} 실패`, (e as Error).message.split("\n")[0]);
    missing += list.length;
  }
  await new Promise((res) => setTimeout(res, 1500));
}
console.log(JSON.stringify({ candidates: rows.length, updated, missing, apply: APPLY }));
process.exit(0);
