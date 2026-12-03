import { describe, expect, it } from "vitest";
import { mapHoldingsToTvSymbol } from "./tv-holdings-symbol";

describe("mapHoldingsToTvSymbol", () => {
  it("업비트 BTC → UPBIT:BTCKRW", () => {
    const r = mapHoldingsToTvSymbol("UPBIT", "BTC");
    expect(r.tvSymbol).toBe("UPBIT:BTCKRW");
    expect(r.quoteNote).toBe("krw_upbit");
  });

  it("나스닥 → NASDAQ:AAPL", () => {
    expect(mapHoldingsToTvSymbol("NASDAQ", "AAPL").tvSymbol).toBe("NASDAQ:AAPL");
  });

  it("KRX는 위젯 null + 네이버", () => {
    const r = mapHoldingsToTvSymbol("KRX", "005930");
    expect(r.tvSymbol).toBeNull();
    expect(r.reason).toBe("krx_unsupported");
    expect(r.fallbackUrl).toContain("005930");
  });
});
