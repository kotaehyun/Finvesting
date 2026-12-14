/**
 * 차트 배우기 예시. 시세는 market_quotes의 저장된 일봉만.
 * 예시 종목은 시·고·저·종이 있는 완료 일봉이 가장 많은 종목. 가격을 만들지 않는다.
 */
import { asc, eq } from "drizzle-orm";
import { completedFrameBars } from "@finvesting/core";
import { instruments, quotes, type Db } from "@finvesting/db";

const MIN_BARS = 30;
const WINDOW = 60;

function todayKst(): string {
  return new Date().toLocaleString("sv-SE", { timeZone: "Asia/Seoul" }).slice(0, 10);
}

async function loadDaily(db: Db, instrumentId: string) {
  return db
    .select({
      date: quotes.date,
      open: quotes.open,
      high: quotes.high,
      low: quotes.low,
      close: quotes.close,
      volume: quotes.volume,
    })
    .from(quotes)
    .where(eq(quotes.instrumentId, instrumentId))
    .orderBy(asc(quotes.date));
}

export async function learnExample(db: Db, instrumentId?: string | null) {
  try {
    const rows = await db
      .select({
        instrumentId: instruments.id,
        symbol: instruments.symbol,
        name: instruments.name,
        market: instruments.market,
        currency: instruments.currency,
      })
      .from(instruments)
      .orderBy(asc(instruments.symbol));

    const choices = [];
    for (const r of rows) {
      if (r.market === "INDEX") continue;
      const daily = completedFrameBars(await loadDaily(db, r.instrumentId), "1d", todayKst()).filter((b) => !b.ohlcMissing);
      if (daily.length < MIN_BARS) continue;
      choices.push({
        instrumentId: r.instrumentId,
        symbol: r.symbol,
        name: r.name,
        currency: r.currency,
        barCount: daily.length,
      });
    }
    if (!choices.length) return { status: "empty" as const, choices: [], example: null };

    const picked =
      (instrumentId ? choices.find((c) => c.instrumentId === instrumentId) : null) ??
      [...choices].sort((a, b) => b.barCount - a.barCount || a.symbol.localeCompare(b.symbol))[0]!;

    const daily = completedFrameBars(await loadDaily(db, picked.instrumentId), "1d", todayKst()).filter((b) => !b.ohlcMissing);
    const window = daily.slice(-WINDOW);
    const asOf = todayKst();
    return {
      status: "ok" as const,
      choices,
      example: {
        instrumentId: picked.instrumentId,
        symbol: picked.symbol,
        name: picked.name,
        currency: picked.currency,
        bars: window.map((b) => ({
          date: b.date,
          open: b.open,
          high: b.high,
          low: b.low,
          close: b.close,
          volume: b.volume,
        })),
        weekly: completedFrameBars(window, "1w", asOf).map((b) => ({
          date: b.date,
          open: b.open,
          high: b.high,
          low: b.low,
          close: b.close,
          volume: b.volume,
        })),
        monthly: completedFrameBars(window, "1M", asOf).map((b) => ({
          date: b.date,
          open: b.open,
          high: b.high,
          low: b.low,
          close: b.close,
          volume: b.volume,
        })),
      },
    };
  } catch {
    return { status: "unavailable" as const, choices: [], example: null };
  }
}
