import { and, eq, gte, lte } from "drizzle-orm";
import { accounts, transactions, type Db } from "@finvesting/db";
import {
  averageMonthlyPace,
  debtPayoffGoal,
  emergencyGoalFromProfile,
  listCompletedMonths,
} from "@finvesting/core";
import { currentKstMonth, loadOverview, monthRange } from "./overview";
import { latestUsdKrw } from "./holdings";

const PACE_MONTHS = 3;

/** 원화 잔액. 외화인데 환율 없으면 null (합계 제외). */
export function balanceKrw(
  balance: string | number,
  currency: string | null | undefined,
  usdkrw: number | null,
): number | null {
  const raw = Number(balance);
  if (!Number.isFinite(raw)) return 0;
  const curr = (currency || "KRW").toUpperCase();
  if (curr === "KRW") return Math.abs(raw);
  if (curr === "USD" && usdkrw != null && usdkrw > 0) return Math.abs(Math.round(raw * usdkrw));
  return null;
}

type PaceKind = "saving" | "loan_repayment";

async function monthlyCategoryPace(
  db: Db,
  userId: string,
  throughMonth: string,
  kind: PaceKind,
  counterAccountId?: string,
) {
  const months = listCompletedMonths(throughMonth, PACE_MONTHS);
  if (!months.length) return 0;
  const from = monthRange(months[0]!).from;
  const to = monthRange(months[months.length - 1]!).to;
  const rows = await db
    .select({
      date: transactions.date,
      amount: transactions.amount,
      direction: transactions.direction,
      category: transactions.category,
      counterAccountId: transactions.counterAccountId,
    })
    .from(transactions)
    .where(and(eq(transactions.userId, userId), gte(transactions.date, from), lte(transactions.date, to)));

  const amounts: number[] = [];
  for (const m of months) {
    const { from: f, to: t } = monthRange(m);
    const monthRows = rows.filter((r) => r.date >= f && r.date <= t);
    if (kind === "saving") {
      const sum = monthRows
        .filter((r) => r.direction === "out" && r.category === "saving")
        .reduce((s, r) => s + Number(r.amount), 0);
      amounts.push(sum);
    } else {
      const sum = monthRows
        .filter((r) => {
          if (r.direction !== "out" || r.category !== "loan_repayment") return false;
          if (counterAccountId != null) return r.counterAccountId === counterAccountId;
          return true;
        })
        .reduce((s, r) => s + Number(r.amount), 0);
      amounts.push(sum);
    }
  }
  return averageMonthlyPace(amounts);
}

/** 계좌별 상환 기록이 있는지(속도 구간에 한 건이라도). */
async function hasLinkedRepay(
  db: Db,
  userId: string,
  throughMonth: string,
  loanAccountId: string,
): Promise<boolean> {
  const months = listCompletedMonths(throughMonth, PACE_MONTHS);
  if (!months.length) return false;
  const from = monthRange(months[0]!).from;
  const to = monthRange(months[months.length - 1]!).to;
  const rows = await db
    .select({ id: transactions.id })
    .from(transactions)
    .where(
      and(
        eq(transactions.userId, userId),
        eq(transactions.category, "loan_repayment"),
        eq(transactions.direction, "out"),
        eq(transactions.counterAccountId, loanAccountId),
        gte(transactions.date, from),
        lte(transactions.date, to),
      ),
    )
    .limit(1);
  return rows.length > 0;
}

export async function loadGoals(db: Db, userId: string, month = currentKstMonth()) {
  const overview = await loadOverview(db, userId, month);
  const savePace = await monthlyCategoryPace(db, userId, month, "saving");
  const repayPace = await monthlyCategoryPace(db, userId, month, "loan_repayment");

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

  const loanAccts = accts.filter((a) => a.type === "loan");
  const debts = [];
  for (const a of loanAccts) {
    const remaining = balanceKrw(a.balance, a.currency, usdkrw);
    if (remaining == null) {
      debts.push({
        accountId: a.id,
        name: a.name,
        currency: a.currency,
        fxMissing: true as const,
        linkedRepay: false,
        progress: debtPayoffGoal({ remaining: 0, startAmount: null, monthlyPace: 0 }),
      });
      continue;
    }
    const linked = await hasLinkedRepay(db, userId, month, a.id);
    const accountPace = linked
      ? await monthlyCategoryPace(db, userId, month, "loan_repayment", a.id)
      : 0;
    debts.push({
      accountId: a.id,
      name: a.name,
      currency: a.currency,
      fxMissing: false as const,
      linkedRepay: linked,
      progress: debtPayoffGoal({
        remaining,
        startAmount: null,
        monthlyPace: linked ? accountPace : 0,
      }),
    });
  }

  const loanTotal = debts
    .filter((d) => !d.fxMissing)
    .reduce((s, d) => s + d.progress.currentAmount, 0);
  const debtTotal = debtPayoffGoal({
    remaining: loanTotal,
    startAmount: null,
    monthlyPace: repayPace,
  });

  return {
    month,
    paceMonths: PACE_MONTHS,
    paceMonthsLabel: listCompletedMonths(month, PACE_MONTHS),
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
