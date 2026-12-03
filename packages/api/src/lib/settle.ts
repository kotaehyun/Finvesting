import { and, eq, gte, lte, sql } from "drizzle-orm";
import { transactions, financialProfiles, payrollMonths, type Db } from "@finvesting/db";
import {
  addMonths,
  aggregateSettleYear,
  buildGrossFlowLinks,
  buildSettleCategoryCompare,
  buildSettleSummary,
  isSpendingCategory,
  listMonths,
  resolvePay,
  summarizeCashflow,
  withheldLedgerAmount,
  type CategoryAmountCount,
  type CashflowSummary,
  type SettlePaySlice,
} from "@finvesting/core";
import { currentKstMonth, loadOverview, monthRange } from "./overview";

function spendingCategoryTotals(
  rows: Array<{ amount: string | number; direction: string; category: string }>,
): CategoryAmountCount[] {
  const map = new Map<string, { amount: number; count: number }>();
  for (const t of rows) {
    if (t.direction !== "out") continue;
    if (!isSpendingCategory(t.category)) continue;
    const cur = map.get(t.category) ?? { amount: 0, count: 0 };
    cur.amount += Number(t.amount);
    cur.count += 1;
    map.set(t.category, cur);
  }
  return [...map.entries()].map(([category, v]) => ({
    category,
    amount: v.amount,
    count: v.count,
  }));
}

type TxnRow = { amount: string | number; direction: string; category: string; date: string };

function bundleFromRows(month: string, rows: TxnRow[]) {
  const likes = rows.map((t) => ({
    amount: Number(t.amount),
    direction: t.direction as "in" | "out" | "transfer",
    category: t.category,
  }));
  return {
    month,
    cashflow: summarizeCashflow(likes),
    categoryTotals: spendingCategoryTotals(rows),
    txnCount: rows.length,
  };
}

async function monthCashflowBundle(db: Db, userId: string, month: string) {
  const { from, to } = monthRange(month);
  const rows = await db
    .select()
    .from(transactions)
    .where(and(eq(transactions.userId, userId), gte(transactions.date, from), lte(transactions.date, to)));
  return bundleFromRows(month, rows);
}

/** 연간 원장을 한 번 읽고 월별로 나눈다 (R6). */
async function yearCashflowBundles(db: Db, userId: string, year: string) {
  const monthsInYear = listMonths(`${year}-12`, 12).filter((m) => m.startsWith(year));
  const from = `${year}-01-01`;
  const to = `${year}-12-31`;
  const rows = await db
    .select()
    .from(transactions)
    .where(and(eq(transactions.userId, userId), gte(transactions.date, from), lte(transactions.date, to)));

  const byMonth = new Map<string, TxnRow[]>();
  for (const m of monthsInYear) byMonth.set(m, []);
  for (const t of rows) {
    const m = t.date.slice(0, 7);
    const list = byMonth.get(m);
    if (list) list.push(t);
  }
  return monthsInYear.map((m) => bundleFromRows(m, byMonth.get(m) ?? []));
}

function emptyCashflow(): CashflowSummary {
  return {
    income: 0,
    fixedCost: 0,
    variableCost: 0,
    savingAndInvest: 0,
    net: 0,
    savingRate: 0,
    spendingRate: 0,
  };
}

function payFromProfile(
  profile: {
    monthlyGrossIncome?: string | number | null;
    monthlyNetIncome?: string | number | null;
    monthlyIncomeTax?: string | number | null;
    monthlyHealthInsurance?: string | number | null;
  } | undefined,
  payMonth: string,
): SettlePaySlice {
  const pay = resolvePay({
    monthlyGrossIncome: profile?.monthlyGrossIncome,
    monthlyNetIncome: profile?.monthlyNetIncome,
    monthlyIncomeTax: profile?.monthlyIncomeTax,
    monthlyHealthInsurance: profile?.monthlyHealthInsurance,
    payMonth,
  });
  return {
    gross: pay.gross,
    tax: pay.tax ?? 0,
    health: pay.health,
    nationalPension: "nationalPension" in pay ? (pay.nationalPension as number | null) : null,
    withholdTotal: "withholdTotal" in pay ? (pay.withholdTotal as number | null) : null,
  };
}

/** 급여 명세 스냅샷 → 흐름용 슬라이스. insuranceAmount는 원천 보험 합으로 취급. */
function payFromPayrollRow(row: {
  month: string;
  grossAmount: string | number;
  taxAmount: string | number;
  insuranceAmount: string | number;
  netAmount: string | number;
}): SettlePaySlice {
  const gross = Number(row.grossAmount);
  const tax = Number(row.taxAmount);
  const insurance = Number(row.insuranceAmount);
  return {
    gross,
    tax,
    health: insurance,
    nationalPension: 0,
    withholdTotal: tax + insurance,
  };
}

function sumPaySlices(slices: SettlePaySlice[]): SettlePaySlice {
  let gross = 0;
  let tax = 0;
  let health = 0;
  let nationalPension = 0;
  let withhold = 0;
  let anyWithhold = false;
  for (const p of slices) {
    gross += p.gross;
    tax += p.tax;
    health += p.health ?? 0;
    nationalPension += p.nationalPension ?? 0;
    if (p.withholdTotal != null) {
      withhold += p.withholdTotal;
      anyWithhold = true;
    }
  }
  return {
    gross,
    tax,
    health,
    nationalPension,
    withholdTotal: anyWithhold ? withhold : null,
  };
}

function sumCashflows(list: CashflowSummary[]): CashflowSummary {
  let income = 0;
  let fixedCost = 0;
  let variableCost = 0;
  let savingAndInvest = 0;
  for (const c of list) {
    income += c.income;
    fixedCost += c.fixedCost;
    variableCost += c.variableCost;
    savingAndInvest += c.savingAndInvest;
  }
  const spent = fixedCost + variableCost;
  const net = income - spent - savingAndInvest;
  return {
    income,
    fixedCost,
    variableCost,
    savingAndInvest,
    net,
    savingRate: income > 0 ? savingAndInvest / income : 0,
    spendingRate: income > 0 ? spent / income : 0,
  };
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
  const yearAgoMonth = addMonths(month, -12);
  const prevBundle = await monthCashflowBundle(db, userId, prevMonth);
  const yearAgoBundle = await monthCashflowBundle(db, userId, yearAgoMonth);
  const currentBundle = await monthCashflowBundle(db, userId, month);

  const [profile] = await db
    .select()
    .from(financialProfiles)
    .where(eq(financialProfiles.userId, userId));

  const payrollRows = await db
    .select()
    .from(payrollMonths)
    .where(
      and(
        eq(payrollMonths.userId, userId),
        sql`${payrollMonths.month} LIKE ${`${year}-%`}`,
      ),
    );
  const payrollByMonth = new Map(payrollRows.map((r) => [r.month, r]));

  const profilePay = payFromProfile(profile, month);
  const monthPayroll = payrollByMonth.get(month);
  const monthPay = monthPayroll ? payFromPayrollRow(monthPayroll) : profilePay;

  let summary = buildSettleSummary({
    current: currentBundle.cashflow,
    previous: prevBundle.cashflow,
    categoryTotals: currentBundle.categoryTotals.map(({ category, amount }) => ({
      category,
      amount,
    })),
  });

  const categoryCompare = buildSettleCategoryCompare({
    current: currentBundle.categoryTotals,
    // 원장 행이 없으면 null(비교 불가). 행은 있는데 해당 분류만 없으면 0.
    prev: prevBundle.txnCount > 0 ? prevBundle.categoryTotals : null,
    yearAgo: yearAgoBundle.txnCount > 0 ? yearAgoBundle.categoryTotals : null,
  });

  let flowCashflow = currentBundle.cashflow;
  let flowCategories = currentBundle.categoryTotals;
  let flowPay = monthPay;
  let payUnavailable = false;
  let unavailableReason: string | undefined;

  if (period === "year") {
    const bundles = await yearCashflowBundles(db, userId, year);
    const paySlices: SettlePaySlice[] = [];
    let hasAnyPayBasis = false;

    for (const b of bundles) {
      const row = payrollByMonth.get(b.month);
      if (row) {
        paySlices.push(payFromPayrollRow(row));
        hasAnyPayBasis = true;
      } else if (profilePay.gross > 0) {
        paySlices.push(payFromProfile(profile, b.month));
        hasAnyPayBasis = true;
      } else {
        paySlices.push({ gross: 0, tax: 0, health: 0 });
      }
    }

    summary = aggregateSettleYear(bundles);
    flowCashflow = sumCashflows(bundles.map((b) => b.cashflow));
    const catMap = new Map<string, number>();
    for (const b of bundles) {
      for (const c of b.categoryTotals) {
        catMap.set(c.category, (catMap.get(c.category) ?? 0) + c.amount);
      }
    }
    flowCategories = [...catMap.entries()].map(([category, amount]) => ({
      category,
      amount,
      count: 0,
    }));
    flowPay = sumPaySlices(paySlices);

    if (!hasAnyPayBasis) {
      payUnavailable = true;
      unavailableReason = "연간 급여 명세·프로필 급여가 없어 흐름 그림을 숨깁니다.";
      flowPay = { gross: 0, tax: 0, health: 0 };
      flowCashflow = emptyCashflow();
    }
  }

  const withheld = withheldLedgerAmount(flowCategories);
  const flow = buildGrossFlowLinks({
    pay: flowPay,
    cashflow: flowCashflow,
    withheldInLedger: withheld,
    payUnavailable,
    unavailableReason,
  });

  const displayPay = period === "year" ? flowPay : monthPay;

  return {
    month,
    year,
    period,
    summary,
    categoryCompare: period === "month" ? categoryCompare : [],
    flow,
    /** 화면 보조: 이상지출·다가오는 것·순자산은 overview 재사용 */
    spendAnomaly: overview.spendAnomaly,
    upcoming: overview.upcoming,
    assets: overview.assets,
    cashflow: currentBundle.cashflow,
    prevCashflow: prevBundle.cashflow,
    txnCount: currentBundle.txnCount,
    ledgerAsOf: overview.asOf,
    pay: {
      gross: displayPay.gross,
      net: Math.max(
        0,
        displayPay.gross -
          (displayPay.withholdTotal != null && displayPay.withholdTotal > 0
            ? displayPay.withholdTotal
            : displayPay.tax + (displayPay.health ?? 0) + (displayPay.nationalPension ?? 0)),
      ),
      tax: displayPay.tax ?? 0,
      health: displayPay.health,
    },
  };
}
