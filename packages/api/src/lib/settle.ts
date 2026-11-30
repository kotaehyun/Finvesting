import { and, eq, gte, lte } from "drizzle-orm";
import { transactions, financialProfiles, type Db } from "@finvesting/db";
import {
  addMonths,
  aggregateSettleYear,
  buildGrossFlowLinks,
  buildSettleSummary,
  isSpendingCategory,
  listMonths,
  resolvePay,
  summarizeCashflow,
  type CategoryTotal,
  type CashflowSummary,
} from "@finvesting/core";
import { currentKstMonth, loadOverview, monthRange } from "./overview";

function spendingCategoryTotals(
  rows: Array<{ amount: string | number; direction: string; category: string }>,
): CategoryTotal[] {
  const map = new Map<string, number>();
  for (const t of rows) {
    if (t.direction !== "out") continue;
    if (!isSpendingCategory(t.category)) continue;
    map.set(t.category, (map.get(t.category) ?? 0) + Number(t.amount));
  }
  return [...map.entries()].map(([category, amount]) => ({ category, amount }));
}

async function monthCashflowBundle(db: Db, userId: string, month: string) {
  const { from, to } = monthRange(month);
  const rows = await db
    .select()
    .from(transactions)
    .where(and(eq(transactions.userId, userId), gte(transactions.date, from), lte(transactions.date, to)));
  const likes = rows.map((t) => ({
    amount: Number(t.amount),
    direction: t.direction as "in" | "out" | "transfer",
    category: t.category,
  }));
  const cashflow = summarizeCashflow(likes);
  const categoryTotals = spendingCategoryTotals(rows);
  return { month, cashflow, categoryTotals, txnCount: rows.length };
}

export async function loadSettle(
  db: Db,
  userId: string,
  input?: { month?: string; period?: "month" | "year" },
) {
  const period = input?.period ?? "month";
  const month = input?.month ?? currentKstMonth();
  const year = month.slice(0, 4);

  const overview = await loadOverview(db, userId, month);
  const prevMonth = addMonths(month, -1);
  const prevBundle = await monthCashflowBundle(db, userId, prevMonth);
  const currentBundle = await monthCashflowBundle(db, userId, month);

  const [profile] = await db
    .select()
    .from(financialProfiles)
    .where(eq(financialProfiles.userId, userId));
  const pay = resolvePay({
    monthlyGrossIncome: profile?.monthlyGrossIncome,
    monthlyNetIncome: profile?.monthlyNetIncome,
    monthlyIncomeTax: profile?.monthlyIncomeTax,
    monthlyHealthInsurance: profile?.monthlyHealthInsurance,
    payMonth: month,
  });

  let summary = buildSettleSummary({
    current: currentBundle.cashflow,
    previous: prevBundle.cashflow,
    categoryTotals: currentBundle.categoryTotals,
  });

  if (period === "year") {
    const monthsInYear = listMonths(`${year}-12`, 12).filter((m) => m.startsWith(year));
    const bundles: Array<{ month: string; cashflow: CashflowSummary; categoryTotals: CategoryTotal[] }> = [];
    for (const m of monthsInYear) {
      bundles.push(await monthCashflowBundle(db, userId, m));
    }
    summary = aggregateSettleYear(bundles);
  }

  const flow = buildGrossFlowLinks({
    pay: {
      gross: pay.gross,
      tax: pay.tax ?? 0,
      health: pay.health,
      nationalPension: "nationalPension" in pay ? (pay.nationalPension as number | null) : null,
      withholdTotal: "withholdTotal" in pay ? (pay.withholdTotal as number | null) : null,
    },
    cashflow: currentBundle.cashflow,
  });

  return {
    month,
    year,
    period,
    summary,
    flow,
    /** 화면 보조: 이상지출·다가오는 것·순자산은 overview 재사용 */
    spendAnomaly: overview.spendAnomaly,
    upcoming: overview.upcoming,
    assets: overview.assets,
    cashflow: currentBundle.cashflow,
    prevCashflow: prevBundle.cashflow,
    txnCount: currentBundle.txnCount,
    pay: {
      gross: pay.gross,
      net: pay.net,
      tax: pay.tax ?? 0,
      health: pay.health,
    },
  };
}
