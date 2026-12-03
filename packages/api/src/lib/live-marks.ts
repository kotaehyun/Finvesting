import { upbitMarketCode } from "@finvesting/core";
import type { LiveMark } from "@finvesting/core";

type HoldLike = { instrumentId: string; symbol: string; market: string };

/** 업비트 상장 마켓 캐시 (하루). Claude C4. */
let listedMarketsCache: { at: number; markets: Set<string> } | null = null;
const LISTED_TTL_MS = 24 * 60 * 60 * 1000;

async function listedUpbitMarkets(): Promise<Set<string> | null> {
  const now = Date.now();
  if (listedMarketsCache && now - listedMarketsCache.at < LISTED_TTL_MS) {
    return listedMarketsCache.markets;
  }
  try {
    const res = await fetch("https://api.upbit.com/v1/market/all?isDetails=false", {
      headers: { Accept: "application/json", "Cache-Control": "no-store" },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return listedMarketsCache?.markets ?? null;
    const rows = (await res.json()) as Array<{ market: string }>;
    if (!Array.isArray(rows)) return listedMarketsCache?.markets ?? null;
    const markets = new Set(rows.map((r) => r.market).filter(Boolean));
    listedMarketsCache = { at: now, markets };
    return markets;
  } catch {
    return listedMarketsCache?.markets ?? null;
  }
}

async function fetchTickerMarks(
  byMarket: Map<string, string>,
): Promise<{ status: "ok" | "empty" | "unavailable"; marks: LiveMark[] }> {
  if (!byMarket.size) return { status: "empty", marks: [] };

  const listed = await listedUpbitMarkets();
  let markets = [...byMarket.keys()];
  if (listed) markets = markets.filter((m) => listed.has(m));
  if (!markets.length) return { status: "unavailable", marks: [] };

  try {
    // Node/api tsconfig에 RequestInit.cache가 없어 Cache-Control만 쓴다 (Claude C1).
    const res = await fetch(`https://api.upbit.com/v1/ticker?markets=${markets.join(",")}`, {
      headers: { Accept: "application/json", "Cache-Control": "no-store" },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return { status: "unavailable", marks: [] };
    const rows = (await res.json()) as Array<{
      market: string;
      trade_price: number;
      timestamp: number;
    }>;
    if (!Array.isArray(rows) || !rows.length) return { status: "unavailable", marks: [] };

    const marks: LiveMark[] = [];
    for (const r of rows) {
      const instrumentId = byMarket.get(r.market);
      if (!instrumentId) continue;
      if (!(r.trade_price > 0)) continue;
      marks.push({
        instrumentId,
        price: r.trade_price,
        asOf: new Date(r.timestamp).toISOString(),
        source: "upbit-ticker",
      });
    }
    return { status: marks.length ? "ok" : "unavailable", marks };
  } catch {
    return { status: "unavailable", marks: [] };
  }
}

/** 업비트 공개 ticker. 키 없음. 실패는 빈 배열(호출측에서 status 처리). */
export async function fetchUpbitLiveMarks(positions: HoldLike[]): Promise<{
  status: "ok" | "empty" | "unavailable";
  marks: LiveMark[];
}> {
  const upbit = positions.filter((p) => p.market.toUpperCase() === "UPBIT");
  if (!upbit.length) return { status: "empty", marks: [] };

  const byMarket = new Map<string, string>(); // KRW-BTC → instrumentId
  for (const p of upbit) {
    const code = upbitMarketCode(p.symbol);
    if (!byMarket.has(code)) byMarket.set(code, p.instrumentId);
  }
  return fetchTickerMarks(byMarket);
}

/**
 * 클라이언트가 넘긴 KRW-* 마켓만 ticker.
 * 포지션 재생·loadHoldings 없이 가격만 (Claude C4).
 */
export async function fetchUpbitTickerByMarkets(
  items: Array<{ market: string; instrumentId: string }>,
): Promise<{ status: "ok" | "empty" | "unavailable"; marks: LiveMark[] }> {
  const byMarket = new Map<string, string>();
  for (const it of items) {
    const code = it.market.trim().toUpperCase();
    if (!code.startsWith("KRW-") || !it.instrumentId) continue;
    if (!byMarket.has(code)) byMarket.set(code, it.instrumentId);
  }
  return fetchTickerMarks(byMarket);
}
