import { and, desc, eq, gt, inArray, lte } from "drizzle-orm";
import { accounts, transactions, trades, instruments, quotes, type Db } from "@finvesting/db";
import {
  calculateNetWorthHistory,
  estimateMonthlyBreakdowns,
  monthEndDate,
  summarizeNetWorth,
  NET_WORTH_ESTIMATE_NOTE,
  type EstimatedNetWorthSummary,
  type NetWorthPositionInput,
} from "@finvesting/core";
import { loadHoldings, latestUsdKrw } from "./holdings";
import { currentKstMonth } from "./overview";

function getRecentMonths(count = 6, baseMonth = currentKstMonth()): string[] {
  const [y0, m0] = baseMonth.split("-").map(Number) as [number, number];
  const list: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(y0, m0 - 1 - i, 1));
    const mStr = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    list.push(mStr);
  }
  return list;
}

function kstDate(d: Date): string {
  return new Date(d.getTime() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export async function loadNetWorthHistory(
  db: Db,
  userId: string,
  monthsCount = 6,
  baseMonth = currentKstMonth(),
): Promise<EstimatedNetWorthSummary | null> {
  const months = getRecentMonths(monthsCount, baseMonth);
  const currentMonth = currentKstMonth();
  const pastMonths = months.filter((m) => m < currentMonth);

  // 홈(overview)과 같은 기준: 활성 계좌, 최신 환율(없으면 외화는 미환산)
  const accts = await db.select().from(accounts).where(and(eq(accounts.userId, userId), eq(accounts.isActive, true)));
  const usdkrw = await latestUsdKrw(db);
  const fx = { USD: usdkrw };

  const txns = pastMonths.length
    ? await db.select().from(transactions)
      .where(and(eq(transactions.userId, userId), gt(transactions.date, monthEndDate(pastMonths[0]!))))
    : [];

  const allTrades = await db.select().from(trades).where(eq(trades.userId, userId));
  const instIds = [...new Set(allTrades.map((t) => t.instrumentId))];
  const insts = instIds.length
    ? await db.select().from(instruments).where(inArray(instruments.id, instIds))
    : [];
  const currencyOf = new Map(insts.map((i) => [i.id, i.currency ?? "KRW"]));

  const positionsByMonth: Record<string, NetWorthPositionInput[]> = {};
  const closesByMonth: Record<string, Record<string, number>> = {};
  for (const m of pastMonths) {
    const end = monthEndDate(m);
    const qty = new Map<string, number>();
    for (const t of allTrades) {
      if (kstDate(t.tradedAt) > end) continue;
      const delta = t.side === "buy" ? Number(t.quantity) : -Number(t.quantity);
      qty.set(t.instrumentId, (qty.get(t.instrumentId) ?? 0) + delta);
    }
    const held = [...qty].filter(([, q]) => q > 0);
    positionsByMonth[m] = held.map(([instrumentId, quantity]) => ({
      instrumentId,
      quantity,
      currency: currencyOf.get(instrumentId) ?? "KRW",
    }));

    const closes: Record<string, number> = {};
    if (held.length) {
      const rows = await db
        .selectDistinctOn([quotes.instrumentId], { instrumentId: quotes.instrumentId, close: quotes.close })
        .from(quotes)
        .where(and(inArray(quotes.instrumentId, held.map(([id]) => id)), lte(quotes.date, end)))
        .orderBy(quotes.instrumentId, desc(quotes.date));
      for (const r of rows) closes[r.instrumentId] = Number(r.close);
    }
    closesByMonth[m] = closes;
  }

  const holdings = months.some((m) => m >= currentMonth) ? await loadHoldings(db, userId) : null;

  const breakdowns = estimateMonthlyBreakdowns({
    months,
    currentMonth,
    accounts: accts.map((a) => ({ id: a.id, type: a.type, currency: a.currency, balance: Number(a.balance) })),
    txns: txns.map((t) => ({
      accountId: t.accountId,
      counterAccountId: t.counterAccountId,
      date: t.date,
      amount: Number(t.amount),
      direction: t.direction,
    })),
    fx,
    positionsByMonth,
    closesByMonth,
    currentHoldings: {
      marketValueKrw: holdings?.totals.marketValueKrw ?? 0,
      missingQuote: holdings?.totals.missingQuote ?? 0,
    },
  });

  const summary = summarizeNetWorth(calculateNetWorthHistory(breakdowns));
  if (!summary) return null;
  return { ...summary, basis: "estimated", note: NET_WORTH_ESTIMATE_NOTE };
}
