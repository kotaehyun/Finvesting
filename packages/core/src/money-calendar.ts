/**
 * 다가오는 돈 달력 — 세금 신고 일정을 월별로 날짜에 붙인다.
 * ADR 0071. *FILING_CALENDAR·연말정산 조문(제137·143조)·국세청 간소화 JSON.
 * 해외주식 양도·부가세·회사 내부 제출 기한은 넣지 않음.
 */

import { GIT_FILING_CALENDAR } from "./gitax";
import { UNLISTED_FILING_CALENDAR } from "./unlisted-filing";
import {
  YEAR_END_SIMPLIFY_PENDING_MESSAGE,
  YEAR_END_STATUTE_CALENDAR,
  yearEndSimplifyEventsForYear,
  yearEndSimplifyStatus,
} from "./year-end-filing";

/** 1월인데 그해 간소화 일정이 아직 발표 전이면 안내 문구, 아니면 null. */
export function yearEndSimplifyNoticeForMonth(month: string): string | null {
  if (!/^\d{4}-\d{2}$/.test(month) || month.slice(5, 7) !== "01") return null;
  return yearEndSimplifyStatus(Number(month.slice(0, 4))) === "pending" ? YEAR_END_SIMPLIFY_PENDING_MESSAGE : null;
}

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

/** YYYY-MM-DD가 토·일이면 true. 공휴일 표는 없음. */
export function isWeekendYmd(scheduledOn: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(scheduledOn)) return false;
  const [y, m, d] = scheduledOn.split("-").map(Number) as [number, number, number];
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return dow === 0 || dow === 6;
}

const WEEKEND_DEADLINE_NOTE = "(주말 — 다음 영업일까지)";
const APPLICABLE_ONLY_NOTE = "해당자만";

function withDeadlineNotes(title: string, scheduledOn: string, opts?: { applicableOnly?: boolean }): string {
  let t = title;
  if (opts?.applicableOnly && !t.includes(APPLICABLE_ONLY_NOTE)) {
    t = `${t} (${APPLICABLE_ONLY_NOTE})`;
  }
  if (title.includes("마감") && isWeekendYmd(scheduledOn) && !t.includes(WEEKEND_DEADLINE_NOTE)) {
    t = `${t} ${WEEKEND_DEADLINE_NOTE}`;
  }
  return t;
}

/**
 * 조회 월에 해당하는 세금 신고 일정만.
 * - 1월: 간소화 개통·최종자료(국세청 JSON, 해당 연도만)
 * - 2월: 연말정산 기준일·원천징수영수증(소득세법) + 양도 예정신고 하반기
 * - 5월: 종소세 확정·양도 확정 → 1일·말일
 * - 8월: 양도 예정신고 상반기 마감 8.31
 * 마감이 토·일이면 제목에 주말 안내. 예정신고는 「해당자만」.
 */
export function taxFilingEventsForMonth(month: string): MoneyCalendarItem[] {
  if (!/^\d{4}-\d{2}$/.test(month)) return [];
  const year = Number(month.slice(0, 4));
  const mon = Number(month.slice(5, 7));
  const out: MoneyCalendarItem[] = [];

  if (mon === 1) {
    for (const e of yearEndSimplifyEventsForYear(year)) {
      if (e.month !== 1) continue;
      const on = ymd(month, e.day);
      const title = e.isDeadline ? `${e.label} 마감` : e.label;
      out.push({
        kind: "tax_filing",
        title: withDeadlineNotes(title, on),
        scheduledOn: on,
        amount: null,
        actualAmount: null,
        href: "/tax",
        article: e.article,
      });
    }
  }

  if (mon === 5) {
    const git = GIT_FILING_CALENDAR.find((e) => e.id === "final");
    if (git) {
      const startOn = ymd(month, 1);
      const endOn = ymd(month, 31);
      out.push({
        kind: "tax_filing",
        title: withDeadlineNotes(`${git.period} 시작`, startOn),
        scheduledOn: startOn,
        amount: null,
        actualAmount: null,
        href: "/tax",
        article: git.article,
      });
      out.push({
        kind: "tax_filing",
        title: withDeadlineNotes(`${git.period} 마감`, endOn),
        scheduledOn: endOn,
        amount: null,
        actualAmount: null,
        href: "/tax",
        article: git.article,
      });
    }
    const cgtFinal = UNLISTED_FILING_CALENDAR.find((e) => e.id === "cgt_final");
    if (cgtFinal) {
      const startOn = ymd(month, 1);
      const endOn = ymd(month, 31);
      out.push({
        kind: "tax_filing",
        title: withDeadlineNotes(`${cgtFinal.period} 시작`, startOn),
        scheduledOn: startOn,
        amount: null,
        actualAmount: null,
        href: "/tax",
        article: cgtFinal.article,
      });
      out.push({
        kind: "tax_filing",
        title: withDeadlineNotes(`${cgtFinal.period} 마감`, endOn),
        scheduledOn: endOn,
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
      const endOn = ymd(month, 31);
      out.push({
        kind: "tax_filing",
        title: withDeadlineNotes(`${h1.period} 마감`, endOn, { applicableOnly: true }),
        scheduledOn: endOn,
        amount: null,
        actualAmount: null,
        href: "/tax",
        article: h1.article,
      });
    }
  }

  if (mon === 2) {
    const endOn = ymd(month, lastDayOfMonth(month));
    for (const e of YEAR_END_STATUTE_CALENDAR) {
      if (e.month !== 2) continue;
      out.push({
        kind: "tax_filing",
        title: withDeadlineNotes(e.title, endOn),
        scheduledOn: endOn,
        amount: null,
        actualAmount: null,
        href: "/tax",
        article: e.article,
      });
    }
    const h2 = UNLISTED_FILING_CALENDAR.find((e) => e.id === "cgt_h2");
    if (h2) {
      out.push({
        kind: "tax_filing",
        title: withDeadlineNotes(`${h2.period} 마감`, endOn, { applicableOnly: true }),
        scheduledOn: endOn,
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
