/**
 * 보조 지표. 저장된 종가·거래량만 쓴다. 없는 값을 채우지 않는다.
 *
 * SMA(n)_t = (C_t + … + C_{t-n+1}) / n
 * 볼린저: 중심 = SMA(n), 표준편차 σ = sqrt( Σ(C_i − SMA)^2 / n )  (모집단, 기간 n)
 *   상단 = SMA + k·σ, 하단 = SMA − k·σ
 * RSI(n): Wilder.
 *   첫 평균상승·평균하락 = 첫 n개 변화의 단순평균
 *   이후 평균상승 = (이전 평균상승 × (n−1) + 이번 상승) / n
 *   RS = 평균상승 / 평균하락, RSI = 100 − 100 / (1 + RS)
 *   평균하락이 0이고 평균상승이 0보다 크면 100, 둘 다 0이면 null
 * MACD: EMA(fast) − EMA(slow). 시그널 = MACD의 EMA(signal). 히스토그램 = MACD − 시그널
 *   EMA 첫 값 = 첫 period개의 단순평균, 이후 EMA = 이전 EMA + α·(값 − 이전 EMA), α = 2 / (period + 1)
 * 거래량: 입력 거래량을 그대로 돌려준다. 없으면 null
 */

export function sma(values: readonly number[], period: number): Array<number | null> {
  const out: Array<number | null> = values.map(() => null);
  if (!Number.isInteger(period) || period < 1) return out;
  let sum = 0;
  for (let i = 0; i < values.length; i++) {
    sum += values[i]!;
    if (i >= period) sum -= values[i - period]!;
    if (i >= period - 1) out[i] = sum / period;
  }
  return out;
}

export type BollingerPoint = { mid: number | null; upper: number | null; lower: number | null };

export function bollinger(values: readonly number[], period: number, mult: number): BollingerPoint[] {
  const mid = sma(values, period);
  return values.map((_, i) => {
    const m = mid[i];
    if (m == null || !Number.isFinite(mult)) return { mid: null, upper: null, lower: null };
    let sq = 0;
    for (let j = i - period + 1; j <= i; j++) {
      const d = values[j]! - m;
      sq += d * d;
    }
    const sd = Math.sqrt(sq / period);
    return { mid: m, upper: m + mult * sd, lower: m - mult * sd };
  });
}

export function rsi(values: readonly number[], period: number): Array<number | null> {
  const out: Array<number | null> = values.map(() => null);
  if (!Number.isInteger(period) || period < 1 || values.length <= period) return out;
  let gain = 0;
  let loss = 0;
  for (let i = 1; i <= period; i++) {
    const ch = values[i]! - values[i - 1]!;
    if (ch > 0) gain += ch;
    else loss -= ch;
  }
  let avgGain = gain / period;
  let avgLoss = loss / period;
  out[period] = rsiFrom(avgGain, avgLoss);
  for (let i = period + 1; i < values.length; i++) {
    const ch = values[i]! - values[i - 1]!;
    const g = ch > 0 ? ch : 0;
    const l = ch < 0 ? -ch : 0;
    avgGain = (avgGain * (period - 1) + g) / period;
    avgLoss = (avgLoss * (period - 1) + l) / period;
    out[i] = rsiFrom(avgGain, avgLoss);
  }
  return out;
}

function rsiFrom(avgGain: number, avgLoss: number): number | null {
  if (avgLoss === 0 && avgGain === 0) return null;
  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}

export type MacdPoint = { macd: number | null; signal: number | null; hist: number | null };

function ema(values: readonly (number | null)[], period: number): Array<number | null> {
  const out: Array<number | null> = values.map(() => null);
  if (!Number.isInteger(period) || period < 1) return out;
  const alpha = 2 / (period + 1);
  let seed = 0;
  let seen = 0;
  let prev: number | null = null;
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (v == null || !Number.isFinite(v)) continue;
    if (prev == null) {
      seed += v;
      seen += 1;
      if (seen === period) {
        prev = seed / period;
        out[i] = prev;
      }
      continue;
    }
    prev = prev + alpha * (v - prev);
    out[i] = prev;
  }
  return out;
}

export function macd(values: readonly number[], fast: number, slow: number, signalPeriod: number): MacdPoint[] {
  const emaFast = ema(values, fast);
  const emaSlow = ema(values, slow);
  const line: Array<number | null> = values.map((_, i) => {
    const a = emaFast[i];
    const b = emaSlow[i];
    if (a == null || b == null) return null;
    return a - b;
  });
  const signal = ema(line, signalPeriod);
  return values.map((_, i) => {
    const m = line[i] ?? null;
    const s = signal[i] ?? null;
    return { macd: m, signal: s, hist: m != null && s != null ? m - s : null };
  });
}

export function volumeSeries(volumes: readonly (number | null)[]): Array<number | null> {
  return volumes.map((v) => (v != null && Number.isFinite(v) ? v : null));
}
