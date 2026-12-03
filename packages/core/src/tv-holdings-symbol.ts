/**
 * 보유 종목 → TradingView advanced-chart 심볼.
 * 무료 위젯에 KRX가 안 나오는 경우가 많아 국내는 null (네이버 링크).
 * ADR 0009·0075.
 */

export type TvHoldingsMap = {
  tvSymbol: string | null;
  reason: "ok" | "krx_unsupported" | "unknown_market";
  /** 업비트 원화 심볼이면 krw. 위젯이 안 되면 화면에서 달러 대체 안내. */
  quoteNote?: "krw_upbit" | "usd_proxy";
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
    // TradingView 업비트 원화는 UPBIT:{BASE}KRW. KRW-* 형식은 위젯에서 거절되는 경우가 많다.
    const base = s.replace(/^KRW-/, "").replace(/-USD$/, "");
    if (/^[A-Z0-9]+$/.test(base)) {
      const upbitUrl =
        m === "UPBIT"
          ? `https://upbit.com/exchange?code=CRIX.UPBIT.KRW-${base}`
          : `https://www.tradingview.com/symbols/UPBIT-${base}KRW/`;
      return {
        tvSymbol: `UPBIT:${base}KRW`,
        reason: "ok",
        quoteNote: "krw_upbit",
        fallbackUrl: upbitUrl,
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
