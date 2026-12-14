import { describe, expect, it } from "vitest";
import { toDailyBars } from "./candle-bars";
import { completedFrameBars, mondayOf, toMonthly, toWeekly } from "./candles";

function bar(date: string, open: number, high: number, low: number, close: number, volume: number) {
  return { date, open, high, low, close, volume };
}

describe("toWeekly", () => {
  it("휴일이 낀 주는 첫 거래일 시가와 마지막 거래일 종가를 쓴다", () => {
    // 2026-09-07 월. 월요일이 없고 화~금만 있음.
    const daily = toDailyBars([
      bar("2026-09-08", 10, 12, 9, 11, 100),
      bar("2026-09-09", 11, 13, 10, 12, 50),
      bar("2026-09-11", 12, 12.5, 8, 9, 20),
    ]);
    const [week] = toWeekly(daily, "2026-09-14");
    expect(mondayOf("2026-09-08")).toBe("2026-09-07");
    expect(week).toMatchObject({
      date: "2026-09-11",
      open: 10,
      high: 13,
      low: 8,
      close: 9,
      volume: 170,
      inProgress: false,
      periodStart: "2026-09-07",
    });
  });

  it("하루만 거래한 주도 주봉 하나다", () => {
    const daily = toDailyBars([bar("2026-09-09", 5, 6, 4, 5.5, 7)]);
    expect(toWeekly(daily, "2026-09-14")).toEqual([
      {
        date: "2026-09-09",
        open: 5,
        high: 6,
        low: 4,
        close: 5.5,
        volume: 7,
        inProgress: false,
        periodStart: "2026-09-07",
      },
    ]);
  });

  it("해외 종목도 저장된 날짜의 월요일로 묶고, 이번 주는 진행 중", () => {
    const daily = toDailyBars([
      bar("2026-09-08", 100, 101, 99, 100.5, 1),
      bar("2026-09-11", 100.5, 103, 100, 102, 2),
      bar("2026-09-14", 102, 104, 101, 103, 3),
    ]);
    const weeks = toWeekly(daily, "2026-09-16");
    expect(weeks).toHaveLength(2);
    expect(weeks[0]).toMatchObject({ open: 100, close: 102, high: 103, low: 99, volume: 3, inProgress: false });
    expect(weeks[1]).toMatchObject({ date: "2026-09-14", open: 102, close: 103, inProgress: true });
    expect(completedFrameBars(daily, "1w", "2026-09-16")).toHaveLength(1);
  });
});

describe("toMonthly", () => {
  it("달의 첫 거래일 시가와 마지막 거래일 종가", () => {
    const daily = toDailyBars([
      bar("2026-08-28", 1, 2, 1, 2, 1),
      bar("2026-09-01", 2, 4, 2, 3, 4),
      bar("2026-09-30", 3, 5, 2.5, 4, 6),
    ]);
    const months = toMonthly(daily, "2026-10-01");
    expect(months[1]).toMatchObject({
      date: "2026-09-30",
      open: 2,
      high: 5,
      low: 2,
      close: 4,
      volume: 10,
      inProgress: false,
      periodStart: "2026-09-01",
    });
  });
});
