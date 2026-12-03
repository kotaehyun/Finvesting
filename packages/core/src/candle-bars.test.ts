import { describe, expect, it } from "vitest";
import { barsForFrame, isoWeekKey, toDailyBars, toWeeklyBars } from "./candle-bars";

describe("toDailyBars", () => {
  it("종가만 있으면 ohlcMissing=true(종가 점용)", () => {
    expect(
      toDailyBars([{ date: "2026-09-11", open: null, high: null, low: null, close: "100" }]),
    ).toEqual([
      {
        date: "2026-09-11",
        open: 100,
        high: 100,
        low: 100,
        close: 100,
        volume: null,
        ohlcMissing: true,
      },
    ]);
  });

  it("고·저가 범위를 시·종가와 맞춰 보정한다", () => {
    const [b] = toDailyBars([
      { date: "2026-09-11", open: 10, high: 9, low: 12, close: 11, volume: "5" },
    ]);
    expect(b).toEqual({ date: "2026-09-11", open: 10, high: 11, low: 10, close: 11, volume: 5 });
  });

  it("날짜 오름차순으로 정렬한다", () => {
    const bars = toDailyBars([
      { date: "2026-09-12", open: 1, high: 1, low: 1, close: 1 },
      { date: "2026-09-11", open: 1, high: 1, low: 1, close: 1 },
    ]);
    expect(bars.map((b) => b.date)).toEqual(["2026-09-11", "2026-09-12"]);
  });
});

describe("isoWeekKey / toWeeklyBars", () => {
  it("같은 ISO 주의 일봉을 한 주봉으로 합친다", () => {
    // 2026-09-07(월)~11(금) → 같은 주
    const daily = toDailyBars([
      { date: "2026-09-07", open: 267000, high: 270000, low: 264000, close: 270000, volume: 10 },
      { date: "2026-09-08", open: 272000, high: 279000, low: 269000, close: 269500, volume: 20 },
      { date: "2026-09-11", open: 258000, high: 261500, low: 256500, close: 259500, volume: 13 },
    ]);
    expect(isoWeekKey("2026-09-07")).toBe(isoWeekKey("2026-09-11"));
    expect(toWeeklyBars(daily)).toEqual([
      {
        date: "2026-09-11",
        open: 267000,
        high: 279000,
        low: 256500,
        close: 259500,
        volume: 43,
      },
    ]);
  });

  it("barsForFrame 1d는 일봉, 1w는 주봉", () => {
    const daily = toDailyBars([
      { date: "2026-09-07", open: 1, high: 2, low: 1, close: 2 },
      { date: "2026-09-08", open: 2, high: 3, low: 2, close: 2.5 },
    ]);
    expect(barsForFrame(daily, "1d")).toHaveLength(2);
    expect(barsForFrame(daily, "1w")).toHaveLength(1);
  });
});
