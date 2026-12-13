import { describe, expect, it } from "vitest";
import {
  REALTY_LOAD_FAIL,
  homeCashflowSentenceBits,
  realtyGroupSentence,
  realtySummarySentence,
} from "./easy-sentences";

describe("homeCashflowSentenceBits", () => {
  it("저축 0이면 includeSave false", () => {
    expect(homeCashflowSentenceBits(0, 100_000)).toEqual({
      includeSave: false,
      remainMode: "surplus",
    });
  });

  it("남은 돈 음수면 deficit", () => {
    expect(homeCashflowSentenceBits(50_000, -120_000)).toEqual({
      includeSave: true,
      remainMode: "deficit",
    });
  });
});

describe("realtySummarySentence", () => {
  it("매매·전세·기준금리를 템플릿대로 잇는다", () => {
    expect(
      realtySummarySentence({
        regionLabel: "서울",
        saleMom: 0.003,
        jeonseMom: -0.001,
        policyRate: 3,
        policyDelta: 0.25,
      }),
    ).toBe("서울 아파트값은 지난달보다 0.3% 올랐어요, 전세는 0.1% 내렸어요. 기준금리는 3.00%로 올랐어요");
  });

  it("전월비 0이면 그대로예요", () => {
    expect(
      realtySummarySentence({
        regionLabel: "서울",
        saleMom: 0,
        jeonseMom: 0.0004,
        policyRate: 3,
        policyDelta: 0,
      }),
    ).toBe("서울 아파트값은 지난달보다 0.0% 그대로예요, 전세는 0.0% 그대로예요. 기준금리는 3.00%로 그대로예요");
  });

  it("값 없는 구절은 생략하고 지수·예금은행 문구를 넣지 않는다", () => {
    const line = realtySummarySentence({
      regionLabel: "서울",
      saleMom: 0.012,
      jeonseMom: null,
      policyRate: null,
      policyDelta: null,
    });
    expect(line).toBe("서울 아파트값은 지난달보다 1.2% 올랐어요");
    expect(line).not.toContain("지수");
    expect(line).not.toContain("예금은행");
  });

  it("DB 불가면 쉬운 실패 문장", () => {
    expect(
      realtySummarySentence({
        regionLabel: "서울",
        saleMom: 0.01,
        jeonseMom: 0.01,
        policyRate: 3,
        policyDelta: 0,
        unavailable: true,
      }),
    ).toBe(REALTY_LOAD_FAIL);
  });

  it("전부 없으면 빈 문자열", () => {
    expect(
      realtySummarySentence({
        regionLabel: "서울",
        saleMom: null,
        jeonseMom: null,
        policyRate: 3,
        policyDelta: null,
      }),
    ).toBe("");
  });
});

describe("realtyGroupSentence", () => {
  it("없는 조각을 빼고 마침표를 붙인다", () => {
    expect(realtyGroupSentence(["가계가 제때 못 갚는 비율은 1.05%예요", null, "  "])).toBe(
      "가계가 제때 못 갚는 비율은 1.05%예요.",
    );
    expect(realtyGroupSentence([null, ""])).toBe("");
  });
});
