/**
 * 목표 진행률 (N5). 모으기·갚기.
 * ADR 0080. 수익률·복리 가정 없음. 원장 월 속도만으로 ETA.
 */

export type GoalKind = "emergency" | "debt_payoff";

export type GoalProgress = {
  status: "ok" | "empty";
  kind: GoalKind;
  /** 모으기: 목표액 / 갚기: 시작 원금(없으면 null) */
  targetAmount: number | null;
  /** 모으기: 현재 유동 / 갚기: 남은 잔액 */
  currentAmount: number;
  /** 0~1. 갚기에서 시작 원금 없으면 null */
  ratio: number | null;
  remaining: number;
  /** 월 속도(원). 0이면 ETA null */
  monthlyPace: number;
  /** 남은 금액 / 월 속도. 수익 가정 없음. pace≤0이면 null */
  monthsToHit: number | null;
};

function clamp01(n: number) {
  if (!Number.isFinite(n)) return 0;
  return Math.min(1, Math.max(0, n));
}

function monthsToHit(remaining: number, monthlyPace: number): number | null {
  if (!(remaining > 0)) return 0;
  if (!(monthlyPace > 0)) return null;
  return Math.ceil(remaining / monthlyPace);
}

/**
 * 공통 진행률.
 * - emergency: current/target, remaining = max(0, target−current)
 * - debt_payoff: target=시작원금(없으면 null), current=남은잔액,
 *   ratio = target>0 ? 1−current/target : null,
 *   remaining = current
 */
export function goalProgress(input: {
  kind: GoalKind;
  targetAmount: number | null;
  currentAmount: number;
  monthlyPace: number;
}): GoalProgress {
  const current = Math.max(0, Number(input.currentAmount) || 0);
  const pace = Math.max(0, Number(input.monthlyPace) || 0);
  const target =
    input.targetAmount == null || !Number.isFinite(input.targetAmount)
      ? null
      : Math.max(0, Number(input.targetAmount));

  if (input.kind === "emergency") {
    const t = target ?? 0;
    // 프로필 미입력(목표 0)은 달성으로 보지 않는다 (G3).
    if (t <= 0) {
      return {
        status: "empty",
        kind: "emergency",
        targetAmount: t,
        currentAmount: current,
        ratio: null,
        remaining: 0,
        monthlyPace: pace,
        monthsToHit: null,
      };
    }
    const remaining = Math.max(0, t - current);
    return {
      status: "ok",
      kind: "emergency",
      targetAmount: t,
      currentAmount: current,
      ratio: clamp01(current / t),
      remaining,
      monthlyPace: pace,
      monthsToHit: monthsToHit(remaining, pace),
    };
  }

  // debt_payoff
  if (current <= 0 && (target == null || target <= 0)) {
    return {
      status: "empty",
      kind: "debt_payoff",
      targetAmount: target,
      currentAmount: 0,
      ratio: null,
      remaining: 0,
      monthlyPace: pace,
      monthsToHit: 0,
    };
  }
  const remaining = current;
  const ratio =
    target != null && target > 0 ? clamp01(1 - remaining / target) : null;
  return {
    status: current > 0 || (target != null && target > 0) ? "ok" : "empty",
    kind: "debt_payoff",
    targetAmount: target,
    currentAmount: current,
    ratio,
    remaining,
    monthlyPace: pace,
    monthsToHit: monthsToHit(remaining, pace),
  };
}

/** 프로필 비상금: 목표 = 고정비 × 개월, 현재 = 유동자산. */
export function emergencyGoalFromProfile(input: {
  monthlyFixedCost: number;
  emergencyFundMonths: number;
  liquidAssets: number;
  monthlyPace: number;
}): GoalProgress {
  const months = Math.max(0, Number(input.emergencyFundMonths) || 0);
  const fixed = Math.max(0, Number(input.monthlyFixedCost) || 0);
  return goalProgress({
    kind: "emergency",
    targetAmount: fixed * months,
    currentAmount: Number(input.liquidAssets) || 0,
    monthlyPace: Number(input.monthlyPace) || 0,
  });
}

/** 대출 갚기 한 건. startAmount 없으면 잔액·ETA만. */
export function debtPayoffGoal(input: {
  remaining: number;
  startAmount?: number | null;
  monthlyPace: number;
}): GoalProgress {
  return goalProgress({
    kind: "debt_payoff",
    targetAmount: input.startAmount ?? null,
    currentAmount: Number(input.remaining) || 0,
    monthlyPace: Number(input.monthlyPace) || 0,
  });
}

/** 여러 달 저축·투자(또는 상환) 합의 평균. 빈 배열이면 0. */
export function averageMonthlyPace(monthAmounts: number[]): number {
  if (!monthAmounts.length) return 0;
  const sum = monthAmounts.reduce((s, n) => s + Math.max(0, Number(n) || 0), 0);
  return sum / monthAmounts.length;
}
