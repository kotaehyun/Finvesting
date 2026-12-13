import type { Db } from "@finvesting/db";
import {
  groupCalendarByDay,
  monthGridMeta,
  taxFilingEventsForMonth,
  yearEndSimplifyNoticeForMonth,
  type MoneyCalendarItem,
} from "@finvesting/core";
import { currentKstMonth, loadOverview } from "./overview";

export async function loadMoneyCalendar(
  db: Db,
  userId: string,
  month = currentKstMonth(),
) {
  const overview = await loadOverview(db, userId, month);
  const fromLedger: MoneyCalendarItem[] = overview.upcoming.map((u) => ({
    kind: u.kind,
    title: u.title,
    scheduledOn: u.scheduledOn,
    amount: u.amount,
    actualAmount: u.actualAmount,
    href: u.href,
  }));
  const tax = taxFilingEventsForMonth(month);
  const items = [...fromLedger, ...tax].sort(
    (a, b) => a.scheduledOn.localeCompare(b.scheduledOn) || a.title.localeCompare(b.title),
  );
  return {
    month,
    items,
    byDay: groupCalendarByDay(items),
    grid: monthGridMeta(month),
    simplifyNotice: yearEndSimplifyNoticeForMonth(month),
  };
}
