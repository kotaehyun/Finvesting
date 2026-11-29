import { eq, sql } from "drizzle-orm";
import { buildYearChoices, seoulTodayYear } from "@finvesting/core";
import {
  incomes,
  payrollMonths,
  trades,
  transactions,
  type Db,
} from "@finvesting/db";

function asYear(v: unknown): number | null {
  if (v == null || v === "") return null;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 2000 || n > 2100) return null;
  return Math.trunc(n);
}

async function minOf(values: Array<number | null>): Promise<number | null> {
  let min: number | null = null;
  for (const v of values) {
    if (v == null) continue;
    min = min == null ? v : Math.min(min, v);
  }
  return min;
}

/**
 * 세금·전표에 쓸 연도 목록.
 * 거래·체결·배당·이자·급여월의 가장 이른 연도부터 KST 올해까지.
 * 데이터가 없으면 [올해, 작년].
 */
export async function loadAvailableYears(db: Db, userId: string) {
  const todayYear = seoulTodayYear();
  try {
    const [txn, trade, income, payroll] = await Promise.all([
      db
        .select({ y: sql<string | number | null>`min(extract(year from ${transactions.date}))` })
        .from(transactions)
        .where(eq(transactions.userId, userId)),
      db
        .select({
          y: sql<string | number | null>`min(extract(year from (${trades.tradedAt} at time zone 'Asia/Seoul')))`,
        })
        .from(trades)
        .where(eq(trades.userId, userId)),
      db
        .select({ y: sql<string | number | null>`min(extract(year from ${incomes.paidOn}))` })
        .from(incomes)
        .where(eq(incomes.userId, userId)),
      db
        .select({ y: sql<string | number | null>`min(nullif(left(${payrollMonths.month}, 4), '')::int)` })
        .from(payrollMonths)
        .where(eq(payrollMonths.userId, userId)),
    ]);

    const earliestYear = await minOf([
      asYear(txn[0]?.y),
      asYear(trade[0]?.y),
      asYear(income[0]?.y),
      asYear(payroll[0]?.y),
    ]);

    return {
      status: "ok" as const,
      todayYear,
      earliestYear,
      years: buildYearChoices(todayYear, earliestYear),
    };
  } catch {
    return {
      status: "unavailable" as const,
      todayYear,
      earliestYear: null,
      years: buildYearChoices(todayYear, null),
    };
  }
}
