import { describe, expect, it } from "vitest";
import {
  daysUntilYearEnd,
  yearEndLimitProgress,
  yearEndWhatIf,
} from "./year-end-what-if";
import type { YearEndTaxInput } from "./tax";

const base: YearEndTaxInput = {
  grossSalary: 60_000_000,
  prepaidTax: 3_500_000,
  prepaidInsurance: 5_400_000,
  pensionSavingsContribution: 4_000_000,
  irpContribution: 2_000_000,
  housingSubscriptionDeposit: 2_400_000,
  insurancePremiumPaid: 800_000,
  creditCardSpent: 12_000_000,
  debitCardCashSpent: 8_000_000,
  dependentsCount: 0,
};

describe("yearEndWhatIf", () => {
  it("덮어쓰기 없으면 diff 0", () => {
    const r = yearEndWhatIf(base, {});
    expect(r.diff.refundOrPayback).toBe(0);
    expect(r.diff.determinedTax).toBe(0);
    expect(r.changed.determinedTax).toBe(r.base.determinedTax);
  });

  it("연금저축 납입을 늘리면 결정세액이 줄거나 같다", () => {
    const r = yearEndWhatIf(base, { pensionSavingsContribution: 6_000_000 });
    expect(r.changed.determinedTax).toBeLessThanOrEqual(r.base.determinedTax);
    expect(r.diff.determinedTax).toBe(r.changed.determinedTax - r.base.determinedTax);
  });
});

describe("yearEndLimitProgress", () => {
  it("JSON 한도만 쓰고 remaining을 계산한다", () => {
    const rows = yearEndLimitProgress(base);
    const pension = rows.find((x) => x.id === "pension_savings");
    expect(pension?.limit).toBe(6_000_000);
    expect(pension?.used).toBe(4_000_000);
    expect(pension?.remaining).toBe(2_000_000);
    expect(pension?.article).toMatch(/소득세법 제59조의3/);

    const combined = rows.find((x) => x.id === "pension_irp_combined");
    expect(combined?.used).toBe(6_000_000);
    expect(combined?.remaining).toBe(3_000_000);

    const insurance = rows.find((x) => x.id === "insurance_premium");
    expect(insurance?.remaining).toBe(200_000);
  });

  it("총급여 7천만원 초과면 주택청약 한도 행을 빼다", () => {
    const rows = yearEndLimitProgress({ ...base, grossSalary: 80_000_000 });
    expect(rows.find((x) => x.id === "housing_subscription")).toBeUndefined();
  });
});

describe("daysUntilYearEnd", () => {
  it("같은 해 12-31까지 일수", () => {
    expect(daysUntilYearEnd("2026-11-30", 2026)).toBe(31);
    expect(daysUntilYearEnd("2026-12-31", 2026)).toBe(0);
  });
});
