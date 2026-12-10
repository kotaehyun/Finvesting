import { describe, expect, it } from "vitest";
import { BADGE_H, axisDigits, badgeY, linePath, monotonePath, pathYValues } from "./chart-path";

const pts = (ys: number[]) => ys.map((y, i) => ({ x: i * 10, y }));

describe("chart-path", () => {
  it("튀는 구간 하나가 있어도 곡선 y가 데이터 범위를 넘지 않는다", () => {
    const ys = [50, 50, 10, 50, 50];
    const d = monotonePath(pts(ys));
    const all = pathYValues(d);
    expect(Math.min(...all)).toBeGreaterThanOrEqual(Math.min(...ys));
    expect(Math.max(...all)).toBeLessThanOrEqual(Math.max(...ys));
  });

  it("각 구간 제어점이 그 구간 두 끝점 사이에 있다", () => {
    const ys = [40, 38, 5, 30, 31, 60, 59];
    const d = monotonePath(pts(ys));
    const segs = d.split(" C").slice(1);
    segs.forEach((seg, i) => {
      const [, c1y, , c2y] = seg.split(" ").map(Number);
      const lo = Math.min(ys[i]!, ys[i + 1]!);
      const hi = Math.max(ys[i]!, ys[i + 1]!);
      for (const y of [c1y!, c2y!]) {
        expect(y).toBeGreaterThanOrEqual(lo);
        expect(y).toBeLessThanOrEqual(hi);
      }
    });
  });

  it("단조 입력은 곡선 위 모든 점이 단조다", () => {
    const d = monotonePath(pts([60, 55, 30, 29, 5]));
    const all = pathYValues(d);
    const samples: number[] = [];
    for (let s = 0; s * 3 + 3 < all.length; s++) {
      const [p0, c1, c2, p1] = all.slice(s * 3, s * 3 + 4) as [number, number, number, number];
      for (let k = 0; k <= 20; k++) {
        const t = k / 20;
        const u = 1 - t;
        samples.push(u * u * u * p0 + 3 * u * u * t * c1 + 3 * u * t * t * c2 + t * t * t * p1);
      }
    }
    for (let i = 1; i < samples.length; i++) expect(samples[i]!).toBeLessThanOrEqual(samples[i - 1]! + 1e-9);
  });

  it("점이 2개면 직선 하나", () => {
    const d = monotonePath(pts([10, 20]));
    expect(d).toBe(linePath(pts([10, 20])));
    expect(d.match(/L/g)).toHaveLength(1);
  });

  it("axisDigits: 좁은 범위의 눈금 min·mid·max가 서로 다르게 찍힌다", () => {
    const cases: Array<[number, number]> = [[100, 100.6], [98.9, 106], [83.2, 104], [0.1, 0.4], [1200, 5400]];
    for (const [lo, hi] of cases) {
      const d = axisDigits(lo, hi);
      const labels = [lo, (lo + hi) / 2, hi].map((v) => v.toFixed(d));
      expect(new Set(labels).size).toBe(3);
    }
    expect(axisDigits(1200, 5400)).toBe(0);
  });

  it("badgeY: 위 여백이 있으면 끝점 위, 없으면 아래. 끝점 원과 겹치지 않는다", () => {
    expect(badgeY(80, 10, 120)).toBe(58);
    const low = badgeY(20, 10, 120);
    expect(low).toBe(26);
    for (const lastY of [12, 20, 40, 80, 110]) {
      const y = badgeY(lastY, 10, 130);
      const overlaps = y < lastY + 3.2 && y + BADGE_H > lastY - 3.2;
      expect(overlaps).toBe(false);
    }
  });
});
