// SVG 차트 경로. 점 사이 곡선이 실제 값의 최솟값·최댓값을 넘지 않게 한다.

export type ChartPoint = { x: number; y: number };

const f = (n: number) => n.toFixed(1);

/** 점을 직선으로 잇는다. */
export function linePath(points: readonly ChartPoint[]): string {
  return points.map((p, i) => `${i === 0 ? "M" : "L"}${f(p.x)} ${f(p.y)}`).join(" ");
}

/**
 * Fritsch–Carlson 단조 3차 곡선. 각 구간은 두 끝점 사이에서만 움직인다(제어점도 구간 안).
 * x는 증가해야 한다. 점이 2개 이하면 직선.
 */
export function monotonePath(points: readonly ChartPoint[]): string {
  const n = points.length;
  if (n < 3) return linePath(points);
  const h: number[] = [];
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    const dx = points[i + 1]!.x - points[i]!.x;
    h.push(dx);
    d.push(dx === 0 ? 0 : (points[i + 1]!.y - points[i]!.y) / dx);
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0]!;
  m[n - 1] = d[n - 2]!;
  for (let i = 1; i < n - 1; i++) {
    m[i] = d[i - 1]! * d[i]! <= 0 ? 0 : (d[i - 1]! + d[i]!) / 2;
  }
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
      continue;
    }
    const a = m[i]! / d[i]!;
    const b = m[i + 1]! / d[i]!;
    if (a < 0) m[i] = 0;
    if (b < 0) m[i + 1] = 0;
    const s = a * a + b * b;
    if (s > 9) {
      const t = 3 / Math.sqrt(s);
      m[i] = t * a * d[i]!;
      m[i + 1] = t * b * d[i]!;
    }
  }
  let out = `M${f(points[0]!.x)} ${f(points[0]!.y)}`;
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[i]!;
    const p1 = points[i + 1]!;
    const k = h[i]! / 3;
    out += ` C${f(p0.x + k)} ${f(p0.y + m[i]! * k)} ${f(p1.x - k)} ${f(p1.y - m[i + 1]! * k)} ${f(p1.x)} ${f(p1.y)}`;
  }
  return out;
}

/** 경로 문자열의 모든 y(끝점·제어점). 테스트·검증용. */
export function pathYValues(d: string): number[] {
  const nums = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  return nums.filter((_, i) => i % 2 === 1);
}

/** 축 눈금 소수 자리. 범위가 좁을수록 자리를 늘려 같은 숫자가 두 번 찍히지 않게 한다. */
export function axisDigits(min: number, max: number): number {
  const span = Math.abs(max - min);
  if (span === 0) return Math.abs(max) >= 100 ? 0 : 1;
  if (span >= 50) return 0;
  if (span >= 2) return 1;
  return 2;
}

export const BADGE_H = 16;

/**
 * 끝점 값 배지 상자의 위쪽 y. 끝점 위(lastY − 22)에 두고, 위 여백(top)이 모자라면 끝점 아래로 내린다.
 * 상자 높이 16, 끝점 원(반지름 3.2)과 6px 이상 떨어진다.
 */
export function badgeY(lastY: number, top: number, bottom: number): number {
  const above = lastY - 22;
  if (above >= top) return above;
  return Math.min(lastY + 6, bottom - BADGE_H);
}
