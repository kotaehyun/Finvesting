import { describe, expect, it } from "vitest";
import {
  EXPENSE_MAP_SEEDS,
  expenseAccountNameMismatch,
  expenseMapSourceLabel,
  matchExpenseAccount,
  parseExpenseMapRole,
  txnCategoryKo,
} from "./expense-account-map";
import { resolveExpenseAccountCode } from "./accounting-journal";
import { EXPENSE_CODES_PROMPT, STANDARD_CHART_OF_ACCOUNTS } from "./chart-of-accounts";

describe("expense-account-map", () => {
  it("인격을 파싱한다", () => {
    expect(parseExpenseMapRole("business")).toBe("business");
    expect(parseExpenseMapRole("corp")).toBeUndefined();
  });

  it("시드·유저 맵이 하드코드보다 우선한다", () => {
    const maps = [{ matchKey: "식비", accountCode: "830", accountName: "소모품비", sort: 1 }];
    expect(resolveExpenseAccountCode("food", maps)).toEqual({ code: "830", name: "소모품비" });
    expect(resolveExpenseAccountCode("food")).toEqual({
      code: "811",
      name: STANDARD_CHART_OF_ACCOUNTS["811"]!.name,
    });
  });

  it("정확 일치 후 긴 키 부분 일치를 우선한다", () => {
    const maps = [
      { matchKey: "세금", accountCode: "817", accountName: "세금과공과", sort: 1 },
      { matchKey: "원천세금", accountCode: "980", accountName: "잡손실", sort: 9 },
    ];
    expect(matchExpenseAccount("원천세금 납부", maps)).toEqual({
      code: "980",
      name: STANDARD_CHART_OF_ACCOUNTS["980"]!.name,
    });
    expect(matchExpenseAccount("세금", maps)?.code).toBe("817");
  });

  it("매핑 이름은 코드표에서 다시 읽고 없으면 저장명을 쓴다", () => {
    const chartMaps = [
      { matchKey: "접대", accountCode: "813", accountName: "접대비", sort: 1 },
    ];
    expect(matchExpenseAccount("접대", chartMaps)).toEqual({
      code: "813",
      name: STANDARD_CHART_OF_ACCOUNTS["813"]!.name,
    });
    expect(resolveExpenseAccountCode("접대", chartMaps).name).toBe(
      STANDARD_CHART_OF_ACCOUNTS["813"]!.name,
    );
    const unknownMaps = [
      { matchKey: "접대", accountCode: "X", accountName: "접대 테스트", sort: 1 },
    ];
    expect(matchExpenseAccount("접대", unknownMaps)).toEqual({
      code: "X",
      name: "접대 테스트",
    });
  });

  it("personal 시드는 비어 있고 하드코드 기본값으로 분개한다", () => {
    expect(EXPENSE_MAP_SEEDS.personal).toHaveLength(0);
    expect(resolveExpenseAccountCode("food", EXPENSE_MAP_SEEDS.personal).code).toBe("811");
  });

  it("어느 인격 시드에도 「기타」 키가 없다", () => {
    for (const rows of Object.values(EXPENSE_MAP_SEEDS)) {
      expect(rows.some((r) => r.matchKey === "기타")).toBe(false);
    }
  });

  it("인격별 시드가 한글 키·차별 계정을 담는다", () => {
    for (const rows of Object.values(EXPENSE_MAP_SEEDS)) {
      expect(rows.every((r) => !/^[a-z_]+$/.test(r.matchKey))).toBe(true);
    }
    expect(EXPENSE_MAP_SEEDS.business.some((r) => r.matchKey === "카페")).toBe(false);
    expect(EXPENSE_MAP_SEEDS.business.some((r) => r.matchKey === "식비" || r.matchKey === "외식")).toBe(false);
    expect(EXPENSE_MAP_SEEDS.business.find((r) => r.matchKey === "구독")?.accountCode).toBe("831");
    expect(EXPENSE_MAP_SEEDS.business.find((r) => r.matchKey === "클라우드")?.accountCode).toBe("831");
    expect(EXPENSE_MAP_SEEDS.corporation.some((r) => r.accountCode === "801")).toBe(true);
    expect(EXPENSE_MAP_SEEDS.corporation.find((r) => r.matchKey === "접대")?.accountCode).toBe("813");
    expect(STANDARD_CHART_OF_ACCOUNTS["813"]!.name).toBe("기업업무추진비");
    expect(STANDARD_CHART_OF_ACCOUNTS["814"]!.name).toBe("통신비");
  });

  it("영문 분류는 한글 시드 키로 연결된다", () => {
    expect(txnCategoryKo("subscription")).toBe("구독");
    expect(resolveExpenseAccountCode("subscription", EXPENSE_MAP_SEEDS.business).code).toBe("831");
  });

  it("적요가 분류보다 먼저 매칭된다", () => {
    const maps = [
      { matchKey: "여가", accountCode: "811", accountName: "복리후생비", sort: 1 },
      { matchKey: "접대", accountCode: "X", accountName: "접대 테스트", sort: 2 },
    ];
    expect(resolveExpenseAccountCode("leisure", maps, { memo: "거래처 접대" }).code).toBe("X");
  });

  it("가맹점이 분류보다 먼저 매칭된다", () => {
    const maps = [
      { matchKey: "쇼핑", accountCode: "830", accountName: "소모품비", sort: 1 },
      { matchKey: "클라우드", accountCode: "831", accountName: "지급수수료", sort: 2 },
    ];
    expect(resolveExpenseAccountCode("shopping", maps, { merchant: "AWS 클라우드" }).code).toBe("831");
  });

  it("출처·가맹점 힌트 표기", () => {
    expect(expenseMapSourceLabel("seed")).toBe("기본값");
    expect(expenseMapSourceLabel("user")).toBe("직접");
    const maps = EXPENSE_MAP_SEEDS.business;
    expect(resolveExpenseAccountCode("uncategorized", maps, { merchant: "AWS 클라우드" })).toEqual({
      code: "831",
      name: STANDARD_CHART_OF_ACCOUNTS["831"]!.name,
    });
  });

  it("EXPENSE_CODES_PROMPT는 코드표 expense에서 만든다", () => {
    expect(EXPENSE_CODES_PROMPT).toContain("811 복리후생비");
    expect(EXPENSE_CODES_PROMPT).toContain("831 지급수수료");
  });

  it("저장된 이름이 코드표와 다르면 경고 문구", () => {
    expect(expenseAccountNameMismatch("813", "통신비")).toBe(
      `이름 다름 · 저장 통신비 / 코드표 ${STANDARD_CHART_OF_ACCOUNTS["813"]!.name}`,
    );
    expect(expenseAccountNameMismatch("813", STANDARD_CHART_OF_ACCOUNTS["813"]!.name)).toBeNull();
    expect(expenseAccountNameMismatch("999", "없는코드")).toBeNull();
  });
});
