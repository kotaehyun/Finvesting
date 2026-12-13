/**
 * 일반 모드 화면 문구용 쉬운 말. ADR 0074.
 * 화면에서 업무 용어 문자열을 직접 쓰지 말고 여기 키를 쓴다.
 *
 * spent = 소비 분류만 (홈·결산). 매수·적금 납입은 넣지 않는다.
 * remaining = 수입 − 소비 − 저축·투자 (홈·결산 전용).
 * moneyIn / moneyOut / diff = 거래 흐름 단식 장부(ADR 0076). direction in/out 합.
 */
export const EASY = {
  netWorth: "가진 돈 전부",
  liquid: "통장·현금",
  invested: "투자해 둔 돈",
  debt: "빚",
  income: "들어온 돈",
  /** 홈·결산: 소비만 */
  spent: "쓴 돈",
  /** 홈·결산: 수입 − 소비 − 저축·투자 */
  remaining: "남은 돈",
  /** 거래 흐름 단식: direction === "in" 합 */
  moneyIn: "들어온 돈",
  /** 거래 흐름 단식: direction === "out" 합 (매수·납입 포함) */
  moneyOut: "나간 돈",
  /** 거래 흐름 단식: moneyIn − moneyOut */
  diff: "차이",
  /** 회계전표 일반: 차변(비용·자산 증가 등) */
  debitEasy: "쓰인 곳",
  /** 회계전표 일반: 대변(현금·부채 등) */
  creditEasy: "나온 곳",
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
  nplRate: "제때 못 갚는 비율",
  vacancyRate: "사람이 살지 않는 집",
  salePrice: "집값",
  myMoney: "내 돈",
  askAi: "물어보기",
} as const;

export type EasyTermKey = keyof typeof EASY;
