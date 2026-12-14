/**
 * 차트 배우기용 고점·저점·추세·지지저항·추세선.
 * 저장된 봉만 본다. 다음 가격을 예측하지 않는다.
 * 기본값: 좌우 N=5, 띠 ±1.5%, 닿은 횟수 2 이상.
 */

export const PATTERN_PIVOT_DEFAULT = 5;
export const PATTERN_BAND_PCT_DEFAULT = 0.015;
export const PATTERN_MIN_TOUCHES_DEFAULT = 2;

export type PatternBar = {
  date: string;
  high: number;
  low: number;
  close: number;
};

export type SwingPoint = {
  index: number;
  date: string;
  price: number;
  kind: "high" | "low";
};

export type TrendKind = "up" | "down" | "side";

export type PriceBand = {
  kind: "support" | "resistance";
  low: number;
  high: number;
  mid: number;
  touches: number;
  dates: string[];
};

export type TrendLine = {
  kind: "up" | "down";
  from: SwingPoint;
  to: SwingPoint;
  /** 두 점 이후 봉이 선 ±띠 안에 들어온 횟수. */
  laterTouches: number;
};

export type PatternRules = {
  pivot: number;
  bandPct: number;
  minTouches: number;
};

export function patternRules(partial?: Partial<PatternRules>): PatternRules {
  const pivot = partial?.pivot ?? PATTERN_PIVOT_DEFAULT;
  const bandPct = partial?.bandPct ?? PATTERN_BAND_PCT_DEFAULT;
  const minTouches = partial?.minTouches ?? PATTERN_MIN_TOUCHES_DEFAULT;
  return {
    pivot: Number.isInteger(pivot) && pivot >= 1 ? pivot : PATTERN_PIVOT_DEFAULT,
    bandPct: Number.isFinite(bandPct) && bandPct > 0 ? bandPct : PATTERN_BAND_PCT_DEFAULT,
    minTouches: Number.isInteger(minTouches) && minTouches >= 2 ? minTouches : PATTERN_MIN_TOUCHES_DEFAULT,
  };
}

function finite(n: number) {
  return Number.isFinite(n);
}

/** 좌우 N봉보다 높은 고점, 낮은 저점. 양쪽에 N봉이 없으면 고점·저점이 아니다. 같으면 아니다. */
export function swingPoints(bars: PatternBar[], pivot = PATTERN_PIVOT_DEFAULT): { highs: SwingPoint[]; lows: SwingPoint[] } {
  const n = patternRules({ pivot }).pivot;
  const highs: SwingPoint[] = [];
  const lows: SwingPoint[] = [];
  for (let i = n; i < bars.length - n; i++) {
    const bar = bars[i]!;
    if (!finite(bar.high) || !finite(bar.low)) continue;
    let isHigh = true;
    let isLow = true;
    for (let j = i - n; j <= i + n; j++) {
      if (j === i) continue;
      const other = bars[j]!;
      if (!(bar.high > other.high)) isHigh = false;
      if (!(bar.low < other.low)) isLow = false;
    }
    if (isHigh) highs.push({ index: i, date: bar.date, price: bar.high, kind: "high" });
    if (isLow) lows.push({ index: i, date: bar.date, price: bar.low, kind: "low" });
  }
  return { highs, lows };
}

/**
 * 마지막 고점 2개와 저점 2개가 모두 높아지면 오름,
 * 모두 낮아지면 내림, 아니면 옆걸음.
 * 고점이나 저점이 2개보다 적으면 옆걸음.
 */
export function judgeTrend(bars: PatternBar[], pivot = PATTERN_PIVOT_DEFAULT): {
  trend: TrendKind;
  highs: SwingPoint[];
  lows: SwingPoint[];
} {
  const swings = swingPoints(bars, pivot);
  const h = swings.highs;
  const l = swings.lows;
  if (h.length < 2 || l.length < 2) return { trend: "side", ...swings };
  const h1 = h[h.length - 2]!;
  const h2 = h[h.length - 1]!;
  const l1 = l[l.length - 2]!;
  const l2 = l[l.length - 1]!;
  if (h2.price > h1.price && l2.price > l1.price) return { trend: "up", ...swings };
  if (h2.price < h1.price && l2.price < l1.price) return { trend: "down", ...swings };
  return { trend: "side", ...swings };
}

function cluster(points: SwingPoint[], bandPct: number, minTouches: number, kind: PriceBand["kind"]): PriceBand[] {
  const sorted = [...points].sort((a, b) => a.price - b.price || a.index - b.index);
  const bands: PriceBand[] = [];
  let group: SwingPoint[] = [];
  const flush = () => {
    if (group.length < minTouches) {
      group = [];
      return;
    }
    const mid = group.reduce((s, p) => s + p.price, 0) / group.length;
    bands.push({
      kind,
      mid,
      low: mid * (1 - bandPct),
      high: mid * (1 + bandPct),
      touches: group.length,
      dates: group.map((p) => p.date),
    });
    group = [];
  };
  for (const point of sorted) {
    if (!group.length) {
      group = [point];
      continue;
    }
    const mid = group.reduce((s, p) => s + p.price, 0) / group.length;
    if (mid > 0 && Math.abs(point.price - mid) / mid <= bandPct) group.push(point);
    else {
      flush();
      group = [point];
    }
  }
  flush();
  return bands;
}

/** 고점·저점 가격을 ±bandPct 안에서 묶어, minTouches번 이상 닿은 띠. */
export function supportResistanceBands(
  bars: PatternBar[],
  rules?: Partial<PatternRules>,
): PriceBand[] {
  const r = patternRules(rules);
  const swings = swingPoints(bars, r.pivot);
  return [
    ...cluster(swings.lows, r.bandPct, r.minTouches, "support"),
    ...cluster(swings.highs, r.bandPct, r.minTouches, "resistance"),
  ];
}

/** 봉 index에서의 두 점 직선 가격. 두 점의 index가 같으면 null. */
export function linePriceAt(from: SwingPoint, to: SwingPoint, index: number): number | null {
  const span = to.index - from.index;
  if (span === 0) return null;
  return from.price + ((to.price - from.price) * (index - from.index)) / span;
}

/**
 * 오름세면 마지막 저점 2개, 내림세면 마지막 고점 2개를 잇는다.
 * 옆걸음이거나 점이 모자라면 null.
 * 닿음: 두 번째 점 다음 봉의 고가~저가가 선 가격 ±bandPct와 겹치면 1회.
 */
export function trendLine(bars: PatternBar[], rules?: Partial<PatternRules>): TrendLine | null {
  const r = patternRules(rules);
  const judged = judgeTrend(bars, r.pivot);
  if (judged.trend === "side") return null;
  const points = judged.trend === "up" ? judged.lows : judged.highs;
  if (points.length < 2) return null;
  const from = points[points.length - 2]!;
  const to = points[points.length - 1]!;
  let laterTouches = 0;
  for (let i = to.index + 1; i < bars.length; i++) {
    const line = linePriceAt(from, to, i);
    const bar = bars[i]!;
    if (line == null || !finite(line) || line === 0) continue;
    const bandLow = line * (1 - r.bandPct);
    const bandHigh = line * (1 + r.bandPct);
    if (bar.low <= bandHigh && bar.high >= bandLow) laterTouches += 1;
  }
  return { kind: judged.trend, from, to, laterTouches };
}

/**
 * 저항 띠 위로 종가가 올라간 다음 봉의 종가가 그 띠 위쪽 안으로 다시 내려온 자리.
 * 가장 늦은 자리. 없으면 null. 가격을 만들지 않는다.
 */
export function findFailedBreakout(
  bars: PatternBar[],
  rules?: Partial<PatternRules>,
): { index: number; date: string; band: PriceBand } | null {
  const bands = supportResistanceBands(bars, rules).filter((b) => b.kind === "resistance");
  if (!bands.length) return null;
  let found: { index: number; date: string; band: PriceBand } | null = null;
  for (let i = 0; i < bars.length - 1; i++) {
    const close = bars[i]!.close;
    const next = bars[i + 1]!.close;
    if (!finite(close) || !finite(next)) continue;
    for (const band of bands) {
      if (close > band.high && next <= band.high) {
        found = { index: i, date: bars[i]!.date, band };
      }
    }
  }
  return found;
}

/**
 * 거래량이 있는 봉의 평균. 평균의 multiple배를 넘은 날짜.
 * 거래량이 2개보다 적으면 평균은 null, 날짜는 빈 목록.
 */
export function volumeAboveAverage(
  bars: Array<{ date: string; volume: number | null }>,
  multiple = 2,
): { average: number | null; dates: string[] } {
  const vols = bars.map((b) => b.volume).filter((v): v is number => v != null && Number.isFinite(v) && v >= 0);
  if (vols.length < 2) return { average: null, dates: [] };
  const average = vols.reduce((s, v) => s + v, 0) / vols.length;
  if (!(average > 0)) return { average, dates: [] };
  const dates = bars.filter((b) => b.volume != null && b.volume > average * multiple).map((b) => b.date);
  return { average, dates };
}
