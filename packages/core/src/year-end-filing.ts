/**
 * 근로소득 연말정산·원천징수영수증 일정(조문) + 간소화 서비스(국세청 안내 JSON).
 * ADR 0071 후속. 회사 내부 제출 기한은 회사마다 달라 넣지 않는다.
 */

import calendarFile from "../data/tax/year-end-calendar.json";
import { assertDataFile, getValue } from "./load-data";

assertDataFile(calendarFile as Parameters<typeof assertDataFile>[0], "tax/year-end-calendar.json");

/** 소득세법 문언만. 달력 날짜는 2월 말일(제134조 제2항 제1호 보충). */
export const YEAR_END_STATUTE_CALENDAR = [
  {
    id: "ye_settle",
    month: 2,
    /** last = 해당 월 말일 */
    day: "last" as const,
    /** 달력 표시용. 문언은 2월분 지급 시(없으면 말일). */
    title: "근로소득 연말정산 마감",
    note: "2월분 급여 지급 시(없으면 2월 말일)",
    article: "소득세법 제137조·제134조 제2항 제1호",
    isDeadline: true,
  },
  {
    id: "ye_receipt",
    month: 2,
    day: "last" as const,
    title: "근로소득 원천징수영수증 발급 마감",
    note: "다음 연도 2월 말일까지",
    article: "소득세법 제143조 제1항",
    isDeadline: true,
  },
] as const;

type SimplifyItem = {
  id: string;
  label: string;
  month: number;
  dayEntryId: string;
  deadline?: boolean;
};

/** JSON에 있는 연도(effectiveFrom~To)에만 간소화 일정을 붙인다. */
export function yearEndSimplifyEventsForYear(year: number): Array<{
  id: string;
  label: string;
  month: number;
  day: number;
  article: string;
  isDeadline: boolean;
}> {
  const fromY = Number(String(calendarFile.defaults.effectiveFrom ?? "").slice(0, 4));
  const toRaw = calendarFile.defaults.effectiveTo;
  const toY = toRaw ? Number(String(toRaw).slice(0, 4)) : fromY;
  if (!Number.isFinite(fromY) || year < fromY || year > toY) return [];

  const items = (calendarFile.items ?? []) as SimplifyItem[];
  const out: Array<{
    id: string;
    label: string;
    month: number;
    day: number;
    article: string;
    isDeadline: boolean;
  }> = [];
  for (const item of items) {
    const day = getValue(calendarFile as Parameters<typeof getValue>[0], item.dayEntryId);
    if (day == null || !Number.isFinite(day) || day < 1 || day > 31) continue;
    const entry = (calendarFile.entries as Array<{ id: string; article?: string | null }>).find(
      (e) => e.id === item.dayEntryId,
    );
    out.push({
      id: item.id,
      label: item.label,
      month: item.month,
      day: Math.floor(day),
      article: entry?.article ?? calendarFile.defaults.article ?? "국세청 안내",
      isDeadline: Boolean(item.deadline),
    });
  }
  return out;
}
