import { describe, expect, it } from "vitest";
import {
  averageMonthlyPace,
  debtPayoffGoal,
  emergencyGoalFromProfile,
  goalProgress,
} from "./goals";

describe("emergencyGoalFromProfile", () => {
  it("고정비×개월이 목표, 유동이 현재", () => {
    const g = emergencyGoalFromProfile({
      monthlyFixedCost: 1_000_000,
      emergencyFundMonths: 6,
      liquidAssets: 3_000_000,
      monthlyPace: 500_000,
    });
    expect(g.status).toBe("ok");
    expect(g.targetAmount).toBe(6_000_000);
    expect(g.currentAmount).toBe(3_000_000);
    expect(g.remaining).toBe(3_000_000);
    expect(g.ratio).toBeCloseTo(0.5);
    expect(g.monthsToHit).toBe(6);
  });

  it("이미 채웠으면 remaining 0·monthsToHit 0", () => {
    const g = emergencyGoalFromProfile({
      monthlyFixedCost: 1_000_000,
      emergencyFundMonths: 3,
      liquidAssets: 5_000_000,
      monthlyPace: 100_000,
    });
    expect(g.remaining).toBe(0);
    expect(g.ratio).toBe(1);
    expect(g.monthsToHit).toBe(0);
  });

  it("목표가 0(프로필 미입력)이면 empty", () => {
    const g = emergencyGoalFromProfile({
      monthlyFixedCost: 0,
      emergencyFundMonths: 0,
      liquidAssets: 3_000_000,
      monthlyPace: 100_000,
    });
    expect(g.status).toBe("empty");
    expect(g.monthsToHit).toBeNull();
    expect(g.ratio).toBeNull();
  });
});

describe("debtPayoffGoal", () => {
  it("시작 원금 있으면 상환 비율", () => {
    const g = debtPayoffGoal({
      remaining: 4_000_000,
      startAmount: 10_000_000,
      monthlyPace: 1_000_000,
    });
    expect(g.ratio).toBeCloseTo(0.6);
    expect(g.remaining).toBe(4_000_000);
    expect(g.monthsToHit).toBe(4);
  });

  it("시작 원금 없으면 ratio null, ETA만", () => {
    const g = debtPayoffGoal({
      remaining: 2_000_000,
      startAmount: null,
      monthlyPace: 500_000,
    });
    expect(g.ratio).toBeNull();
    expect(g.monthsToHit).toBe(4);
  });

  it("잔액 0이면 empty에 가깝게 완료", () => {
    const g = debtPayoffGoal({ remaining: 0, startAmount: 5_000_000, monthlyPace: 0 });
    expect(g.remaining).toBe(0);
    expect(g.monthsToHit).toBe(0);
    expect(g.ratio).toBe(1);
  });
});

describe("goalProgress pace", () => {
  it("pace 0이면 monthsToHit null", () => {
    const g = goalProgress({
      kind: "emergency",
      targetAmount: 1_000_000,
      currentAmount: 0,
      monthlyPace: 0,
    });
    expect(g.monthsToHit).toBeNull();
  });
});

describe("averageMonthlyPace", () => {
  it("평균", () => {
    expect(averageMonthlyPace([300_000, 500_000, 400_000])).toBe(400_000);
    expect(averageMonthlyPace([])).toBe(0);
  });
});
