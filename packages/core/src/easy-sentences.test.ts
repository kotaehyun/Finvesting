import { describe, expect, it } from "vitest";
import { homeCashflowSentenceBits } from "./easy-sentences";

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
