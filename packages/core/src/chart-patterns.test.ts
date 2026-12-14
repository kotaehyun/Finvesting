import { describe, expect, it } from "vitest";
import {
  findFailedBreakout,
  judgeTrend,
  linePriceAt,
  supportResistanceBands,
  swingPoints,
  trendLine,
  volumeAboveAverage,
  type PatternBar,
} from "./chart-patterns";

function bar(date: string, high: number, low: number, close = (high + low) / 2): PatternBar {
  return { date, high, low, close };
}

describe("swingPoints", () => {
  it("좌우 1봉보다 높거나 낮은 봉만 고점·저점", () => {
    const bars = [
      bar("2026-01-01", 10, 8),
      bar("2026-01-02", 14, 9),
      bar("2026-01-03", 12, 7),
      bar("2026-01-04", 15, 10),
      bar("2026-01-05", 11, 8),
    ];
    const swings = swingPoints(bars, 1);
    expect(swings.highs.map((p) => p.date)).toEqual(["2026-01-02", "2026-01-04"]);
    expect(swings.lows.map((p) => p.date)).toEqual(["2026-01-03"]);
    expect(swings.highs[0]?.price).toBe(14);
    expect(swings.lows[0]?.price).toBe(7);
  });

  it("양쪽에 N봉이 없으면 고점이 아니다", () => {
    const bars = [bar("2026-01-01", 20, 1), bar("2026-01-02", 10, 2), bar("2026-01-03", 9, 3)];
    expect(swingPoints(bars, 1).highs).toEqual([]);
  });

  it("옆 봉과 고가가 같으면 고점이 아니다", () => {
    const bars = [bar("2026-01-01", 10, 4), bar("2026-01-02", 12, 5), bar("2026-01-03", 12, 6)];
    expect(swingPoints(bars, 1).highs).toEqual([]);
  });
});

describe("judgeTrend", () => {
  it("마지막 고점·저점이 둘 다 높아지면 오름", () => {
    const bars = [
      bar("d1", 11, 9),
      bar("d2", 14, 10),
      bar("d3", 12, 7),
      bar("d4", 13, 8),
      bar("d5", 16, 9),
      bar("d6", 14, 8),
      bar("d7", 15, 9),
      bar("d8", 18, 10),
      bar("d9", 16, 9),
      bar("d10", 17, 11),
    ];
    const judged = judgeTrend(bars, 1);
    expect(judged.highs.map((p) => p.price)).toEqual([14, 16, 18]);
    expect(judged.lows.map((p) => p.price)).toEqual([7, 8, 9]);
    expect(judged.trend).toBe("up");
  });

  it("마지막 고점·저점이 둘 다 낮아지면 내림", () => {
    const bars = [
      bar("d1", 20, 16),
      bar("d2", 22, 17),
      bar("d3", 19, 14),
      bar("d4", 21, 15),
      bar("d5", 20, 13),
      bar("d6", 18, 11),
      bar("d7", 19, 12),
      bar("d8", 17, 10),
      bar("d9", 15, 8),
      bar("d10", 16, 9),
    ];
    expect(judgeTrend(bars, 1).trend).toBe("down");
  });

  it("고점과 저점 방향이 다르면 옆걸음", () => {
    const bars = [
      bar("d1", 10, 6),
      bar("d2", 14, 7),
      bar("d3", 11, 5),
      bar("d4", 13, 6),
      bar("d5", 10, 4),
    ];
    expect(judgeTrend(bars, 1).trend).toBe("side");
  });

  it("고점이나 저점이 2개보다 적으면 옆걸음", () => {
    const bars = [bar("d1", 10, 5), bar("d2", 12, 6), bar("d3", 11, 4)];
    expect(judgeTrend(bars, 1).trend).toBe("side");
  });
});

describe("supportResistanceBands", () => {
  it("저점 두 개가 1.5% 안이면 지지 띠, 한 번만 닿은 가격은 뺀다", () => {
    const bars = [
      bar("d1", 110, 104),
      bar("d2", 108, 100.2),
      bar("d3", 112, 103),
      bar("d4", 109, 100.4),
      bar("d5", 120, 106),
      bar("d6", 111, 90),
      bar("d7", 113, 105),
    ];
    const bands = supportResistanceBands(bars, { pivot: 1, bandPct: 0.015, minTouches: 2 });
    const support = bands.filter((b) => b.kind === "support");
    expect(support).toHaveLength(1);
    expect(support[0]?.touches).toBe(2);
    expect(support[0]?.dates).toEqual(["d2", "d4"]);
    const mid = (100.2 + 100.4) / 2;
    expect(support[0]?.mid).toBeCloseTo(mid, 8);
    expect(support[0]?.low).toBeCloseTo(mid * (1 - 0.015), 8);
    expect(support[0]?.high).toBeCloseTo(mid * (1 + 0.015), 8);
  });
});

describe("trendLine", () => {
  it("오름세는 마지막 저점 두 개를 잇고 이후 닿은 횟수를 센다", () => {
    const bars = [
      bar("d1", 11, 9),
      bar("d2", 14, 10),
      bar("d3", 12, 7),
      bar("d4", 13, 8),
      bar("d5", 16, 9),
      bar("d6", 14, 8),
      bar("d7", 15, 9),
      bar("d8", 18, 10),
      bar("d9", 16, 9),
      bar("d10", 17, 9.05),
    ];
    const line = trendLine(bars, { pivot: 1, bandPct: 0.015 });
    expect(line?.kind).toBe("up");
    expect(line?.from.date).toBe("d6");
    expect(line?.to.date).toBe("d9");
    expect(linePriceAt(line!.from, line!.to, 8)).toBeCloseTo(9, 8);
    expect(line?.laterTouches).toBe(1);
  });

  it("옆걸음이면 추세선이 없다", () => {
    const bars = [
      bar("d1", 10, 6),
      bar("d2", 14, 7),
      bar("d3", 11, 5),
      bar("d4", 13, 6),
      bar("d5", 10, 4),
    ];
    expect(trendLine(bars, { pivot: 1 })).toBeNull();
  });
});

describe("findFailedBreakout", () => {
  it("저항 띠 위로 올라간 다음 봉이 다시 내려오면 그 자리를 돌려준다", () => {
    const bars = [
      bar("d1", 100, 90, 95),
      bar("d2", 110, 92, 100),
      bar("d3", 104, 93, 98),
      bar("d4", 110.2, 94, 101),
      bar("d5", 105, 95, 99),
      bar("d6", 118, 96, 116),
      bar("d7", 112, 97, 104),
    ];
    const found = findFailedBreakout(bars, { pivot: 1, bandPct: 0.015, minTouches: 2 });
    expect(found?.date).toBe("d6");
    expect(found?.band.kind).toBe("resistance");
  });
});

describe("volumeAboveAverage", () => {
  it("평균의 2배를 넘은 날만 표시한다", () => {
    const out = volumeAboveAverage(
      [
        { date: "d1", volume: 10 },
        { date: "d2", volume: 10 },
        { date: "d3", volume: 41 },
      ],
      2,
    );
    expect(out.average).toBeCloseTo(61 / 3, 8);
    expect(out.dates).toEqual(["d3"]);
  });

  it("거래량이 2개보다 적으면 평균이 없다", () => {
    expect(volumeAboveAverage([{ date: "d1", volume: 10 }])).toEqual({ average: null, dates: [] });
  });
});
