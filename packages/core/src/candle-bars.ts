/** 일봉 OHLC → 차트용 봉. 주봉은 ISO 주(월~일, UTC 날짜 문자열 기준)로 묶는다. */

export type OhlcBar = {
  date: string; // YYYY-MM-DD (봉의 기준일: 일봉=당일, 주봉=그 주 마지막 거래일)
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number | null;
  /** 시·고·저가 원문이 없어 종가만 있음. 봉 대신 종가 점으로 그린다. */
  ohlcMissing?: boolean;
};

export type QuoteRowLike = {
  date: string;
  open: string | number | null;
  high: string | number | null;
  low: string | number | null;
  close: string | number;
  volume?: string | number | null;
};

function num(v: string | number | null | undefined): number | null {
  if (v == null || v === "") return null;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : null;
}

/** DB 행 → 일봉. 시·고·저가 없으면 ohlcMissing(종가만). 날짜 오름차순. */
export function toDailyBars(rows: QuoteRowLike[]): OhlcBar[] {
  const out: OhlcBar[] = [];
  for (const r of rows) {
    const close = num(r.close);
    if (close == null || !r.date) continue;
    const openN = num(r.open);
    const highN = num(r.high);
    const lowN = num(r.low);
    const ohlcMissing = openN == null || highN == null || lowN == null;
    if (ohlcMissing) {
      out.push({
        date: String(r.date).slice(0, 10),
        open: close,
        high: close,
        low: close,
        close,
        volume: num(r.volume ?? null),
        ohlcMissing: true,
      });
      continue;
    }
    const open = openN;
    const high = Math.max(highN, open, close);
    const low = Math.min(lowN, open, close);
    out.push({
      date: String(r.date).slice(0, 10),
      open,
      high,
      low,
      close,
      volume: num(r.volume ?? null),
    });
  }
  return out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

/** YYYY-MM-DD → ISO 주차 키 (연-Www). UTC 자정 기준. */
export function isoWeekKey(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const dt = new Date(Date.UTC(y!, m! - 1, d!));
  // ISO: 목요일이 속한 연도 = 주차 연도
  const day = dt.getUTCDay() || 7;
  dt.setUTCDate(dt.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
  const week = Math.ceil((((dt.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  return `${dt.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

/** 일봉을 주봉으로 합친다. 시가=주 첫날, 종가=주 마지막, 고/저=기간 최고/최저, 거래량=합. */
export function toWeeklyBars(daily: OhlcBar[]): OhlcBar[] {
  const groups = new Map<string, OhlcBar[]>();
  for (const b of daily) {
    const k = isoWeekKey(b.date);
    const list = groups.get(k);
    if (list) list.push(b);
    else groups.set(k, [b]);
  }
  const keys = [...groups.keys()].sort();
  const out: OhlcBar[] = [];
  for (const k of keys) {
    const list = groups.get(k)!;
    list.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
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
    const week: OhlcBar = {
      date: last.date,
      open: first.open,
      high,
      low,
      close: last.close,
      volume: hasVol ? vol : null,
    };
    if (list.every((b) => b.ohlcMissing)) week.ohlcMissing = true;
    out.push(week);
  }
  return out;
}

export type CandleFrame = "1d" | "1w";

export function barsForFrame(daily: OhlcBar[], frame: CandleFrame): OhlcBar[] {
  return frame === "1w" ? toWeeklyBars(daily) : daily;
}
