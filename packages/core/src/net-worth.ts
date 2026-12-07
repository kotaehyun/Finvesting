/**
 * @file net-worth.ts
 * 순자산(Net Worth) 시계열 계산 및 자산/부채 배분 분석 순수 모듈
 * 
 * 순자산 = 총자산(유동자산 + 저축성자산 + 투자자산) - 총부채(대출 + 카드 미결제액)
 */

import { convertAccountBalances } from "./currency-convert";

export interface MonthlyAssetBreakdown {
  month: string; // "YYYY-MM"
  liquid: number; // 유동 자산 (현금·입출금)
  savings: number; // 저축성 자산 (예금·적금 계좌 잔액)
  invested: number | null; // 투자 자산 (평가액 + 예수금). 보유 종목 전부 시세가 없으면 null
  debt: number; // 부채 (대출 잔액, 카드 대금)
  missingQuote?: number; // 그달 말 종가가 없어 합계에서 뺀 종목 수
}

export interface MonthlyNetWorthPoint {
  month: string; // "YYYY-MM"
  liquid: number;
  savings: number;
  invested: number | null;
  totalAssets: number | null; // liquid + savings + invested (invested 가 null 이면 null)
  debt: number;
  netWorth: number | null; // totalAssets - debt
  momChange: number | null; // 전월 대비 증감액 (이번 달·전월 중 하나라도 null 이면 null)
  momRate: number | null; // 전월 대비 증감률 (소수점 4자리, 예: 0.0321 = +3.21%)
  missingQuote: number;
}

export interface NetWorthSummary {
  currentMonth: string;
  currentNetWorth: number;
  currentTotalAssets: number;
  currentDebt: number;
  momChange: number;
  momRate: number;
  history: MonthlyNetWorthPoint[];
  allocation: {
    liquidPct: number;
    savingsPct: number;
    investedPct: number;
  };
  debtRatio: number; // 부채비율 (debt / totalAssets)
  peakNetWorth: number;
  lowestNetWorth: number;
  avgMonthlyGrowth: number;
}

export interface EstimatedNetWorthSummary extends NetWorthSummary {
  basis: "estimated";
  note: string;
}

export const NET_WORTH_ESTIMATE_NOTE =
  "지난 달 값은 현재 계좌 잔액에서 이후 거래를 되돌린 추정치입니다. 투자자산은 그달 말 이전 마지막 종가, 환율은 최신값, 부채는 현재 잔액 기준이며 시세 없는 종목은 합계에서 뺐습니다.";

/**
 * 월별 자산/부채 브레이크다운 배열로부터 순자산 시계열 추이 계산
 */
export function calculateNetWorthHistory(
  rawPoints: MonthlyAssetBreakdown[],
): MonthlyNetWorthPoint[] {
  if (!rawPoints || rawPoints.length === 0) return [];

  // 월 오름차순 정렬
  const sorted = [...rawPoints].sort((a, b) => a.month.localeCompare(b.month));
  const points: MonthlyNetWorthPoint[] = [];

  for (let i = 0; i < sorted.length; i++) {
    const cur = sorted[i]!;
    const liquid = Math.round(cur.liquid);
    const savings = Math.round(cur.savings);
    const invested = cur.invested == null ? null : Math.round(cur.invested);
    const debt = Math.round(cur.debt);

    const totalAssets = invested == null ? null : liquid + savings + invested;
    const netWorth = totalAssets == null ? null : totalAssets - debt;

    let momChange: number | null = i === 0 ? 0 : null;
    let momRate: number | null = i === 0 ? 0 : null;

    if (i > 0) {
      const prevNet = points[i - 1]!.netWorth;
      if (netWorth != null && prevNet != null) {
        momChange = netWorth - prevNet;
        momRate = prevNet !== 0 ? Number((momChange / Math.abs(prevNet)).toFixed(4)) : 0;
      }
    }

    points.push({
      month: cur.month,
      liquid,
      savings,
      invested,
      totalAssets,
      debt,
      netWorth,
      momChange,
      momRate,
      missingQuote: cur.missingQuote ?? 0,
    });
  }

  return points;
}

type ValidPoint = MonthlyNetWorthPoint & { invested: number; totalAssets: number; netWorth: number };

function isValidPoint(p: MonthlyNetWorthPoint): p is ValidPoint {
  return p.netWorth != null && p.totalAssets != null && p.invested != null;
}

export interface NetWorthAccountInput {
  id: string;
  type: string;
  currency: string | null;
  balance: number;
}

export interface NetWorthTxnInput {
  accountId: string;
  counterAccountId: string | null;
  date: string; // YYYY-MM-DD
  amount: number; // 항상 양수
  direction: "in" | "out" | "transfer";
}

export interface NetWorthPositionInput {
  instrumentId: string;
  currency: string;
  quantity: number;
}

export interface EstimateNetWorthInput {
  months: string[]; // 오름차순 "YYYY-MM"
  currentMonth: string;
  accounts: NetWorthAccountInput[]; // 활성 계좌, 현재 잔액
  txns: NetWorthTxnInput[]; // 가장 이른 달 말일 이후 거래
  fx: Record<string, number | null | undefined>;
  /** 달별 그달 말 보유 수량 */
  positionsByMonth: Record<string, NetWorthPositionInput[]>;
  /** 달별 instrumentId → 그달 말 이전 마지막 일봉 종가 */
  closesByMonth: Record<string, Record<string, number>>;
  /** 현재 달은 홈(overview)과 같은 값을 쓴다: 보유 평가액(원화)과 시세 없는 종목 수 */
  currentHoldings: { marketValueKrw: number; missingQuote: number };
}

export function monthEndDate(month: string): string {
  const [y, m] = month.split("-").map(Number) as [number, number];
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return `${month}-${String(last).padStart(2, "0")}`;
}

const LIQUID_TYPES = ["cash", "checking"];
const SAVINGS_TYPES = ["savings", "installment"];
const DEBT_TYPES = ["card", "loan"];
const BROKER_TYPES = ["brokerage", "crypto", "pension"];

function sumTypes(byType: Record<string, number>, types: string[]): number {
  return types.reduce((s, t) => s + (byType[t] ?? 0), 0);
}

/**
 * 월별 자산 추정. 계좌 분류는 홈(overview)과 같다:
 * cash·checking·savings·installment = 유동(차트에서는 cash·checking 과 savings·installment 로 나눠 보여 준다),
 * card·loan = 부채, brokerage·crypto·pension 잔액 = 투자 예수금.
 * 지난 달 계좌 잔액은 현재 잔액에서 그달 말 이후 거래를 되돌려 추정한다. 부채는 거래로 되돌리지 않고 현재 잔액을 쓴다.
 * 현재 달은 현재 잔액·현재 보유 평가액을 그대로 써서 홈 순자산과 같다.
 */
export function estimateMonthlyBreakdowns(input: EstimateNetWorthInput): MonthlyAssetBreakdown[] {
  const out: MonthlyAssetBreakdown[] = [];
  const currentByType = convertBalances(input.accounts, input.fx);
  const currentDebt = sumTypes(currentByType, DEBT_TYPES);

  for (const month of input.months) {
    if (month >= input.currentMonth) {
      out.push({
        month,
        liquid: sumTypes(currentByType, LIQUID_TYPES),
        savings: sumTypes(currentByType, SAVINGS_TYPES),
        invested: input.currentHoldings.marketValueKrw + sumTypes(currentByType, BROKER_TYPES),
        debt: currentDebt,
        missingQuote: input.currentHoldings.missingQuote,
      });
      continue;
    }

    const end = monthEndDate(month);
    const delta = new Map<string, number>();
    for (const t of input.txns) {
      if (t.date <= end) continue;
      const add = (id: string, v: number) => delta.set(id, (delta.get(id) ?? 0) + v);
      if (t.direction === "in") add(t.accountId, t.amount);
      else add(t.accountId, -t.amount);
      if (t.direction === "transfer" && t.counterAccountId) add(t.counterAccountId, t.amount);
    }
    const estAccounts = input.accounts.map((a) => ({ ...a, balance: a.balance - (delta.get(a.id) ?? 0) }));
    const byType = convertBalances(estAccounts, input.fx);

    const positions = (input.positionsByMonth[month] ?? []).filter((p) => p.quantity > 0);
    const closes = input.closesByMonth[month] ?? {};
    let holdingsKrw = 0;
    let priced = 0;
    let missing = 0;
    for (const p of positions) {
      const close = closes[p.instrumentId];
      const fx = p.currency.toUpperCase() === "KRW" ? 1 : input.fx[p.currency.toUpperCase()];
      if (close == null || fx == null || !Number.isFinite(fx) || fx <= 0) {
        missing++;
        continue;
      }
      holdingsKrw += p.quantity * close * fx;
      priced++;
    }
    const invested = positions.length > 0 && priced === 0
      ? null
      : holdingsKrw + sumTypes(byType, BROKER_TYPES);

    out.push({
      month,
      liquid: sumTypes(byType, LIQUID_TYPES),
      savings: sumTypes(byType, SAVINGS_TYPES),
      invested,
      debt: currentDebt,
      missingQuote: missing,
    });
  }
  return out;
}

function convertBalances(accounts: NetWorthAccountInput[], fx: Record<string, number | null | undefined>) {
  return convertAccountBalances(
    accounts.map((a) => ({ type: a.type, currency: a.currency ?? "KRW", balance: a.balance })),
    fx,
  ).byTypeKrw;
}

/**
 * 순자산 요약 지표 및 배분 비율 종합 계산
 */
export function summarizeNetWorth(history: MonthlyNetWorthPoint[]): NetWorthSummary | null {
  if (!history || history.length === 0) return null;

  const valid = history.filter(isValidPoint);
  if (valid.length === 0) return null;
  const latest = valid[valid.length - 1]!;
  const currentTotalAssets = latest.totalAssets;
  const currentDebt = latest.debt;
  const currentNetWorth = latest.netWorth;

  const liquidPct = currentTotalAssets > 0 ? Number((latest.liquid / currentTotalAssets).toFixed(4)) : 0;
  const savingsPct = currentTotalAssets > 0 ? Number((latest.savings / currentTotalAssets).toFixed(4)) : 0;
  const investedPct = currentTotalAssets > 0 ? Number((latest.invested / currentTotalAssets).toFixed(4)) : 0;

  const debtRatio = currentTotalAssets > 0 ? Number((currentDebt / currentTotalAssets).toFixed(4)) : 0;

  let peakNetWorth = -Infinity;
  let lowestNetWorth = Infinity;
  for (const p of valid) {
    if (p.netWorth > peakNetWorth) peakNetWorth = p.netWorth;
    if (p.netWorth < lowestNetWorth) lowestNetWorth = p.netWorth;
  }

  const changes = history.slice(1).map((p) => p.momChange).filter((c): c is number => c != null);
  const avgMonthlyGrowth = changes.length > 0
    ? Math.round(changes.reduce((s, c) => s + c, 0) / changes.length)
    : 0;

  return {
    currentMonth: latest.month,
    currentNetWorth,
    currentTotalAssets,
    currentDebt,
    momChange: latest.momChange ?? 0,
    momRate: latest.momRate ?? 0,
    history,
    allocation: {
      liquidPct,
      savingsPct,
      investedPct,
    },
    debtRatio,
    peakNetWorth,
    lowestNetWorth,
    avgMonthlyGrowth,
  };
}

/**
 * 자산 시계열 바 높이(백분율) 계산 헬퍼
 */
export function calculateBarHeights(
  point: MonthlyNetWorthPoint,
  maxAssetScale: number,
) {
  if (maxAssetScale <= 0) {
    return { liquidH: 0, savingsH: 0, investedH: 0, debtH: 0, netWorthH: point.netWorth == null ? null : 0 };
  }
  const h = (v: number) => Math.min(100, Math.max(0, Number(((v / maxAssetScale) * 100).toFixed(1))));

  return {
    liquidH: h(point.liquid),
    savingsH: h(point.savings),
    investedH: h(point.invested ?? 0),
    debtH: h(point.debt),
    netWorthH: point.netWorth == null ? null : h(point.netWorth),
  };
}
