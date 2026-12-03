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
