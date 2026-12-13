/**
 * 일반 홈 현금흐름 한 줄 구성. ADR 0074 · Claude A1.
 * 저축·투자가 0이면 해당 절 생략. 남은 돈이 음수면 적자 문장.
 */

export type HomeCashflowSentenceBits = {
  /** 저축·투자 절을 넣을지 */
  includeSave: boolean;
  /** surplus: 「남았습니다」 / deficit: 「적자입니다」 */
  remainMode: "surplus" | "deficit";
};

export function homeCashflowSentenceBits(save: number, remain: number): HomeCashflowSentenceBits {
  return {
    includeSave: save !== 0,
    remainMode: remain < 0 ? "deficit" : "surplus",
  };
}

/** DB·수집 실패. 화면 개발 원칙 문장을 쓰지 않는다. */
export const REALTY_LOAD_FAIL = "저장된 값을 불러오지 못했어요";

export type RealtySummaryInput = {
  regionLabel: string;
  /** 전월비. 비율(0.003 = 0.3%). 없으면 구절 생략. */
  saleMom: number | null;
  jeonseMom: number | null;
  /** 연 %. 없으면 구절 생략. */
  policyRate: number | null;
  /** 직전 결정 대비 %p. 없으면 기준금리 구절 생략. */
  policyDelta: number | null;
  unavailable?: boolean;
};

function finite(n: number | null | undefined): n is number {
  return n != null && Number.isFinite(n);
}

function momVerb(mom: number): "올랐어요" | "내렸어요" | "그대로예요" {
  const shown = Number((mom * 100).toFixed(1));
  if (shown === 0) return "그대로예요";
  return shown > 0 ? "올랐어요" : "내렸어요";
}

function momPct(mom: number): string {
  return `${Math.abs(mom * 100).toFixed(1)}%`;
}

function rateMove(delta: number): "올랐어요" | "내렸어요" | "그대로예요" {
  const shown = Number(delta.toFixed(2));
  if (shown === 0) return "그대로예요";
  return shown > 0 ? "올랐어요" : "내렸어요";
}

/**
 * 일반 /realty 요약 한 줄.
 * 지수 수준·「예금은행」은 쓰지 않는다. 값 없는 구절은 생략.
 */
export function realtySummarySentence(input: RealtySummaryInput): string {
  if (input.unavailable) return REALTY_LOAD_FAIL;
  const sale =
    finite(input.saleMom)
      ? `${input.regionLabel} 아파트값은 지난달보다 ${momPct(input.saleMom)} ${momVerb(input.saleMom)}`
      : null;
  const jeonse = finite(input.jeonseMom)
    ? `전세는 ${momPct(input.jeonseMom)} ${momVerb(input.jeonseMom)}`
    : null;
  const policy =
    finite(input.policyRate) && finite(input.policyDelta)
      ? `기준금리는 ${input.policyRate.toFixed(2)}%로 ${rateMove(input.policyDelta)}`
      : null;
  const head = [sale, jeonse].filter((s): s is string => s != null).join(", ");
  if (head && policy) return `${head}. ${policy}`;
  if (head) return head;
  if (policy) return policy;
  return "";
}

/** 값 없는 조각은 빼고 한 문장. 남은 조각이 없으면 빈 문자열. */
export function realtyGroupSentence(bits: readonly (string | null | undefined)[]): string {
  const parts = bits.filter((s): s is string => Boolean(s && s.trim()));
  if (parts.length === 0) return "";
  return `${parts.join(". ")}.`;
}
