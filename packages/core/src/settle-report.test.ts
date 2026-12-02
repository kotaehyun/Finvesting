import { describe, expect, it } from "vitest";
import {
  aggregateSettleYear,
  buildGrossFlowLinks,
  buildSettleSummary,
  flowConservationAmounts,
  withheldLedgerAmount,
} from "./settle-report";
import type { CashflowSummary } from "./cashflow";

const sample: CashflowSummary = {
  income: 3_000_000,
  fixedCost: 800_000,
  variableCost: 700_000,
  savingAndInvest: 500_000,
  net: 1_000_000,
  savingRate: 500_000 / 3_000_000,
  spendingRate: 1_500_000 / 3_000_000,
};

const prev: CashflowSummary = {
  income: 2_800_000,
  fixedCost: 800_000,
  variableCost: 600_000,
  savingAndInvest: 400_000,
  net: 1_000_000,
  savingRate: 400_000 / 2_800_000,
  spendingRate: 1_400_000 / 2_800_000,
};

const emptyCf: CashflowSummary = {
  income: 0,
  fixedCost: 0,
  variableCost: 0,
  savingAndInvest: 0,
  net: 0,
  savingRate: 0,
  spendingRate: 0,
};

describe("buildSettleSummary", () => {
  it("line은 income / spent(고정+변동) / savingAndInvest / remaining(=net)", () => {
    const s = buildSettleSummary({
      current: sample,
      previous: null,
      categoryTotals: [],
    });
    expect(s.status).toBe("ok");
    expect(s.line).toEqual({
      income: 3_000_000,
      spent: 1_500_000,
      savingAndInvest: 500_000,
      remaining: 1_000_000,
    });
    expect(s.vsPrev).toBeNull();
  });

  it("previous가 있으면 vsPrev에 current-previous 차이", () => {
    const s = buildSettleSummary({
      current: sample,
      previous: prev,
      categoryTotals: [],
    });
    expect(s.vsPrev).toEqual({
      incomeDelta: 200_000,
      spentDelta: 100_000,
      remainingDelta: 0,
    });
  });

  it("categoryRanks는 amount 내림차순", () => {
    const s = buildSettleSummary({
      current: sample,
      previous: null,
      categoryTotals: [
        { category: "food", amount: 100_000 },
        { category: "housing", amount: 800_000 },
        { category: "transport", amount: 200_000 },
      ],
    });
    expect(s.categoryRanks.map((r) => r.category)).toEqual([
      "housing",
      "transport",
      "food",
    ]);
  });

  it("전부 0이면 status empty, 아니면 ok", () => {
    expect(
      buildSettleSummary({
        current: emptyCf,
        previous: null,
        categoryTotals: [],
      }).status,
    ).toBe("empty");
    expect(
      buildSettleSummary({
        current: sample,
        previous: null,
        categoryTotals: [],
      }).status,
    ).toBe("ok");
  });
});

describe("buildGrossFlowLinks", () => {
  it("gross·원천·cashflow로 nodes/links를 만든다", () => {
    const f = buildGrossFlowLinks({
      pay: {
        gross: 4_200_000,
        tax: 250_000,
        health: 140_000,
        nationalPension: 189_000,
      },
      cashflow: sample,
    });
    expect(f.status).toBe("ok");
    expect(f.nodes.find((n) => n.id === "gross")?.amount).toBe(4_200_000);
    expect(f.nodes.find((n) => n.id === "tax_insurance")?.amount).toBe(579_000);
    expect(f.nodes.find((n) => n.id === "net")?.amount).toBe(3_621_000);
    expect(f.links).toContainEqual({ from: "gross", to: "tax_insurance", amount: 579_000 });
    expect(f.links).toContainEqual({ from: "gross", to: "net", amount: 3_621_000 });
    expect(f.links.some((l) => l.from === "gross" && l.to === "fixed")).toBe(false);
    expect(f.links.some((l) => l.from === "gross" && l.to === "gross")).toBe(false);
  });

  it("왼쪽 합 = 오른쪽 합(보존)", () => {
    const withheld = 120_000;
    const cf: CashflowSummary = {
      income: 3_000_000,
      fixedCost: 800_000, // 포함 원천 12만
      variableCost: 700_000,
      savingAndInvest: 500_000,
      net: 1_000_000,
      savingRate: 0,
      spendingRate: 0,
    };
    const f = buildGrossFlowLinks({
      pay: { gross: 3_500_000, tax: 200_000, health: 100_000, nationalPension: 150_000 },
      cashflow: cf,
      withheldInLedger: withheld,
    });
    const c = flowConservationAmounts(f, withheld);
    expect(c).not.toBeNull();
    expect(c!.left).toBe(c!.right);
    expect(f.nodes.find((n) => n.id === "fixed")?.amount).toBe(680_000);
    // net 3_050_000 > income 3_000_000 → 원장에 없는 급여 5만
    expect(f.nodes.find((n) => n.id === "unrecorded_pay")?.amount).toBe(50_000);
    expect(f.nodes.find((n) => n.id === "other_income")).toBeUndefined();
  });

  it("원장 수입 < 실수령이면 unrecorded_pay", () => {
    const f = buildGrossFlowLinks({
      pay: { gross: 4_000_000, tax: 200_000, health: 100_000, withholdTotal: 400_000 },
      cashflow: {
        income: 2_500_000,
        fixedCost: 800_000,
        variableCost: 700_000,
        savingAndInvest: 500_000,
        net: 500_000,
        savingRate: 0,
        spendingRate: 0,
      },
    });
    expect(f.nodes.find((n) => n.id === "unrecorded_pay")?.amount).toBe(1_100_000);
    expect(f.nodes.find((n) => n.id === "other_income")).toBeUndefined();
    const c = flowConservationAmounts(f, 0);
    expect(c!.left).toBe(c!.right);
  });

  it("gross 0·cashflow 비면 empty", () => {
    const f = buildGrossFlowLinks({
      pay: { gross: 0, tax: 0, health: 0 },
      cashflow: emptyCf,
    });
    expect(f.status).toBe("empty");
    expect(f.nodes).toEqual([]);
    expect(f.links).toEqual([]);
  });

  it("payUnavailable이면 unavailable", () => {
    const f = buildGrossFlowLinks({
      pay: { gross: 0, tax: 0, health: 0 },
      cashflow: sample,
      payUnavailable: true,
      unavailableReason: "연간 급여 근거 없음",
    });
    expect(f.status).toBe("unavailable");
    expect(f.reason).toContain("급여");
  });
});

describe("withheldLedgerAmount", () => {
  it("income_tax·health_insurance만 합산", () => {
    expect(
      withheldLedgerAmount([
        { category: "housing", amount: 500_000 },
        { category: "income_tax", amount: 100_000 },
        { category: "health_insurance", amount: 50_000 },
      ]),
    ).toBe(150_000);
  });
});

describe("aggregateSettleYear", () => {
  it("여러 달 cashflow를 합산한다", () => {
    const y = aggregateSettleYear([
      { month: "2026-01", cashflow: sample, categoryTotals: [] },
      { month: "2026-02", cashflow: prev, categoryTotals: [] },
    ]);
    expect(y.status).toBe("ok");
    expect(y.vsPrev).toBeNull();
    expect(y.line).toEqual({
      income: 5_800_000,
      spent: 2_900_000,
      savingAndInvest: 900_000,
      remaining: 2_000_000,
    });
  });

  it("같은 category는 합친 뒤 큰 순", () => {
    const y = aggregateSettleYear([
      {
        month: "2026-01",
        cashflow: sample,
        categoryTotals: [
          { category: "food", amount: 100_000 },
          { category: "housing", amount: 500_000 },
        ],
      },
      {
        month: "2026-02",
        cashflow: prev,
        categoryTotals: [
          { category: "food", amount: 50_000 },
          { category: "transport", amount: 200_000 },
        ],
      },
    ]);
    expect(y.categoryRanks).toEqual([
      { category: "housing", amount: 500_000 },
      { category: "transport", amount: 200_000 },
      { category: "food", amount: 150_000 },
    ]);
  });
});
