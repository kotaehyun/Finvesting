/**
 * 월간·연간 결산(N1)과 세전 돈의 흐름(N2).
 * ADR 0070.
 *
 * --- 사용자 구현 구간 ---
 * 아래 세 함수 본문을 채우면 된다. 시그니처·타입은 바꾸지 말 것.
 * 테스트: `pnpm --filter @finvesting/core exec vitest run src/settle-report.test.ts`
 * 규칙: 원장·프로필 숫자만. 「평균 대비」 등 외부 비교 금지.
 */

import type { CashflowSummary } from "./cashflow";

export type CategoryTotal = {
  category: string;
  amount: number;
};

export type SettleLine = {
  /** 들어온 돈 (수입) */
  income: number;
  /** 나간 소비 (고정+변동) */
  spent: number;
  /** 저축·투자 */
  savingAndInvest: number;
  /** 남은 돈 = income - spent - savingAndInvest (summarizeCashflow.net과 같아야 함) */
  remaining: number;
};

export type SettleVsPrev = {
  incomeDelta: number;
  spentDelta: number;
  remainingDelta: number;
};

export type SettleSummary = {
  /**
   * todo = 아직 본문 미구현(뼈대).
   * ok = 사용자가 구현 완료.
   * empty = 입력 없음.
   */
  status: "ok" | "todo" | "empty";
  line: SettleLine;
  vsPrev: SettleVsPrev | null;
  /** 소비 분류 큰 순서(원장 out만). 저축·투자·이체 제외 권장. */
  categoryRanks: CategoryTotal[];
};

export type FlowNodeId =
  | "gross"
  | "tax_insurance"
  | "net"
  | "fixed"
  | "variable"
  | "saving"
  | "remain";

export type FlowNode = {
  id: FlowNodeId;
  label: string;
  amount: number;
};

export type FlowLink = {
  from: FlowNodeId;
  to: FlowNodeId;
  amount: number;
};

export type GrossFlow = {
  status: "ok" | "todo" | "empty";
  nodes: FlowNode[];
  links: FlowLink[];
};

export type SettlePaySlice = {
  gross: number;
  /** 근로소득세 등 세금 */
  tax: number;
  /** 건보+장기요양 등. null이면 0으로 취급해도 됨 */
  health: number | null;
  nationalPension?: number | null;
  withholdTotal?: number | null;
};

const emptyLine = (): SettleLine => ({
  income: 0,
  spent: 0,
  savingAndInvest: 0,
  remaining: 0,
});

/**
 * N1 월 결산 요약.
 *
 * 기대 동작 (구현 시):
 * 1. line = current의 income / (fixed+variable) / savingAndInvest / net
 * 2. previous가 있으면 vsPrev에 각 항목 차이(current - previous)
 * 3. categoryTotals를 amount 내림차순으로 정렬해 categoryRanks
 * 4. current.income·spent·saving 모두 0이고 ranks 비면 status "empty", 아니면 "ok"
 */
export function buildSettleSummary(input: {
  current: CashflowSummary;
  previous: CashflowSummary | null;
  categoryTotals: CategoryTotal[];
}): SettleSummary {
  const { current, previous, categoryTotals } = input;

  const spent = current.fixedCost + current.variableCost;
  const line: SettleLine = {
    income: current.income,
    spent,
    savingAndInvest: current.savingAndInvest,
    remaining: current.net, // = income - spent - savingAndInvest
  };
 
  const vsPrev: SettleVsPrev | null = previous ? {
    incomeDelta: current.income - previous.income,
    spentDelta: spent - (previous.fixedCost + previous.variableCost),
    remainingDelta: current.net - previous.net,
  } 
  : null;

  // 원본 배열을 깨지 않게 복사 후 정렬
  const categoryRanks = [...categoryTotals].sort((a, b) => b.amount - a.amount);


  const empty = 
    line.income === 0 && 
    line.spent === 0 && 
    line.savingAndInvest === 0 && 
    categoryRanks.length === 0;


  return {
    status: empty ? "empty" : "ok",
    line,
    vsPrev,
    categoryRanks,
  };
}

/**
 * N2 세전 → 공제 → 소비 → 저축 → 잔여 흐름.
 *
 * 기대 노드(금액 > 0만 넣어도 됨):
 * - gross: 세전 급여
 * - tax_insurance: 세금+4대보험(원천)
 * - net: 실수령(또는 gross - 원천)
 * - fixed / variable / saving / remain: cashflow 쪽
 *
 * 기대 링크 예:
 * gross → tax_insurance, gross → net
 * net → fixed, net → variable, net → saving, net → remain
 *
 * 급여(gross)가 0이고 cashflow도 비면 status "empty".
 */
export function buildGrossFlowLinks(input: {
  pay: SettlePaySlice;
  cashflow: CashflowSummary;
}): GrossFlow {

  const { pay, cashflow } = input;

  const taxInsurance =
    pay.withholdTotal != null && pay.withholdTotal > 0
    ? pay.withholdTotal
    : pay.tax + (pay.health ?? 0) + (pay.nationalPension ?? 0);

  const net = Math.max(0, pay.gross - taxInsurance);
  const remain = cashflow.net;

  const noPay = pay.gross <= 0;
  const noFlow = 
    cashflow.income === 0 &&
    cashflow.fixedCost === 0 &&
    cashflow.variableCost === 0 &&
    cashflow.savingAndInvest === 0;

  if (noPay && noFlow) {
    return { status: "empty", nodes: [], links: [] };
  }

  const nodes: FlowNode[] = [];
  const links: FlowLink[] = [];
  const push = (id: FlowNodeId, label: string, amount: number) => {
    if (amount > 0) nodes.push({ id, label, amount });
  };

  push("gross", "세전 급여", pay.gross);
  push("tax_insurance", "세금·4대보험", taxInsurance);
  push("net", "실수령", net);
  push("fixed", "고정비", cashflow.fixedCost);
  push("variable", "변동비", cashflow.variableCost);
  push("saving", "저축·투자", cashflow.savingAndInvest);
  push("remain", "남은 돈", Math.max(0, remain));

  const has = (id: FlowNodeId) => nodes.some((node) => node.id === id);
  const link = (from: FlowNodeId, to: FlowNodeId, amount: number) => {
    if (amount > 0 && has(from) && has(to)) links.push({ from, to, amount });
  };
  link("gross", "tax_insurance", taxInsurance);
  link("gross", "net", net);
  link("net", "fixed", cashflow.fixedCost);
  link("net", "variable", cashflow.variableCost);
  link("net", "saving", cashflow.savingAndInvest);
  link("net", "remain", Math.max(0, remain));

  return { status: "ok", nodes, links };
}

/**
 * N1 연간: 여러 달 cashflow·분류를 한 SettleSummary로.
 *
 * 기대 동작:
 * - 월별 cashflow를 합산해 line 구성
 * - categoryTotals는 같은 category끼리 합친 뒤 큰 순
 * - vsPrev는 null (연 단위 전년 비교는 이번 범위 밖)
 * - 전부 0이면 empty, 아니면 ok
 */
export function aggregateSettleYear(
  months: Array<{
    month: string;
    cashflow: CashflowSummary;
    categoryTotals: CategoryTotal[];
  }>,
): SettleSummary {
  let income = 0;
  let fixed = 0;
  let variable = 0;
  let saving = 0;
  const catMap = new Map<string, number>();

  for (const m of months) {
    income += m.cashflow.income;
    fixed += m.cashflow.fixedCost;
    variable += m.cashflow.variableCost;
    saving += m.cashflow.savingAndInvest;
    for (const c of m.categoryTotals) {
      catMap.set(c.category, (catMap.get(c.category) ?? 0) + c.amount);
    }
  }

  const spent = fixed + variable;
  const line: SettleLine = {
    income,
    spent,
    savingAndInvest: saving,
    remaining: income - spent - saving,
  };
  const categoryRanks = [...catMap.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
  const empty = income === 0 && spent === 0 && saving === 0 && categoryRanks.length === 0;

  return {
    status: empty ? "empty" : "ok",
    line,
    vsPrev: null, // 연간 전년 비교는 이번 범위 밖
    categoryRanks,
  };
}

