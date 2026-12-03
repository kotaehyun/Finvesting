/**
 * 일반 모드 화면 문구용 쉬운 말. ADR 0074.
 * 화면에서 업무 용어 문자열을 직접 쓰지 말고 여기 키를 쓴다.
 */
export const EASY = {
  netWorth: "가진 돈 전부",
  liquid: "통장·현금",
  invested: "투자해 둔 돈",
  debt: "빚",
  income: "들어온 돈",
  spent: "쓴 돈",
  remaining: "남은 돈",
  savingInvest: "저축·투자",
  refund: "돌려받을 돈",
  payMore: "더 낼 돈",
  withholding: "월급에서 떼인 세금",
  yearEnd: "연말정산",
  holdingsPnl: "지금 평가 손익",
  alerts: "확인할 일",
  upcoming: "곧 나갈 돈",
  details: "자세히 보기",
  add: "추가",
  moreNav: "더 보기",
  myMoney: "내 돈",
  askAi: "물어보기",
} as const;

export type EasyTermKey = keyof typeof EASY;
