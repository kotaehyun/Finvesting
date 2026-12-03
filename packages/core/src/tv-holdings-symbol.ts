/**
 * 보유 종목 → TradingView advanced-chart 심볼.
 * 무료 위젯에 KRX가 안 나오는 경우가 많아 국내는 null (네이버 링크).
 * ADR 0009·0075.
 */

export type TvHoldingsMap = {
  tvSymbol: string | null;
  reason: "ok" | "krx_unsupported" | "unknown_market";
  /** 위젯 없을 때 원문 링크 */
  fallbackUrl: string | null;
  fallbackLabel: string | null;
};

export function mapHoldingsToTvSymbol(market: string, symbol: string): TvHoldingsMap {
  const m = market.trim().toUpperCase();
  const s = symbol.trim().toUpperCase();

  if (m === "KRX" || m === "KOSDAQ") {
    const code = s.replace(/\.(KS|KQ)$/i, "");
    return {
      tvSymbol: null,
      reason: "krx_unsupported",
      fallbackUrl: /^\d{6}$/.test(code)
        ? `https://finance.naver.com/item/main.naver?code=${code}`
        : "https://stock.naver.com/",
      fallbackLabel: "네이버 증권",
    };
  }

  if (m === "UPBIT" || m === "CRYPTO") {
    // 무료 advanced-chart는 UPBIT:KRW-* 심볼이 「존재하지 않음」인 경우가 많다.
    // /invest 와 같이 BITSTAMP·BINANCE 공개 심볼을 쓴다 (원화 호가와 다를 수 있음).
    const base = s.replace(/^KRW-/, "").replace(/-USD$/, "");
    if (base === "BTC" || base === "BTC-USD") {
      return {
        tvSymbol: "BITSTAMP:BTCUSD",
        reason: "ok",
        fallbackUrl: "https://kr.investing.com/crypto/bitcoin",
        fallbackLabel: "Investing.com 비트코인",
      };
    }
    if (/^[A-Z0-9]+$/.test(base)) {
      return {
        tvSymbol: `BINANCE:${base}USDT`,
        reason: "ok",
        fallbackUrl:
          m === "UPBIT"
            ? `https://upbit.com/exchange?code=CRIX.UPBIT.KRW-${base}`
            : `https://www.tradingview.com/symbols/${base}USDT/`,
        fallbackLabel: m === "UPBIT" ? "업비트" : "TradingView",
      };
    }
  }

  if (m === "NASDAQ" || m === "NYSE" || m === "AMEX" || m === "US") {
    const exchange = m === "NYSE" ? "NYSE" : m === "AMEX" ? "AMEX" : "NASDAQ";
    const tick = s.replace(/^[A-Z]+:/, "");
    return {
      tvSymbol: `${exchange}:${tick}`,
      reason: "ok",
      fallbackUrl: `https://finance.yahoo.com/quote/${tick}`,
      fallbackLabel: "Yahoo Finance",
    };
  }

  return {
    tvSymbol: null,
    reason: "unknown_market",
    fallbackUrl: null,
    fallbackLabel: null,
  };
}
