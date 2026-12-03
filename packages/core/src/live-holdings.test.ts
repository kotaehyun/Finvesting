import { describe, expect, it } from "vitest";
import { applyLiveMarks } from "./live-holdings";

const base = {
  instrumentId: "i1",
  quantity: 0.001,
  avgCost: 100_000_000,
  avgFxRate: 1,
  currency: "KRW",
  lastPrice: 80_000_000,
  lastDate: "2026-11-29",
  quoteSource: "upbit",
  marketValue: 80_000,
  cost: 100_000,
  pnl: -20_000,
  pnlRate: -0.2,
  marketValueKrw: 80_000,
  costKrw: 100_000,
  pnlKrw: -20_000,
};

describe("applyLiveMarks", () => {
  it("업비트 호가로 평가·손익을 다시 계산한다", () => {
    const { rows, totals, asOf } = applyLiveMarks(
      [base],
      [{ instrumentId: "i1", price: 90_000_000, asOf: "2026-12-03T07:00:00.000Z", source: "upbit-ticker" }],
      null,
    );
    expect(rows[0]!.lastPrice).toBe(90_000_000);
    expect(rows[0]!.marketValueKrw).toBe(90_000);
    expect(rows[0]!.pnlKrw).toBe(-10_000);
    expect(totals.liveCount).toBe(1);
    expect(totals.pnlKrw).toBe(-10_000);
    expect(asOf).toBe("2026-12-03T07:00:00.000Z");
  });

  it("마크가 없으면 원본을 유지한다", () => {
    const { rows, totals } = applyLiveMarks([base], [], null);
    expect(rows[0]).toEqual(base);
    expect(totals.liveCount).toBe(0);
  });
});
