/**
 * 월간·연간 결산(N1)과 세전 돈의 흐름(N2).
 * ADR 0070. 흐름 보존·원천 중복 제외는 2026-12-02 리뷰 R3.
 */

import type { CashflowSummary } from "./cashflow";

/** 왼쪽 원천과 겹쳐 그림 고정비에서 빼는 원장 분류 */
export const FLOW_WITHHELD_CATEGORIES = new Set(["income_tax", "health_insurance"]);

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
  /** ok = 숫자 있음. empty = 입력 없음. */
  status: "ok" | "empty";
  line: SettleLine;
  vsPrev: SettleVsPrev | null;
  /** 소비 분류 큰 순서(원장 out만). 저축·투자·이체 제외 권장. */
  categoryRanks: CategoryTotal[];
};

export type FlowNodeId =
  | "gross"
  | "tax_insurance"
  | "net"
  | "other_income"
  | "unrecorded_pay"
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
  /** ok = 그림. empty = 그릴 것 없음. unavailable = 급여 근거 없어 숨김. */
  status: "ok" | "empty" | "unavailable";
  /** unavailable일 때 한 줄 이유 */
  reason?: string;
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

/** 분류 합에서 원천 중복 분류만 골라 합산. */
export function withheldLedgerAmount(categoryTotals: CategoryTotal[]): number {
  let sum = 0;
  for (const c of categoryTotals) {
    if (FLOW_WITHHELD_CATEGORIES.has(c.category)) sum += c.amount;
  }
  return sum;
}

/**
 * N1 월 결산 요약.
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

  const vsPrev: SettleVsPrev | null = previous
    ? {
        incomeDelta: current.income - previous.income,
        spentDelta: spent - (previous.fixedCost + previous.variableCost),
        remainingDelta: current.net - previous.net,
      }
    : null;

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
 * 오른쪽 목적지들에 from 용량을 앞에서부터 배분한 링크.
 */
function allocateLinks(
  from: FlowNodeId,
  capacity: number,
  destinations: Array<{ id: FlowNodeId; amount: number }>,
  has: (id: FlowNodeId) => boolean,
  links: FlowLink[],
): void {
  let left = capacity;
  for (const d of destinations) {
    if (left <= 0 || d.amount <= 0 || !has(d.id)) continue;
    const take = Math.min(left, d.amount);
    if (take > 0) links.push({ from, to: d.id, amount: take });
    left -= take;
  }
}

/**
 * N2 세전 → 공제 → 소비 → 저축 → 잔여 흐름.
 *
 * - other_income = max(0, 원장 수입 − 실수령)
 * - unrecorded_pay = max(0, 실수령 − 원장 수입)
 * - 그림 고정비는 원장 고정비 − withheldInLedger(income_tax·health_insurance)
 * - 보존: 고정+변동+저축+남은돈 + withheldInLedger = 실수령 + other_income − unrecorded_pay
 */
export function buildGrossFlowLinks(input: {
  pay: SettlePaySlice;
  cashflow: CashflowSummary;
  /** 원장 고정비 중 왼쪽 원천과 겹치는 합. 기본 0. */
  withheldInLedger?: number;
  /** true면 급여 근거 없음 → unavailable */
  payUnavailable?: boolean;
  unavailableReason?: string;
}): GrossFlow {
  if (input.payUnavailable) {
    return {
      status: "unavailable",
      reason: input.unavailableReason ?? "급여 근거가 없어 흐름 그림을 숨깁니다.",
      nodes: [],
      links: [],
    };
  }

  const { pay, cashflow } = input;
  const withheld = Math.max(0, input.withheldInLedger ?? 0);

  const taxInsurance =
    pay.withholdTotal != null && pay.withholdTotal > 0
      ? pay.withholdTotal
      : pay.tax + (pay.health ?? 0) + (pay.nationalPension ?? 0);

  const net = Math.max(0, pay.gross - taxInsurance);
  const otherIncome = Math.max(0, cashflow.income - net);
  const unrecordedPay = Math.max(0, net - cashflow.income);
  const fixedForFlow = Math.max(0, cashflow.fixedCost - withheld);
  const remain = Math.max(0, cashflow.net);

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
  push("other_income", "급여 외 들어온 돈", otherIncome);
  push("unrecorded_pay", "원장에 없는 급여", unrecordedPay);
  push("fixed", "고정비", fixedForFlow);
  push("variable", "변동비", cashflow.variableCost);
  push("saving", "저축·투자", cashflow.savingAndInvest);
  push("remain", "남은 돈", remain);

  const has = (id: FlowNodeId) => nodes.some((node) => node.id === id);
  const link = (from: FlowNodeId, to: FlowNodeId, amount: number) => {
    if (amount > 0 && has(from) && has(to)) links.push({ from, to, amount });
  };
  link("gross", "tax_insurance", taxInsurance);
  link("gross", "net", net);
  link("net", "unrecorded_pay", unrecordedPay);

  const destinations: Array<{ id: FlowNodeId; amount: number }> = [
    { id: "fixed", amount: fixedForFlow },
    { id: "variable", amount: cashflow.variableCost },
    { id: "saving", amount: cashflow.savingAndInvest },
    { id: "remain", amount: remain },
  ];

  // 실수령에서 원장에 없는 급여를 뺀 뒤 오른쪽에 배분, 모자라면 급여 외에서.
  const netForRight = Math.max(0, net - unrecordedPay);
  const needed = destinations.reduce((s, d) => s + d.amount, 0);
  const fromNet = Math.min(netForRight, needed);
  allocateLinks("net", fromNet, destinations, has, links);

  const coveredByNet = new Map<FlowNodeId, number>();
  for (const l of links) {
    if (l.from === "net" && l.to !== "unrecorded_pay") {
      coveredByNet.set(l.to, (coveredByNet.get(l.to) ?? 0) + l.amount);
    }
  }
  const remainderDest = destinations.map((d) => ({
    id: d.id,
    amount: Math.max(0, d.amount - (coveredByNet.get(d.id) ?? 0)),
  }));
  if (otherIncome > 0 && has("other_income")) {
    allocateLinks("other_income", otherIncome, remainderDest, has, links);
  }

  return { status: "ok", nodes, links };
}

/**
 * N1 연간: 여러 달 cashflow·분류를 한 SettleSummary로.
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

/** 테스트·검증용: 흐름 오른쪽+원천중복 = 실수령+급여외−원장없음 */
export function flowConservationAmounts(flow: GrossFlow, withheldInLedger = 0): {
  left: number;
  right: number;
} | null {
  if (flow.status !== "ok") return null;
  const amt = (id: FlowNodeId) => flow.nodes.find((n) => n.id === id)?.amount ?? 0;
  const left = amt("net") + amt("other_income") - amt("unrecorded_pay");
  const right =
    amt("fixed") + amt("variable") + amt("saving") + amt("remain") + withheldInLedger;
  return { left, right };
}
