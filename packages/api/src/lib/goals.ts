import { and, eq, gte, lte } from "drizzle-orm";
import { accounts, transactions, type Db } from "@finvesting/db";
import {
  averageMonthlyPace,
  debtPayoffGoal,
  emergencyGoalFromProfile,
  listMonths,
  summarizeCashflow,
} from "@finvesting/core";
import { currentKstMonth, loadOverview, monthRange } from "./overview";
import { latestUsdKrw } from "./holdings";

const PACE_MONTHS = 3;

function balanceKrw(
  balance: string | number,
  currency: string | null | undefined,
  usdkrw: number | null,
): number {
  const raw = Number(balance);
  if (!Number.isFinite(raw)) return 0;
  const curr = (currency || "KRW").toUpperCase();
  if (curr === "KRW") return Math.abs(raw);
  if (curr === "USD" && usdkrw != null && usdkrw > 0) return Math.abs(Math.round(raw * usdkrw));
  return Math.abs(raw);
}

async function monthlyCategoryPace(
  db: Db,
  userId: string,
  throughMonth: string,
  useSavingInvest: boolean,
) {
  const months = listMonths(throughMonth, PACE_MONTHS);
  const from = monthRange(months[0] ?? throughMonth).from;
  const to = monthRange(months[months.length - 1] ?? throughMonth).to;
  const rows = await db
    .select({
      date: transactions.date,
      amount: transactions.amount,
      direction: transactions.direction,
      category: transactions.category,
    })
    .from(transactions)
    .where(and(eq(transactions.userId, userId), gte(transactions.date, from), lte(transactions.date, to)));

  const amounts: number[] = [];
  for (const m of months) {
    const { from: f, to: t } = monthRange(m);
    const monthRows = rows.filter((r) => r.date >= f && r.date <= t);
    if (useSavingInvest) {
      const cf = summarizeCashflow(
        monthRows.map((r) => ({
          amount: Number(r.amount),
          direction: r.direction as "in" | "out" | "transfer",
          category: r.category,
        })),
      );
      amounts.push(cf.savingAndInvest);
    } else {
      const sum = monthRows
        .filter((r) => r.direction === "out" && r.category === "loan_repayment")
        .reduce((s, r) => s + Number(r.amount), 0);
      amounts.push(sum);
    }
  }
  return averageMonthlyPace(amounts);
}

export async function loadGoals(db: Db, userId: string, month = currentKstMonth()) {
  const overview = await loadOverview(db, userId, month);
  const savePace = await monthlyCategoryPace(db, userId, month, true);
  const repayPace = await monthlyCategoryPace(db, userId, month, false);

  const emergency = emergencyGoalFromProfile({
    monthlyFixedCost: overview.profile?.monthlyFixedCost ?? 0,
    emergencyFundMonths: overview.profile?.emergencyFundMonths ?? 0,
    liquidAssets: overview.assets.liquid,
    monthlyPace: savePace,
  });

  const usdkrw = await latestUsdKrw(db);
  const accts = await db
    .select()
    .from(accounts)
    .where(and(eq(accounts.userId, userId), eq(accounts.isActive, true)));

  const debts = accts
    .filter((a) => a.type === "loan")
    .map((a) => {
      const remaining = balanceKrw(a.balance, a.currency, usdkrw);
      return {
        accountId: a.id,
        name: a.name,
        currency: a.currency,
        progress: debtPayoffGoal({
          remaining,
          startAmount: null,
          monthlyPace: repayPace,
        }),
      };
    });

  const loanTotal = debts.reduce((s, d) => s + d.progress.currentAmount, 0);
  const debtTotal = debtPayoffGoal({
    remaining: loanTotal,
    startAmount: null,
    monthlyPace: repayPace,
  });

  return {
    month,
    paceMonths: PACE_MONTHS,
    savePace,
    repayPace,
    emergency: {
      ...emergency,
      emergencyFundMonths: overview.profile?.emergencyFundMonths ?? null,
      monthlyFixedCost: overview.profile?.monthlyFixedCost ?? 0,
      liquidAssets: overview.assets.liquid,
    },
    debts,
    debtTotal,
    hrefs: {
      profile: "/profile",
      accounts: "/accounts",
    },
  };
}
