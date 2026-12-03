import { describe, expect, it } from "vitest";
import { formatEasyWon, formatExactWon } from "./format-easy";

describe("formatEasyWon", () => {
  it("null·NaN은 — (0으로 바꾸지 않음)", () => {
    expect(formatEasyWon(null)).toBe("—");
    expect(formatEasyWon(undefined)).toBe("—");
    expect(formatEasyWon(Number.NaN)).toBe("—");
  });

  it("0과 1만 미만", () => {
    expect(formatEasyWon(0)).toBe("0원");
    expect(formatEasyWon(8500)).toBe("8,500원");
    expect(formatEasyWon(-8500)).toBe("-8,500원");
  });

  it("1만 이상은 반올림, 잔여 있으면 약", () => {
    expect(formatEasyWon(1_630_000)).toBe("163만 원");
    expect(formatEasyWon(2_481_300)).toBe("약 248만 원");
    expect(formatEasyWon(1_632_870)).toBe("약 163만 원");
    expect(formatEasyWon(848_430)).toBe("약 85만 원");
    expect(formatEasyWon(123_000_000)).toBe("1억 2,300만 원");
    expect(formatEasyWon(100_000_000)).toBe("1억 원");
    expect(formatEasyWon(-2_500_000)).toBe("-250만 원");
    expect(formatEasyWon(-2_481_300)).toBe("약 -248만 원");
  });
});

describe("formatExactWon", () => {
  it("null은 —, 원 단위 콤마", () => {
    expect(formatExactWon(null)).toBe("—");
    expect(formatExactWon(1_630_000)).toBe("1,630,000원");
  });
});
