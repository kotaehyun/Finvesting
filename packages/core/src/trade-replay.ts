/**
 * 주식 차트 복기 훈련(ADR 0087).
 * 실제 보유·체결과 분리한다. 저장된 일봉만 쓰고, 없는 가격을 만들지 않는다.
 * 시작 전에 lookback 봉만 보여 주고, 행동마다 stepBars 봉을 연다.
 * 체결 가격은 설정: 다음 봉 시가(없으면 그 봉 종가) 또는 이번 봉 종가.
 * 수수료·세금은 data/trading/costs.json 값이 있고 설정이 켜져 있을 때만. 없으면 「세금 미반영」.
 */
import costsFile from "../data/trading/costs.json";
import { flowsCopyHasBannedPhrase } from "./themes";
import { signedPct } from "./signed-amount";
import {
  PRACTICE_SETTINGS_DEFAULT,
  compareIndexSymbol,
  practiceMinBars,
  type PracticeSettings,
} from "./practice-settings";

export const REPLAY_TAX_OMITTED = "세금 미반영";
export const REPLAY_SHORT_LABEL = "시세 부족";

export type ReplayAction = "buy" | "sell" | "hold";

export type ReplayBar = {
  date: string;
  open: number | null;
  high: number | null;
  low: number | null;
  close: number;
  volume: number | null;
};

export type ReplayCostRates = {
  commissionRate: number | null;
  sellTaxRate: number | null;
  applied: boolean;
  note: string;
};

export type ReplayFill = {
  step: number;
  action: ReplayAction;
  date: string;
  fillPrice: number | null;
  traded: boolean;
  cashAfter: number;
  sharesAfter: number;
  equityAfter: number;
};

export type ReplayState = {
  startIndex: number;
  step: number;
  cash: number;
  shares: number;
  avgCost: number;
  peakEquity: number;
  maxDrawdown: number;
  tradeCount: number;
  closedTrades: number;
  wins: number;
  fills: ReplayFill[];
  finished: boolean;
};

export type ReplayResult = {
  myReturn: number;
  holdReturn: number | null;
  indexReturn: number | null;
  indexSymbol: string | null;
  tradeCount: number;
  winRate: number | null;
  maxDrawdown: number;
  taxNote: string;
  sentence: string;
};

type CostEntry = { id?: string; value?: number | null };

function entryValue(id: string): number | null {
  const entries = Array.isArray(costsFile.entries) ? (costsFile.entries as CostEntry[]) : [];
  const row = entries.find((e) => e.id === id);
  const v = row?.value;
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

export function replayCostRates(enabled = true): ReplayCostRates {
  const commissionRate = entryValue("commissionRate");
  const sellTaxRate = entryValue("sellTaxRate");
  const applied = enabled && commissionRate != null && sellTaxRate != null;
  return {
    commissionRate,
    sellTaxRate,
    applied,
    note: applied ? "" : REPLAY_TAX_OMITTED,
  };
}

export function replayFillPrice(bar: ReplayBar, rule: PracticeSettings["fillRule"], prevClose: number | null): number | null {
  if (rule === "thisClose") {
    if (prevClose != null && Number.isFinite(prevClose) && prevClose > 0) return prevClose;
    return null;
  }
  if (bar.open != null && Number.isFinite(bar.open) && bar.open > 0) return bar.open;
  if (Number.isFinite(bar.close) && bar.close > 0) return bar.close;
  return null;
}

export function replayStartIndexes(barCount: number, settings: PracticeSettings = PRACTICE_SETTINGS_DEFAULT): number[] {
  const out: number[] = [];
  const need = practiceMinBars(settings);
  if (barCount < need) return out;
  const play = settings.endMode === "bars" ? settings.endBars : 1;
  const last = barCount - play;
  for (let i = settings.lookback; i <= last; i++) out.push(i);
  return out;
}

export function replaySymbolReady(barCount: number, settings: PracticeSettings = PRACTICE_SETTINGS_DEFAULT): boolean {
  return barCount >= practiceMinBars(settings);
}

export function replayStartIndexForDate(
  bars: readonly ReplayBar[],
  startDate: string,
  settings: PracticeSettings = PRACTICE_SETTINGS_DEFAULT,
): number | null {
  const i = bars.findIndex((b) => b.date === startDate);
  if (i < 0) return null;
  return replayStartIndexes(bars.length, settings).includes(i) ? i : null;
}

export function pickReplayStartIndex(
  barCount: number,
  roll: number,
  settings: PracticeSettings = PRACTICE_SETTINGS_DEFAULT,
): number | null {
  const indexes = replayStartIndexes(barCount, settings);
  if (indexes.length === 0) return null;
  const r = Number.isFinite(roll) ? Math.min(Math.max(roll, 0), 0.999999) : 0;
  return indexes[Math.floor(r * indexes.length)] ?? null;
}

export function startReplay(startIndex: number, settings: PracticeSettings = PRACTICE_SETTINGS_DEFAULT): ReplayState {
  return {
    startIndex,
    step: 0,
    cash: settings.startCash,
    shares: 0,
    avgCost: 0,
    peakEquity: settings.startCash,
    maxDrawdown: 0,
    tradeCount: 0,
    closedTrades: 0,
    wins: 0,
    fills: [],
    finished: false,
  };
}

function equityOf(cash: number, shares: number, close: number): number {
  return cash + shares * close;
}

function mark(state: ReplayState, close: number): Pick<ReplayState, "peakEquity" | "maxDrawdown"> {
  const equity = equityOf(state.cash, state.shares, close);
  const peak = Math.max(state.peakEquity, equity);
  const dd = peak > 0 ? equity / peak - 1 : 0;
  return { peakEquity: peak, maxDrawdown: Math.min(state.maxDrawdown, dd) };
}

function buyCost(notional: number, rates: ReplayCostRates): number {
  if (!rates.applied || rates.commissionRate == null) return notional;
  return notional * (1 + rates.commissionRate);
}

function sellProceeds(notional: number, rates: ReplayCostRates): number {
  if (!rates.applied || rates.commissionRate == null || rates.sellTaxRate == null) return notional;
  return notional * (1 - rates.commissionRate - rates.sellTaxRate);
}

/** 이번 세션이 끝나는 step. 봉 수 조건과 남은 저장 봉 중 짧은 쪽. */
export function replayEndStep(settings: PracticeSettings, barCount: number, startIndex: number): number {
  const remain = Math.max(0, barCount - startIndex);
  if (settings.endMode === "last") return remain;
  return Math.min(settings.endBars, remain);
}

/**
 * 한 행동 뒤 stepBars 봉을 연다.
 * 산다: 현금의 비중 또는 직접 수량. 현금이 모자라면 살 수 있는 만큼.
 * 판다: 들고 있으면 전부 판다.
 * 기다린다: 포지션을 바꾸지 않는다.
 */
export function stepReplay(
  state: ReplayState,
  bars: readonly ReplayBar[],
  action: ReplayAction,
  settings: PracticeSettings = PRACTICE_SETTINGS_DEFAULT,
  rates: ReplayCostRates = replayCostRates(settings.costsEnabled),
): ReplayState {
  if (state.finished) return state;
  const limit = replayEndStep(settings, bars.length, state.startIndex);
  if (state.step >= limit) return { ...state, finished: true };
  const first = bars[state.startIndex + state.step];
  if (!first) return { ...state, finished: true };
  const prev = bars[state.startIndex + state.step - 1];
  const fill = replayFillPrice(first, settings.fillRule, prev?.close ?? null);
  let cash = state.cash;
  let shares = state.shares;
  let avgCost = state.avgCost;
  let traded = false;
  let closedTrades = state.closedTrades;
  let wins = state.wins;
  if (action === "buy" && cash > 0 && fill != null) {
    const budget = settings.buyPct === "custom" ? cash : cash * settings.buyPct;
    const unit = buyCost(fill, rates);
    let qty = settings.buyPct === "custom" && settings.buyQty != null ? settings.buyQty : unit > 0 ? budget / unit : 0;
    const maxQty = unit > 0 ? cash / unit : 0;
    if (qty > maxQty) qty = maxQty;
    if (qty > 0) {
      const spent = buyCost(qty * fill, rates);
      avgCost = shares + qty > 0 ? (avgCost * shares + fill * qty) / (shares + qty) : fill;
      shares += qty;
      cash -= spent;
      traded = true;
    }
  } else if (action === "sell" && shares > 0 && fill != null) {
    cash += sellProceeds(shares * fill, rates);
    closedTrades += 1;
    if (fill > avgCost) wins += 1;
    shares = 0;
    avgCost = 0;
    traded = true;
  }
  let next: ReplayState = {
    ...state,
    cash,
    shares,
    avgCost,
    tradeCount: state.tradeCount + (traded ? 1 : 0),
    closedTrades,
    wins,
  };
  const jump = Math.min(settings.stepBars, limit - state.step);
  let lastBar = first;
  for (let i = 0; i < jump; i++) {
    const bar = bars[state.startIndex + state.step + i];
    if (!bar) break;
    lastBar = bar;
    next = { ...next, ...mark(next, bar.close) };
  }
  const step = state.step + jump;
  const finished = step >= limit;
  const fillRow: ReplayFill = {
    step,
    action,
    date: lastBar.date,
    fillPrice: fill,
    traded,
    cashAfter: cash,
    sharesAfter: shares,
    equityAfter: equityOf(cash, shares, lastBar.close),
  };
  return {
    ...next,
    step,
    fills: [...state.fills, fillRow],
    finished,
  };
}

export function visibleReplayBars(
  bars: readonly ReplayBar[],
  state: ReplayState,
  settings: PracticeSettings = PRACTICE_SETTINGS_DEFAULT,
): ReplayBar[] {
  const from = Math.max(0, state.startIndex - settings.lookback);
  const to = state.startIndex + state.step;
  return bars.slice(from, to);
}

function holdReturnOf(
  bars: readonly ReplayBar[],
  startIndex: number,
  settings: PracticeSettings,
  rates: ReplayCostRates,
): number | null {
  const first = bars[startIndex];
  const lastIdx = startIndex + replayEndStep(settings, bars.length, startIndex) - 1;
  const last = bars[lastIdx];
  if (!first || !last) return null;
  const prev = bars[startIndex - 1];
  const fill = replayFillPrice(first, settings.fillRule, prev?.close ?? null);
  if (fill == null || !(last.close > 0) || !(settings.startCash > 0)) return null;
  const unit = buyCost(fill, rates);
  if (!(unit > 0)) return null;
  const qty = settings.startCash / unit;
  return (qty * last.close) / settings.startCash - 1;
}

/** 같은 시작일·끝일 종가 비율. 지수 봉이 없으면 null. */
export function replayIndexReturn(indexBars: readonly ReplayBar[], fromDate: string, toDate: string): number | null {
  const start = indexBars.find((b) => b.date >= fromDate);
  const end = [...indexBars].reverse().find((b) => b.date <= toDate);
  if (!start || !end || !(start.close > 0) || !(end.close > 0)) return null;
  if (end.date < start.date) return null;
  return end.close / start.close - 1;
}

export function replayResultSentence(result: Omit<ReplayResult, "sentence">): string {
  const hold = result.holdReturn == null ? "데이터 없음" : signedPct(result.holdReturn);
  const index =
    result.indexSymbol == null
      ? ""
      : ` 비교 지수는 ${result.indexReturn == null ? "데이터 없음" : signedPct(result.indexReturn)}입니다.`;
  const win = result.winRate == null ? "데이터 없음" : `${(result.winRate * 100).toFixed(1)}%`;
  const tax = result.taxNote ? ` ${result.taxNote}.` : "";
  return `이번 훈련 수익률은 ${signedPct(result.myReturn)}입니다. 같은 기간 들고 있었으면 ${hold}입니다.${index} 거래 ${result.tradeCount}번, 승률 ${win}, 최대 손실 ${signedPct(result.maxDrawdown)}입니다.${tax}`;
}

export function finishReplay(
  state: ReplayState,
  bars: readonly ReplayBar[],
  settings: PracticeSettings = PRACTICE_SETTINGS_DEFAULT,
  rates: ReplayCostRates = replayCostRates(settings.costsEnabled),
  indexBars: readonly ReplayBar[] = [],
): ReplayResult | null {
  if (!state.finished || state.fills.length === 0) return null;
  const last = state.fills[state.fills.length - 1]!;
  const firstDate = bars[state.startIndex]?.date;
  const indexSymbol = compareIndexSymbol(settings.compare);
  const base = {
    myReturn: last.equityAfter / settings.startCash - 1,
    holdReturn: holdReturnOf(bars, state.startIndex, settings, rates),
    indexReturn: indexSymbol && firstDate ? replayIndexReturn(indexBars, firstDate, last.date) : null,
    indexSymbol,
    tradeCount: state.tradeCount,
    winRate: state.closedTrades > 0 ? state.wins / state.closedTrades : null,
    maxDrawdown: state.maxDrawdown,
    taxNote: rates.note,
  };
  return { ...base, sentence: replayResultSentence(base) };
}

export function replayCopyBanned(text: string): string | null {
  return flowsCopyHasBannedPhrase(text);
}

export { practiceMinBars };
