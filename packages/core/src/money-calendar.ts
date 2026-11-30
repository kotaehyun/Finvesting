/**
 * 다가오는 돈 달력 — 세금 신고 일정을 월별로 날짜에 붙인다.
 * ADR 0071. 출처는 기존 *FILING_CALENDAR 문언만. 해외주식·부가세 기한은 여기 넣지 않음.
 */

import { GIT_FILING_CALENDAR } from "./gitax";
import { UNLISTED_FILING_CALENDAR } from "./unlisted-filing";

export type MoneyCalendarKind =
  | "recurring"
  | "savings_pay"
  | "savings_maturity"
  | "tax_filing";

export type MoneyCalendarItem = {
  kind: MoneyCalendarKind;
  title: string;
  scheduledOn: string; // YYYY-MM-DD
  amount: number | null;
  actualAmount: number | null;
  href: string;
  /** 세금 행만. 조문 */
  article?: string;
};

function lastDayOfMonth(month: string): number {
  const [y, m] = month.split("-").map(Number) as [number, number];
  return new Date(y, m, 0).getDate();
}

function ymd(month: string, day: number): string {
  const last = lastDayOfMonth(month);
  const d = Math.min(Math.max(1, day), last);
  return `${month}-${String(d).padStart(2, "0")}`;
}

/**
 * 조회 월에 해당하는 세금 신고 일정만.
 * - 5월: 종소세 확정·양도 확정 (다음해 5.1~5.31) → 1일·말일
 * - 8월: 양도 예정신고 상반기 마감 8.31
 * - 2월: 양도 예정신고 하반기 마감(말일)
 */
export function taxFilingEventsForMonth(month: string): MoneyCalendarItem[] {
  if (!/^\d{4}-\d{2}$/.test(month)) return [];
  const mon = Number(month.slice(5, 7));
  const out: MoneyCalendarItem[] = [];

  if (mon === 5) {
    const git = GIT_FILING_CALENDAR.find((e) => e.id === "final");
    if (git) {
      out.push({
        kind: "tax_filing",
        title: `${git.period} 시작`,
        scheduledOn: ymd(month, 1),
        amount: null,
        actualAmount: null,
        href: "/tax",
        article: git.article,
      });
      out.push({
        kind: "tax_filing",
        title: `${git.period} 마감`,
        scheduledOn: ymd(month, 31),
        amount: null,
        actualAmount: null,
        href: "/tax",
        article: git.article,
      });
    }
    const cgtFinal = UNLISTED_FILING_CALENDAR.find((e) => e.id === "cgt_final");
    if (cgtFinal) {
      out.push({
        kind: "tax_filing",
        title: `${cgtFinal.period} 시작`,
        scheduledOn: ymd(month, 1),
        amount: null,
        actualAmount: null,
        href: "/tax",
        article: cgtFinal.article,
      });
      out.push({
        kind: "tax_filing",
        title: `${cgtFinal.period} 마감`,
        scheduledOn: ymd(month, 31),
        amount: null,
        actualAmount: null,
        href: "/tax",
        article: cgtFinal.article,
      });
    }
  }

  if (mon === 8) {
    const h1 = UNLISTED_FILING_CALENDAR.find((e) => e.id === "cgt_h1");
    if (h1) {
      out.push({
        kind: "tax_filing",
        title: `${h1.period} 마감`,
        scheduledOn: ymd(month, 31),
        amount: null,
        actualAmount: null,
        href: "/tax",
        article: h1.article,
      });
    }
  }

  if (mon === 2) {
    const h2 = UNLISTED_FILING_CALENDAR.find((e) => e.id === "cgt_h2");
    if (h2) {
      out.push({
        kind: "tax_filing",
        title: `${h2.period} 마감`,
        scheduledOn: ymd(month, lastDayOfMonth(month)),
        amount: null,
        actualAmount: null,
        href: "/tax",
        article: h2.article,
      });
    }
  }

  return out;
}

/** 같은 날끼리 묶고 날짜 순. */
export function groupCalendarByDay(
  items: MoneyCalendarItem[],
): Array<{ date: string; items: MoneyCalendarItem[] }> {
  const map = new Map<string, MoneyCalendarItem[]>();
  for (const it of items) {
    const list = map.get(it.scheduledOn) ?? [];
    list.push(it);
    map.set(it.scheduledOn, list);
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, dayItems]) => ({
      date,
      items: dayItems.sort((a, b) => a.title.localeCompare(b.title)),
    }));
}

/** 달력 그리드용: 해당 월 1일 요일(0=일)~말일. */
export function monthGridMeta(month: string): {
  year: number;
  month: number;
  daysInMonth: number;
  /** 1일의 요일 0=일요일 */
  startWeekday: number;
} {
  const [y, m] = month.split("-").map(Number) as [number, number];
  const daysInMonth = lastDayOfMonth(month);
  // KST 기준 날짜만 쓰므로 UTC 정오로 요일 계산
  const startWeekday = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
  return { year: y, month: m, daysInMonth, startWeekday };
}
