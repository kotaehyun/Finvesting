/** 보유 행에 실시간(또는 최근) 호가를 얹어 평가·손익만 다시 계산한다. 체결·평단은 건드리지 않는다. */

export type LiveMark = {
  instrumentId: string;
  price: number;
  asOf: string; // ISO
  source: string;
};

export type LiveHoldRow = {
  instrumentId: string;
  quantity: number;
  avgCost: number;
  avgFxRate: number;
  currency: string;
  lastPrice: number | null;
  lastDate: string | null;
  quoteSource: string | null;
  marketValue: number | null;
  cost: number;
  pnl: number | null;
  pnlRate: number | null;
  marketValueKrw: number | null;
  costKrw: number;
  pnlKrw: number | null;
};

export type LiveHoldTotals = {
  marketValueKrw: number;
  costKrw: number;
  pnlKrw: number;
  openCount: number;
  missingQuote: number;
  liveCount: number;
};

function revalue(row: LiveHoldRow, price: number, fx: number): LiveHoldRow {
  const marketValue = row.quantity * price;
  const cost = row.quantity * row.avgCost;
  const marketValueKrw = marketValue * fx;
  const costKrw = cost * row.avgFxRate;
  const pnl = marketValue - cost;
  const pnlKrw = marketValueKrw - costKrw;
  return {
    ...row,
    lastPrice: price,
    marketValue,
    cost,
    pnl,
    pnlRate: cost > 0 ? pnl / cost : null,
    marketValueKrw,
    costKrw,
    pnlKrw,
  };
}

export function applyLiveMarks<T extends LiveHoldRow>(
  rows: T[],
  marks: LiveMark[],
  usdkrw: number | null,
): { rows: T[]; totals: LiveHoldTotals; asOf: string | null } {
  const byId = new Map(marks.map((m) => [m.instrumentId, m]));
  let liveCount = 0;
  let asOf: string | null = null;
  const out = rows.map((row) => {
    const m = byId.get(row.instrumentId);
    if (!m || !(m.price > 0) || !(row.quantity > 0)) return row;
    const fx = row.currency === "KRW" ? 1 : row.currency === "USD" && usdkrw != null ? usdkrw : row.avgFxRate;
    liveCount += 1;
    if (!asOf || m.asOf > asOf) asOf = m.asOf;
    return {
      ...revalue(row, m.price, fx),
      lastDate: m.asOf.slice(0, 10),
      quoteSource: m.source,
    } as T;
  });
  const open = out.filter((r) => r.quantity > 0);
  return {
    rows: out,
    asOf,
    totals: {
      marketValueKrw: open.reduce((s, p) => s + (p.marketValueKrw ?? 0), 0),
      costKrw: open.reduce((s, p) => s + p.costKrw, 0),
      pnlKrw: open.reduce((s, p) => s + (p.pnlKrw ?? 0), 0),
      openCount: open.length,
      missingQuote: open.filter((p) => p.lastPrice == null).length,
      liveCount,
    },
  };
}
