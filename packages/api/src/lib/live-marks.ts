import { upbitMarketCode } from "@finvesting/core";
import type { LiveMark } from "@finvesting/core";

type HoldLike = { instrumentId: string; symbol: string; market: string };

/** 업비트 공개 ticker. 키 없음. 실패는 빈 배열(호출측에서 status 처리). */
export async function fetchUpbitLiveMarks(positions: HoldLike[]): Promise<{
  status: "ok" | "empty" | "unavailable";
  marks: LiveMark[];
}> {
  const upbit = positions.filter((p) => p.market.toUpperCase() === "UPBIT");
  if (!upbit.length) return { status: "empty", marks: [] };

  const byMarket = new Map<string, string>(); // KRW-BTC → instrumentId (첫 포지션)
  for (const p of upbit) {
    const code = upbitMarketCode(p.symbol);
    if (!byMarket.has(code)) byMarket.set(code, p.instrumentId);
  }
  const markets = [...byMarket.keys()];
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
    // 같은 instrument가 여러 계좌에 있어도 가격은 하나
    return { status: marks.length ? "ok" : "unavailable", marks };
  } catch {
    return { status: "unavailable", marks: [] };
  }
}
