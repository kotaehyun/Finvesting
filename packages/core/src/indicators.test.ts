import { describe, expect, it } from "vitest";
import { bollinger, macd, rsi, sma, volumeSeries } from "./indicators";

describe("sma", () => {
  it("기간 3 손계산", () => {
    // 1,2,3 → 2. 2,3,4 → 3. 3,4,5 → 4
    expect(sma([1, 2, 3, 4, 5], 3)).toEqual([null, null, 2, 3, 4]);
  });
});

describe("bollinger", () => {
  it("기간 3, 배수 2 손계산", () => {
    // 창 1,2,3. 평균 2. 편차 -1,0,1. 제곱합 2. σ = sqrt(2/3)
    const sd = Math.sqrt(2 / 3);
    const [p] = bollinger([1, 2, 3], 3, 2).slice(-1);
    expect(p?.mid).toBe(2);
    expect(p?.upper).toBeCloseTo(2 + 2 * sd, 10);
    expect(p?.lower).toBeCloseTo(2 - 2 * sd, 10);
  });
});

describe("rsi", () => {
  it("기간 2 손계산", () => {
    // 종가 10, 12, 11, 13
    // 첫 두 변화 +2, -1. 평균상승 1, 평균하락 0.5. RS 2. RSI = 100 - 100/3 = 66.666...
    // 다음 변화 +2. 평균상승 (1*1 + 2)/2 = 1.5. 평균하락 (0.5*1 + 0)/2 = 0.25. RS 6. RSI = 100 - 100/7
    const out = rsi([10, 12, 11, 13], 2);
    expect(out[0]).toBeNull();
    expect(out[1]).toBeNull();
    expect(out[2]).toBeCloseTo(100 - 100 / 3, 10);
    expect(out[3]).toBeCloseTo(100 - 100 / 7, 10);
  });
});

describe("macd", () => {
  it("fast 2, slow 3, signal 2 손계산", () => {
    // 종가 1,2,3,4,5
    // EMA2: i1 = (1+2)/2 = 1.5, i2 = 1.5 + 2/3*(3-1.5) = 2.5, i3 = 2.5 + 2/3*(4-2.5) = 3.5, i4 = 4.5
    // EMA3: i2 = (1+2+3)/3 = 2, i3 = 2 + 0.5*(4-2) = 3, i4 = 3 + 0.5*(5-3) = 4
    // MACD: i2 0.5, i3 0.5, i4 0.5
    // 시그널 EMA2: 첫 값 i3 = (0.5+0.5)/2 = 0.5, i4 = 0.5
    const out = macd([1, 2, 3, 4, 5], 2, 3, 2);
    expect(out[1]?.macd).toBeNull();
    expect(out[2]?.macd).toBeCloseTo(0.5, 10);
    expect(out[3]?.macd).toBeCloseTo(0.5, 10);
    expect(out[3]?.signal).toBeCloseTo(0.5, 10);
    expect(out[4]?.hist).toBeCloseTo(0, 10);
  });
});

describe("volumeSeries", () => {
  it("없는 거래량은 null", () => {
    expect(volumeSeries([10, null, 3])).toEqual([10, null, 3]);
  });
});
