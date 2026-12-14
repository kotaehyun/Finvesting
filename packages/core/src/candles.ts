/**
 * 저장된 일봉을 주봉·월봉으로 묶는다(ADR 0087).
 * 주 시작은 저장된 날짜의 월요일. 날짜는 거래소 시간대로 이미 저장돼 있다(ADR 0083).
 * Yahoo 주봉을 따로 받지 않는다.
 */
import type { OhlcBar, QuoteRowLike } from "./candle-bars";
import { toDailyBars } from "./candle-bars";

export type PracticeFrame = "1d" | "1w" | "1M";

export type FrameBar = OhlcBar & {
  /** 이번 주·이번 달이면 true. 훈련에서는 쓰지 않는다. */
  inProgress: boolean;
  /** 묶음 시작일. 주봉은 그 주 월요일, 월봉은 그 달 1일, 일봉은 당일. */
  periodStart: string;
};

function ymd(date: string): { y: number; m: number; d: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date.slice(0, 10));
  if (!m) return null;
  return { y: Number(m[1]), m: Number(m[2]), d: Number(m[3]) };
}

function isoDate(y: number, m: number, d: number): string {
  return `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/** YYYY-MM-DD의 월요일. 날짜 문자열만 쓰므로 시간대 변환을 하지 않는다. */
export function mondayOf(date: string): string | null {
  const p = ymd(date);
  if (!p) return null;
  const dt = new Date(Date.UTC(p.y, p.m - 1, p.d));
  const day = dt.getUTCDay() || 7;
  dt.setUTCDate(dt.getUTCDate() - (day - 1));
  return dt.toISOString().slice(0, 10);
}

export function monthStartOf(date: string): string | null {
  const p = ymd(date);
  if (!p) return null;
  return isoDate(p.y, p.m, 1);
}

function aggregate(list: OhlcBar[], periodStart: string, inProgress: boolean): FrameBar {
  const first = list[0]!;
  const last = list[list.length - 1]!;
  let high = first.high;
  let low = first.low;
  let vol: number | null = 0;
  let hasVol = false;
  for (const b of list) {
    if (b.high > high) high = b.high;
    if (b.low < low) low = b.low;
    if (b.volume != null) {
      hasVol = true;
      vol = (vol ?? 0) + b.volume;
    }
  }
  const bar: FrameBar = {
    date: last.date,
    open: first.open,
    high,
    low,
    close: last.close,
    volume: hasVol ? vol : null,
    inProgress,
    periodStart,
  };
  if (list.every((b) => b.ohlcMissing)) bar.ohlcMissing = true;
  return bar;
}

function groupDaily(daily: OhlcBar[], keyOf: (date: string) => string | null, asOf: string, currentKey: string | null): FrameBar[] {
  const groups = new Map<string, OhlcBar[]>();
  for (const b of daily) {
    const k = keyOf(b.date);
    if (!k) continue;
    const list = groups.get(k);
    if (list) list.push(b);
    else groups.set(k, [b]);
  }
  return [...groups.keys()].sort().map((k) => {
    const list = groups.get(k)!;
    list.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
    return aggregate(list, k, currentKey != null && k === currentKey);
  });
}

/** 일봉 → 주봉. asOf가 속한 주(월요일 시작)는 inProgress. */
export function toWeekly(daily: OhlcBar[], asOf: string): FrameBar[] {
  return groupDaily(daily, mondayOf, asOf, mondayOf(asOf));
}

/** 일봉 → 월봉. asOf가 속한 달은 inProgress. */
export function toMonthly(daily: OhlcBar[], asOf: string): FrameBar[] {
  return groupDaily(daily, monthStartOf, asOf, monthStartOf(asOf));
}

export function toFrameBars(rows: QuoteRowLike[], frame: PracticeFrame, asOf: string): FrameBar[] {
  const daily = toDailyBars(rows).map((b) => ({
    ...b,
    inProgress: b.date === asOf,
    periodStart: b.date,
  }));
  if (frame === "1w") return toWeekly(toDailyBars(rows), asOf);
  if (frame === "1M") return toMonthly(toDailyBars(rows), asOf);
  return daily;
}

/** 훈련용. 진행 중인 봉은 뺀다. */
export function completedFrameBars(rows: QuoteRowLike[], frame: PracticeFrame, asOf: string): FrameBar[] {
  return toFrameBars(rows, frame, asOf).filter((b) => !b.inProgress);
}
