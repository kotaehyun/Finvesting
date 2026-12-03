"use client";

import { useEffect, useMemo, useState } from "react";
import {
  barsForFrame,
  mapHoldingsToTvSymbol,
  toDailyBars,
  type CandleFrame,
  type OhlcBar,
  type QuoteRowLike,
} from "@finvesting/core";
import { TvEmbed } from "../invest/tv-embed";

type Props = {
  symbol: string;
  name: string;
  market: string;
  currency: string;
  quotes: QuoteRowLike[] | undefined;
  isLoading?: boolean;
  avgCost?: number | null;
  sourceHint?: string | null;
  /** 일반 모드: 종가 선+평단만. 외부 실시간은 DetailsMore (Claude C6). */
  simple?: boolean;
};

type ViewMode = "ledger" | "live";

function useTvTheme() {
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => setTheme(mq.matches ? "dark" : "light");
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  return theme;
}

function formatPx(n: number, currency: string) {
  if (currency === "KRW") return Math.round(n).toLocaleString("ko-KR");
  if (n >= 1000) return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return n.toLocaleString("en-US", { maximumFractionDigits: 6 });
}

function CandleSvg({
  bars,
  avgCost,
  currency,
  lineOnly,
}: {
  bars: OhlcBar[];
  avgCost?: number | null;
  currency: string;
  /** 일반 모드: 종가 선만 (봉 없음). */
  lineOnly?: boolean;
}) {
  const w = 640;
  const h = 220;
  const padL = 8;
  const padR = 56;
  const padT = 12;
  const padB = 28;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const { min, max, yTicks } = useMemo(() => {
    let lo = Infinity;
    let hi = -Infinity;
    for (const b of bars) {
      if (b.low < lo) lo = b.low;
      if (b.high > hi) hi = b.high;
    }
    if (avgCost != null && Number.isFinite(avgCost)) {
      lo = Math.min(lo, avgCost);
      hi = Math.max(hi, avgCost);
    }
    if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo === hi) {
      lo = (lo || 0) * 0.98;
      hi = (hi || 1) * 1.02;
    }
    const span = hi - lo || 1;
    const pad = span * 0.06;
    const minV = lo - pad;
    const maxV = hi + pad;
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => minV + (maxV - minV) * (1 - t));
    return { min: minV, max: maxV, yTicks: ticks };
  }, [bars, avgCost]);

  const yOf = (v: number) => padT + ((max - v) / (max - min || 1)) * plotH;
  const slot = plotW / Math.max(bars.length, 1);
  const bodyW = Math.max(2, Math.min(10, slot * 0.55));

  const first = bars[0]!;
  const last = bars[bars.length - 1]!;

  return (
    <svg className="hold-candle-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`${bars.length}개 봉`}>
      {yTicks.map((v, i) => (
        <g key={i}>
          <line x1={padL} x2={w - padR} y1={yOf(v)} y2={yOf(v)} className="hold-candle-grid" />
          <text x={w - padR + 4} y={yOf(v) + 3} className="hold-candle-axis">
            {formatPx(v, currency)}
          </text>
        </g>
      ))}
      {avgCost != null && Number.isFinite(avgCost) && (
        <g>
          <line x1={padL} x2={w - padR} y1={yOf(avgCost)} y2={yOf(avgCost)} className="hold-candle-avg" />
          <text x={padL + 2} y={yOf(avgCost) - 4} className="hold-candle-avg-label">
            평단 {formatPx(avgCost, currency)}
          </text>
        </g>
      )}
      {lineOnly && bars.length > 1 && (
        <polyline
          className="hold-candle-close-line"
          fill="none"
          points={bars
            .map((b, i) => {
              const cx = padL + slot * i + slot / 2;
              return `${cx},${yOf(b.close)}`;
            })
            .join(" ")}
        />
      )}
      {bars.map((b, i) => {
        const cx = padL + slot * i + slot / 2;
        const yClose = yOf(b.close);
        if (lineOnly || b.ohlcMissing) {
          return (
            <g key={b.date} className="hold-candle-close-dot">
              <title>
                {b.date} 종 {formatPx(b.close, currency)}
                {b.ohlcMissing ? " (시·고·저 없음)" : ""}
              </title>
              <circle cx={cx} cy={yClose} r={lineOnly ? 2.5 : 3} />
            </g>
          );
        }
        const up = b.close >= b.open;
        const yHigh = yOf(b.high);
        const yLow = yOf(b.low);
        const yOpen = yOf(b.open);
        const top = Math.min(yOpen, yClose);
        const bodyH = Math.max(1, Math.abs(yClose - yOpen));
        const cls = up ? "hold-candle-up" : "hold-candle-down";
        return (
          <g key={b.date} className={cls}>
            <title>
              {b.date} 시 {formatPx(b.open, currency)} 고 {formatPx(b.high, currency)} 저{" "}
              {formatPx(b.low, currency)} 종 {formatPx(b.close, currency)}
            </title>
            <line x1={cx} x2={cx} y1={yHigh} y2={yLow} />
            <rect x={cx - bodyW / 2} y={top} width={bodyW} height={bodyH} />
          </g>
        );
      })}
      <text x={padL} y={h - 8} className="hold-candle-axis">
        {first.date}
      </text>
      <text x={w - padR} y={h - 8} textAnchor="end" className="hold-candle-axis">
        {last.date}
      </text>
    </svg>
  );
}

function LiveTvBlock({
  tv,
  theme,
}: {
  tv: ReturnType<typeof mapHoldingsToTvSymbol>;
  theme: "light" | "dark" | null;
}) {
  return (
    <>
      {tv.quoteNote === "krw_upbit" && (
        <p className="muted" style={{ marginTop: 0 }}>
          업비트 원화 심볼({tv.tvSymbol})입니다. 차트가 비면{" "}
          {tv.fallbackUrl && tv.fallbackLabel ? (
            <a href={tv.fallbackUrl} target="_blank" rel="noreferrer">
              {tv.fallbackLabel}
            </a>
          ) : (
            "원문"
          )}
          에서 보세요.
        </p>
      )}
      {tv.tvSymbol && theme && (
        <TvEmbed
          widget="advanced-chart"
          height={420}
          config={{
            symbol: tv.tvSymbol,
            interval: "15",
            timezone: "Asia/Seoul",
            theme,
            style: "1",
            locale: "kr",
            allow_symbol_change: false,
            calendar: false,
            support_host: "https://www.tradingview.com",
          }}
        />
      )}
      {tv.tvSymbol && !theme && <p className="muted">테마를 맞추는 중…</p>}
      {!tv.tvSymbol && (
        <p className="muted">
          {tv.reason === "krx_unsupported"
            ? "국내 종목은 TradingView 무료 위젯에 안 나오는 경우가 많아, 원문에서 보세요."
            : "이 시장은 외부 실시간 심볼을 아직 연결하지 않았습니다."}
          {tv.fallbackUrl && tv.fallbackLabel && (
            <>
              {" "}
              <a href={tv.fallbackUrl} target="_blank" rel="noreferrer">
                {tv.fallbackLabel}
              </a>
            </>
          )}
        </p>
      )}
    </>
  );
}

export function HoldingsCandleChart({
  symbol,
  name,
  market,
  currency,
  quotes,
  isLoading,
  avgCost,
  sourceHint,
  simple,
}: Props) {
  const [view, setView] = useState<ViewMode>("ledger");
  const [frame, setFrame] = useState<CandleFrame>("1d");
  const theme = useTvTheme();
  const tv = useMemo(() => mapHoldingsToTvSymbol(market, symbol), [market, symbol]);

  const daily = useMemo(() => toDailyBars(quotes ?? []), [quotes]);
  const bars = useMemo(
    () => barsForFrame(daily, simple ? "1d" : frame),
    [daily, frame, simple],
  );

  return (
    <div className="hold-candle">
      <div className="hold-candle-head">
        <div>
          <h3>
            {symbol} <span className="muted">{name}</span>
          </h3>
          <p className="muted hold-candle-caption">
            {simple
              ? `수집 종가 선과 평단입니다. 실시간 호가가 아니며, 매매 신호가 아닙니다.${sourceHint ? ` 출처 ${sourceHint}.` : ""}`
              : view === "ledger"
                ? `수집된 일봉(시·고·저·종)입니다. 시·고·저가 없는 날은 종가 점만 그립니다. 실시간 호가가 아니며, 매매 신호가 아닙니다.${sourceHint ? ` 출처 ${sourceHint}.` : ""}`
                : "TradingView 외부 차트입니다. 지연될 수 있고, 내 원장·평단·원화 호가와 별개이며 매매 신호가 아닙니다."}
          </p>
        </div>
        {!simple && (
          <div className="hold-candle-controls">
            <div className="hold-candle-frames" role="group" aria-label="차트 종류">
              <button type="button" className={view === "ledger" ? "on" : ""} aria-pressed={view === "ledger"} onClick={() => setView("ledger")}>
                수집 봉
              </button>
              <button type="button" className={view === "live" ? "on" : ""} aria-pressed={view === "live"} onClick={() => setView("live")}>
                외부 실시간
              </button>
            </div>
            {view === "ledger" && (
              <div className="hold-candle-frames" role="group" aria-label="봉 기간">
                <button type="button" className={frame === "1d" ? "on" : ""} aria-pressed={frame === "1d"} onClick={() => setFrame("1d")}>
                  일봉
                </button>
                <button type="button" className={frame === "1w" ? "on" : ""} aria-pressed={frame === "1w"} onClick={() => setFrame("1w")}>
                  주봉
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {(simple || view === "ledger") && (
        <>
          {isLoading && <p className="muted">시세를 불러오는 중…</p>}
          {!isLoading && daily.length === 0 && (
            <p className="muted">이 종목의 일봉이 없습니다. worker 시세 수집 후 다시 열어 보세요.</p>
          )}
          {!isLoading && bars.length > 0 && (
            <CandleSvg bars={bars} avgCost={avgCost} currency={currency} lineOnly={simple} />
          )}
        </>
      )}

      {simple && (
        <details style={{ marginTop: 12 }}>
          <summary className="link">외부 실시간 (TradingView)</summary>
          <LiveTvBlock tv={tv} theme={theme} />
        </details>
      )}

      {!simple && view === "live" && <LiveTvBlock tv={tv} theme={theme} />}
    </div>
  );
}
