"use client";

import { bollinger, linePriceAt, sma, toDailyBars, type PracticeSettings, type QuoteRowLike, type SwingPoint } from "@finvesting/core";

function formatPx(n: number, currency: string) {
  if (currency === "KRW") return Math.round(n).toLocaleString("ko-KR");
  if (n >= 1000) return n.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return n.toLocaleString("en-US", { maximumFractionDigits: 6 });
}

export type ChartBand = { kind: "support" | "resistance"; low: number; high: number };
export type ChartLine = { from: SwingPoint; to: SwingPoint; kind?: "up" | "down" };
export type ChartUserPoint = { index: number; price: number };

export function lineOf(a: ChartUserPoint, b: ChartUserPoint): ChartLine {
  return {
    from: { index: a.index, date: "", price: a.price, kind: "low" },
    to: { index: b.index, date: "", price: b.price, kind: "low" },
  };
}

export type PracticeChartOverlay = {
  trend?: "up" | "down" | "side" | null;
  highs?: SwingPoint[];
  lows?: SwingPoint[];
  bands?: ChartBand[];
  line?: ChartLine | null;
  userLine?: ChartLine | null;
  userPoints?: ChartUserPoint[];
  selectedIndex?: number | null;
  markDates?: string[];
  onCandle?: (index: number) => void;
  onPoint?: (point: ChartUserPoint) => void;
};

export function PracticeChart({
  bars,
  currency,
  settings,
  hideDates,
  overlay,
}: {
  bars: QuoteRowLike[];
  currency: string;
  settings: PracticeSettings;
  hideDates: boolean;
  overlay?: PracticeChartOverlay;
}) {
  const ohlc = toDailyBars(bars);
  const w = 720;
  const h = 340;
  const padL = 8;
  const padR = 72;
  const padT = 12;
  const padB = 28;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;
  const closes = ohlc.map((b) => b.close);
  const bands = settings.indicators.includes("bollinger") ? bollinger(closes, settings.bollingerPeriod, settings.bollingerMult) : [];
  let lo = Infinity;
  let hi = -Infinity;
  for (const b of ohlc) {
    if (b.low < lo) lo = b.low;
    if (b.high > hi) hi = b.high;
  }
  for (const b of bands) {
    if (b.upper != null && b.upper > hi) hi = b.upper;
    if (b.lower != null && b.lower < lo) lo = b.lower;
  }
  for (const band of overlay?.bands ?? []) {
    if (band.high > hi) hi = band.high;
    if (band.low < lo) lo = band.low;
  }
  if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo === hi) {
    lo = (lo || 0) * 0.98;
    hi = (hi || 1) * 1.02;
  }
  const span = hi - lo || 1;
  const min = lo - span * 0.06;
  const max = hi + span * 0.06;
  const yOf = (v: number) => padT + ((max - v) / (max - min || 1)) * plotH;
  const priceOf = (y: number) => max - ((y - padT) / plotH) * (max - min);
  const slot = plotW / Math.max(ohlc.length, 1);
  const bodyW = Math.max(2, Math.min(10, slot * 0.55));
  const first = ohlc[0];
  const last = ohlc[ohlc.length - 1];
  const up = settings.candleUp;
  const down = settings.candleDown;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => min + (max - min) * (1 - t));
  const showVolume = settings.indicators.includes("volume");
  const volumes = ohlc.map((b) => b.volume);
  const volMax = volumes.reduce<number>((m, v) => (v != null && v > m ? v : m), 0);
  const markDates = new Set(overlay?.markDates ?? []);

  if (!first || !last) {
    return <p className="muted">보여 줄 봉이 없습니다.</p>;
  }

  const line = (values: Array<number | null>, cls: string) => {
    const pts = values
      .map((v, i) => (v == null ? null : `${padL + slot * i + slot / 2},${yOf(v)}`))
      .filter((p): p is string => p != null);
    if (pts.length < 2) return null;
    return <polyline className={cls} fill="none" points={pts.join(" ")} />;
  };

  const trendPoints = (chartLine: ChartLine) => {
    const pts: string[] = [];
    for (let i = 0; i < ohlc.length; i++) {
      const price = linePriceAt(chartLine.from, chartLine.to, i);
      if (price == null || !Number.isFinite(price)) continue;
      pts.push(`${padL + slot * i + slot / 2},${yOf(price)}`);
    }
    return pts.join(" ");
  };

  const tone = {
    ["--practice-up" as string]: up || "var(--tone-up)",
    ["--practice-down" as string]: down || "var(--tone-down)",
  };

  const pick = (event: React.MouseEvent<SVGSVGElement>) => {
    if (!overlay?.onCandle && !overlay?.onPoint) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * w;
    const y = ((event.clientY - rect.top) / rect.height) * h;
    const index = Math.max(0, Math.min(ohlc.length - 1, Math.floor((x - padL) / slot)));
    overlay.onCandle?.(index);
    if (overlay.onPoint) {
      const price = priceOf(y);
      if (Number.isFinite(price)) overlay.onPoint({ index, price });
    }
  };

  return (
    <div className="practice-chart-wrap" style={tone}>
      <svg
        className="hold-candle-svg practice-chart"
        viewBox={`0 0 ${w} ${h}`}
        role="img"
        aria-label={`${ohlc.length}개 봉`}
        onClick={pick}
      >
        {overlay?.trend && <rect className={`practice-trend practice-trend-${overlay.trend}`} x={padL} y={padT} width={plotW} height={plotH} />}
        {(overlay?.bands ?? []).map((band, i) => (
          <rect
            key={`${band.kind}-${i}`}
            className={band.kind === "support" ? "practice-band-support" : "practice-band-resist"}
            x={padL}
            y={yOf(band.high)}
            width={plotW}
            height={Math.max(1, yOf(band.low) - yOf(band.high))}
          />
        ))}
        {ticks.map((v, i) => (
          <g key={i}>
            <line x1={padL} x2={w - padR} y1={yOf(v)} y2={yOf(v)} className="hold-candle-grid" />
            <text x={w - padR + 6} y={yOf(v) + 3} className="hold-candle-axis">
              {formatPx(v, currency)}
            </text>
          </g>
        ))}
        {line(bands.map((b) => b.upper), "practice-band")}
        {line(bands.map((b) => b.lower), "practice-band")}
        {settings.maPeriods.map((period) => (
          <g key={period}>{line(sma(closes, period), "practice-ma")}</g>
        ))}
        {ohlc.map((b, i) => {
          const cx = padL + slot * i + slot / 2;
          const marked = markDates.has(b.date);
          if (b.ohlcMissing) {
            return <circle key={`${b.date}-${i}`} className="hold-candle-close-dot" cx={cx} cy={yOf(b.close)} r={2.5} />;
          }
          const rising = b.close >= b.open;
          const yOpen = yOf(b.open);
          const yClose = yOf(b.close);
          const top = Math.min(yOpen, yClose);
          const bodyH = Math.max(1, Math.abs(yClose - yOpen));
          return (
            <g key={`${b.date}-${i}`} className={rising ? "practice-up" : "practice-down"}>
              <title>
                {hideDates ? "날짜 숨김" : b.date} 시 {formatPx(b.open, currency)} 고 {formatPx(b.high, currency)} 저{" "}
                {formatPx(b.low, currency)} 종 {formatPx(b.close, currency)}
              </title>
              {marked && <rect className="practice-mark" x={cx - slot / 2} y={padT} width={slot} height={plotH} />}
              {overlay?.selectedIndex === i && (
                <rect className="practice-pick" x={cx - bodyW} y={padT} width={bodyW * 2} height={plotH} />
              )}
              <line x1={cx} x2={cx} y1={yOf(b.high)} y2={yOf(b.low)} />
              <rect x={cx - bodyW / 2} y={top} width={bodyW} height={bodyH} />
            </g>
          );
        })}
        {(overlay?.highs ?? []).map((p) => (
          <circle key={`h-${p.index}`} className="practice-pivot-high" cx={padL + slot * p.index + slot / 2} cy={yOf(p.price)} r={3.5} />
        ))}
        {(overlay?.lows ?? []).map((p) => (
          <circle key={`l-${p.index}`} className="practice-pivot-low" cx={padL + slot * p.index + slot / 2} cy={yOf(p.price)} r={3.5} />
        ))}
        {overlay?.line && (
          <polyline
            className={`practice-machine-line ${overlay.line.kind === "up" ? "practice-line-up" : overlay.line.kind === "down" ? "practice-line-down" : ""}`}
            fill="none"
            points={trendPoints(overlay.line)}
          />
        )}
        {overlay?.userLine && <polyline className="practice-user-line" fill="none" points={trendPoints(overlay.userLine)} />}
        {(overlay?.userPoints ?? []).map((point, i) => (
          <circle
            key={`user-${i}-${point.index}`}
            className="practice-user-point"
            cx={padL + slot * point.index + slot / 2}
            cy={yOf(point.price)}
            r={4}
          />
        ))}
        <text x={padL} y={h - 8} className="hold-candle-axis">
          {hideDates ? "날짜 숨김" : first.date}
        </text>
        <text x={w - padR} y={h - 8} textAnchor="end" className="hold-candle-axis">
          {hideDates ? "날짜 숨김" : last.date}
        </text>
      </svg>
      {showVolume && (
        <div className="practice-volume">
          <p className="practice-volume-label">거래량</p>
          {volMax > 0 ? (
            <svg className="practice-volume-svg" viewBox={`0 0 ${w} 64`} role="img" aria-label="거래량">
              {ohlc.map((b, i) => {
                if (b.volume == null) return null;
                const cx = padL + slot * i + slot / 2;
                const barH = Math.max(1, (b.volume / volMax) * 48);
                const rising = b.close >= b.open;
                return (
                  <rect
                    key={`${b.date}-${i}`}
                    className={`${rising ? "practice-vol-up" : "practice-vol-down"}${markDates.has(b.date) ? " practice-vol-mark" : ""}`}
                    x={cx - bodyW / 2}
                    y={56 - barH}
                    width={bodyW}
                    height={barH}
                  />
                );
              })}
            </svg>
          ) : (
            <p className="muted">데이터 없음</p>
          )}
        </div>
      )}
    </div>
  );
}
