import { describe, expect, it } from "vitest";
import { mapHoldingsToTvSymbol } from "./tv-holdings-symbol";

describe("mapHoldingsToTvSymbol", () => {
  it("업비트 BTC → BITSTAMP:BTCUSD (무료 위젯)", () => {
    expect(mapHoldingsToTvSymbol("UPBIT", "BTC").tvSymbol).toBe("BITSTAMP:BTCUSD");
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
