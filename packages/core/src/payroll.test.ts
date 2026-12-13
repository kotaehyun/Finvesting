import { describe, expect, it } from "vitest";
import { earnedIncomeDeduction, incomeTaxBaseFromMonthly, payrollRatesMissingMessage, statutoryWithholding } from "./payroll";

describe("statutoryWithholding", () => {
  it("300만 원 세전에 2026 근로자 부담을 원 단위 절사한다", () => {
    const w = statutoryWithholding(3_000_000, 0);
    expect(w.nationalPension).toBe(142_500);
    expect(w.healthInsurance).toBe(107_850);
    expect(w.longTermCare).toBe(14_172);
    expect(w.employmentInsurance).toBe(27_000);
    expect(w.localTax).toBe(0);
  });

  it("국세가 있으면 지방세는 10%다", () => {
    const w = statutoryWithholding(3_000_000, 80_000);
    expect(w.nationalTax).toBe(80_000);
    expect(w.localTax).toBe(8_000);
  });

  it("국민연금은 상한을 넘지 않는다", () => {
    const w = statutoryWithholding(20_000_000, 0);
    expect(w.pensionBase).toBe(6_590_000);
    expect(w.nationalPension).toBe(313_025);
  });

  it("2026년 1~6월 상한은 637만, 7월부터는 659만", () => {
    expect(statutoryWithholding(20_000_000, 0, "2026-01").pensionBase).toBe(6_370_000);
    expect(statutoryWithholding(20_000_000, 0, "2026-06").pensionBase).toBe(6_370_000);
    expect(statutoryWithholding(20_000_000, 0, "2026-07").pensionBase).toBe(6_590_000);
    expect(statutoryWithholding(100_000, 0, "2026-03").pensionBase).toBe(400_000);
    expect(statutoryWithholding(100_000, 0, "2026-08").pensionBase).toBe(410_000);
  });

  it("요율을 바꾸면 국민연금이 바뀐다", () => {
    const w = statutoryWithholding(3_000_000, 0, "2026-07", {
      nationalPensionEmployee: 0.1,
      healthInsuranceTotal: 0.0719,
      healthInsuranceEmployeeShare: 0.5,
      longTermCareIncomeRate: 0.009448,
      employmentInsuranceEmployee: 0.009,
    });
    expect(w.status).toBe("ok");
    expect(w.nationalPension).toBe(300_000);
  });

  it("고시 기간 밖은 금액을 만들지 않는다", () => {
    for (const month of ["2025-06", "2027-07"]) {
      const w = statutoryWithholding(3_000_000, 80_000, month);
      expect(w.status).toBe("unavailable");
      expect(w.nationalPension).toBeNull();
      expect(w.healthInsurance).toBeNull();
      expect(w.withholdTotal).toBeNull();
    }
  });

  it("국민연금 구간 안이어도 요율 effectiveTo 밖이면 unavailable", () => {
    // h2 구간은 2027-06까지지만 요율 entry는 2026-12-31까지
    expect(statutoryWithholding(3_000_000, 0, "2027-01").status).toBe("unavailable");
    expect(statutoryWithholding(3_000_000, 0, "2026-12").status).toBe("ok");
    expect(statutoryWithholding(3_000_000, 0, "2026-07").status).toBe("ok");
  });

  it("요율 파일이 없는 해는 「N년 요율 미확인」", () => {
    expect(payrollRatesMissingMessage("2027-01")).toBe("2027년 요율 미확인");
    expect(payrollRatesMissingMessage("2026-12")).toBeNull();
    expect(payrollRatesMissingMessage(undefined)).toBeNull();
  });
});

describe("earnedIncomeDeduction / incomeTaxBaseFromMonthly", () => {
  it("연 5,040만(월 420만)은 4,500만 초과 구간이다", () => {
    // 1,200만 + (5,040만 − 4,500만) × 5%
    expect(earnedIncomeDeduction(50_400_000)).toBe(12_270_000);
  });

  it("과세표준은 총급여−근로소득공제−본인기본공제−국민연금 연액", () => {
    const w = statutoryWithholding(4_200_000, 250_000);
    if (w.nationalPension == null) throw new Error("고시 안");
    const b = incomeTaxBaseFromMonthly(4_200_000, w.nationalPension);
    expect(b.annualGross).toBe(50_400_000);
    expect(b.earnedIncomeDeduction).toBe(12_270_000);
    expect(b.earnedIncome).toBe(38_130_000);
    expect(b.personalExemption).toBe(1_500_000);
    expect(b.pensionDeduction).toBe(w.nationalPension * 12);
    expect(b.taxableBase).toBe(38_130_000 - 1_500_000 - w.nationalPension * 12);
    expect(b.monthlyTaxableBase).toBe(Math.floor(b.taxableBase / 12));
  });
});
