import { describe, expect, it } from "vitest";
import {
  EXPENSE_MAP_SEEDS,
  matchExpenseAccount,
  parseExpenseMapRole,
} from "./expense-account-map";
import { resolveExpenseAccountCode } from "./accounting-journal";
import { EXPENSE_CODES_PROMPT, STANDARD_CHART_OF_ACCOUNTS } from "./chart-of-accounts";

describe("expense-account-map", () => {
  it("인격을 파싱한다", () => {
    expect(parseExpenseMapRole("business")).toBe("business");
    expect(parseExpenseMapRole("corp")).toBeUndefined();
  });

  it("시드·유저 맵이 하드코드보다 우선한다", () => {
    const maps = [{ matchKey: "food", accountCode: "830", accountName: "소모품비", sort: 1 }];
    expect(resolveExpenseAccountCode("food", maps)).toEqual({ code: "830", name: "소모품비" });
    expect(resolveExpenseAccountCode("food")).toEqual({
      code: "811",
      name: STANDARD_CHART_OF_ACCOUNTS["811"]!.name,
    });
  });

  it("정확 일치 후 긴 키 부분 일치를 우선한다", () => {
    const maps = [
      { matchKey: "세금", accountCode: "815", accountName: "세금과공과", sort: 1 },
      { matchKey: "원천세금", accountCode: "990", accountName: "잡손실", sort: 9 },
    ];
    expect(matchExpenseAccount("원천세금 납부", maps)).toEqual({
      code: "990",
      name: "잡손실",
    });
    expect(matchExpenseAccount("세금", maps)?.code).toBe("815");
  });

  it("personal 시드는 비어 있고 사업·법인 시드에 핵심 계정이 있다", () => {
    expect(EXPENSE_MAP_SEEDS.personal).toEqual([]);
    expect(EXPENSE_MAP_SEEDS.business.some((r) => r.matchKey === "식비")).toBe(false);
    expect(EXPENSE_MAP_SEEDS.business.some((r) => r.matchKey === "카페")).toBe(false);
    expect(EXPENSE_MAP_SEEDS.business.some((r) => r.accountCode === "824")).toBe(true);
    expect(EXPENSE_MAP_SEEDS.corporation.some((r) => r.accountCode === "801")).toBe(true);
  });

  it("EXPENSE_CODES_PROMPT는 코드표 expense에서 만든다", () => {
    expect(EXPENSE_CODES_PROMPT).toContain("811 복리후생비");
    expect(EXPENSE_CODES_PROMPT).toContain("824 지급수수료");
  });
});
