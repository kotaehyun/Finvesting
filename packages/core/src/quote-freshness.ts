// 시세 기준일 신선도. 영업일은 월~금만 센다(공휴일 달력 없음 — 연휴에는 실제보다 하루이틀 늦게 판정될 수 있다).

/** 시세 기준일이 이 영업일 수를 넘게 지나면 stale. */
export const QUOTE_STALE_BUSINESS_DAYS = 7;

const DAY_MS = 24 * 60 * 60 * 1000;

function ymdToUtc(ymd: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
  if (!m) return null;
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isFinite(t) ? t : null;
}

function utcToYmd(t: number): string {
  return new Date(t).toISOString().slice(0, 10);
}

/** from 다음 날부터 to까지(포함) 월~금 일수. to <= from이면 0. */
export function weekdaysBetween(from: string, to: string): number {
  const a = ymdToUtc(from);
  const b = ymdToUtc(to);
  if (a == null || b == null || b <= a) return 0;
  let count = 0;
  for (let t = a + DAY_MS; t <= b; t += DAY_MS) {
    const dow = new Date(t).getUTCDay();
    if (dow !== 0 && dow !== 6) count++;
  }
  return count;
}

export type QuoteFreshness =
  | { status: "empty"; asOf: null; businessDaysBehind: null }
  | { status: "ok" | "stale"; asOf: string; businessDaysBehind: number };

/** 시세 기준일(asOf)과 오늘(today, YYYY-MM-DD)로 신선도를 판정한다. */
export function quoteFreshness(
  asOf: string | null | undefined,
  today: string,
  maxBusinessDays = QUOTE_STALE_BUSINESS_DAYS,
): QuoteFreshness {
  if (!asOf || ymdToUtc(asOf) == null) return { status: "empty", asOf: null, businessDaysBehind: null };
  const behind = weekdaysBetween(asOf, today);
  return { status: behind > maxBusinessDays ? "stale" : "ok", asOf, businessDaysBehind: behind };
}

export function quoteStaleMessage(asOf: string): string {
  return `시세가 ${asOf}에서 멈춰 있어요`;
}

export type QuoteFreshnessByItem = { staleCount: number; oldest: string | null; staleIds: string[] };

/**
 * 종목별로 판정한다. 가장 늦은 날짜 하나로 보면 일부 출처만 멈춘 것을 놓친다(업비트는 들어오고 Yahoo만 멈춤).
 * lastDate가 없는 종목은 「시세 없음」이라 여기서 세지 않는다.
 */
export function quoteFreshnessByItem(
  items: ReadonlyArray<{ id: string; lastDate: string | null | undefined }>,
  today: string,
  maxBusinessDays = QUOTE_STALE_BUSINESS_DAYS,
): QuoteFreshnessByItem {
  const staleIds: string[] = [];
  let oldest: string | null = null;
  for (const it of items) {
    if (quoteFreshness(it.lastDate, today, maxBusinessDays).status !== "stale") continue;
    staleIds.push(it.id);
    if (oldest == null || it.lastDate! < oldest) oldest = it.lastDate!;
  }
  return { staleCount: staleIds.length, oldest, staleIds };
}

export function quoteStaleItemsMessage(count: number, oldest: string): string {
  return `시세가 멈춘 종목 ${count}개(가장 오래된 ${oldest})`;
}

/**
 * 기간 등락에 쓸 시세가 기간 시작·끝에서 이 평일 수 안에 있어야 한다.
 * 급등 기간이 짧으면 허용도 짧게: 1주는 1평일, 1개월은 3평일.
 * 5평일을 허용하면 1주 기간(평일 5일)에서 금요일에 처음 시세가 생긴 종목도 통과해 하루 등락이 「1주 급등」이 된다.
 */
export const PERIOD_RETURN_EDGE_BUSINESS_DAYS = { "1w": 1, "1m": 3 } as const;

export type PeriodReturnKey = keyof typeof PERIOD_RETURN_EDGE_BUSINESS_DAYS;

export function periodReturnEdgeBusinessDays(period: PeriodReturnKey): number {
  return PERIOD_RETURN_EDGE_BUSINESS_DAYS[period];
}

/**
 * 기간 등락을 계산해도 되는지. 첫 종가가 기간 시작(since) 뒤 edgeBusinessDays평일 안, 마지막 종가가 오늘 전 edgeBusinessDays평일 안이어야 한다.
 * 수집을 중간에 시작한 종목·수집이 멈춘 종목이 「급등」에 끼지 않게 한다.
 */
export function hasPeriodQuoteCoverage(
  firstDate: string | null | undefined,
  lastDate: string | null | undefined,
  since: string,
  today: string,
  edgeBusinessDays: number,
): boolean {
  if (!firstDate || !lastDate) return false;
  if (ymdToUtc(firstDate) == null || ymdToUtc(lastDate) == null) return false;
  return weekdaysBetween(since, firstDate) <= edgeBusinessDays && weekdaysBetween(lastDate, today) <= edgeBusinessDays;
}

/**
 * 일봉 채우기 시작일. 마지막 저장일(lastDate)과 이번 거래일(tradeDate) 사이에 평일이 비어 있으면
 * 그 다음 날(최대 maxDays 전까지)부터, 비어 있지 않으면 null. 저장된 시세가 없으면 maxDays 전부터.
 */
export function quoteBackfillStart(
  lastDate: string | null | undefined,
  tradeDate: string,
  maxDays = 90,
): string | null {
  const trade = ymdToUtc(tradeDate);
  if (trade == null) return null;
  const floor = trade - maxDays * DAY_MS;
  if (!lastDate) return utcToYmd(floor);
  const last = ymdToUtc(lastDate);
  if (last == null) return utcToYmd(floor);
  if (weekdaysBetween(lastDate, tradeDate) <= 1) return null;
  return utcToYmd(Math.max(last + DAY_MS, floor));
}
