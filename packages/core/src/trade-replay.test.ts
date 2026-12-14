import { describe, expect, it } from "vitest";
import { PRACTICE_SETTINGS_DEFAULT, type PracticeSettings } from "./practice-settings";
import {
  REPLAY_TAX_OMITTED,
  finishReplay,
  pickReplayStartIndex,
  replayCostRates,
  replayCopyBanned,
  replayFillPrice,
  replayIndexReturn,
  replayStartIndexes,
  replaySymbolReady,
  startReplay,
  stepReplay,
  visibleReplayBars,
  type ReplayBar,
} from "./trade-replay";

function bars(n: number, open: number | null = 10): ReplayBar[] {
  return Array.from({ length: n }, (_, i) => ({
    date: `2026-${String(Math.floor(i / 28) + 1).padStart(2, "0")}-${String((i % 28) + 1).padStart(2, "0")}`,
    open,
    high: 12,
    low: 8,
    close: 10 + (i % 3),
    volume: 100,
  }));
}

const base: PracticeSettings = { ...PRACTICE_SETTINGS_DEFAULT, lookback: 30, endBars: 5, startCash: 1_000_000 };

describe("replay eligibility", () => {
  it("처음 보여 줄 봉 + 끝나는 조건보다 적으면 고를 수 없다", () => {
    expect(replaySymbolReady(34, base)).toBe(false);
    expect(replaySymbolReady(35, base)).toBe(true);
    expect(replayStartIndexes(35, base)).toEqual([30]);
  });

  it("시작일 이전 lookback 봉만 보여 준다", () => {
    const rows = bars(40);
    const state = startReplay(30, base);
    const visible = visibleReplayBars(rows, state, base);
    expect(visible).toHaveLength(30);
    expect(visible.some((b) => b.date === rows[30]?.date)).toBe(false);
  });

  it("무작위 시작은 가능한 인덱스만 고른다", () => {
    expect(pickReplayStartIndex(35, 0, base)).toBe(30);
  });
});

describe("stepReplay", () => {
  it("다음 봉 시가가 없으면 종가로 체결한다", () => {
    const rows = bars(40, null);
    expect(replayFillPrice(rows[30]!, "nextOpen", rows[29]!.close)).toBe(rows[30]!.close);
    let state = startReplay(30, base);
    state = stepReplay(state, rows, "buy", base);
    expect(state.step).toBe(1);
    expect(state.shares).toBeGreaterThan(0);
    expect(state.tradeCount).toBe(1);
  });

  it("이번 봉 종가로 체결한다", () => {
    const rows = bars(40, 8);
    const settings = { ...base, fillRule: "thisClose" as const };
    expect(replayFillPrice(rows[30]!, "thisClose", rows[29]!.close)).toBe(rows[29]!.close);
    let state = startReplay(30, settings);
    state = stepReplay(state, rows, "buy", settings);
    expect(state.fills[0]?.fillPrice).toBe(rows[29]!.close);
  });

  it("한 번에 5봉을 넘기고 끝나는 봉 수에서 멈춘다", () => {
    const rows = bars(40);
    const settings = { ...base, stepBars: 5 as const, endBars: 5 };
    let state = startReplay(30, settings);
    state = stepReplay(state, rows, "hold", settings);
    expect(state.step).toBe(5);
    expect(state.finished).toBe(true);
    expect(state.tradeCount).toBe(0);
  });

  it("매수 비중 50%면 현금 절반만 쓴다", () => {
    const rows = bars(40, 10);
    const settings = { ...base, buyPct: 0.5 as const };
    let state = startReplay(30, settings);
    state = stepReplay(state, rows, "buy", settings);
    expect(state.cash).toBeCloseTo(500_000, 6);
    expect(state.shares).toBeCloseTo(50_000, 6);
  });

  it("기다리면 거래가 없고 결과 문장에 세금 미반영", () => {
    const rows = bars(40);
    let state = startReplay(30, base);
    for (let i = 0; i < base.endBars; i++) state = stepReplay(state, rows, "hold", base);
    const result = finishReplay(state, rows, base);
    expect(result?.myReturn).toBe(0);
    expect(result?.holdReturn).not.toBeNull();
    expect(result?.winRate).toBeNull();
    expect(result?.taxNote).toBe(REPLAY_TAX_OMITTED);
    expect(replayCopyBanned(result?.sentence ?? "")).toBeNull();
  });

  it("산 뒤 더 높은 가격에 팔면 승률 1", () => {
    const rows = bars(40, 10).map((b, i) => ({ ...b, close: i < 31 ? 10 : 12, open: i < 31 ? 10 : 12 }));
    let state = startReplay(30, base);
    state = stepReplay(state, rows, "buy", base);
    state = stepReplay(state, rows, "sell", base);
    for (let i = 0; i < 3; i++) state = stepReplay(state, rows, "hold", base);
    const result = finishReplay(state, rows, base);
    expect(result?.winRate).toBe(1);
    expect(result?.tradeCount).toBe(2);
  });
});

describe("index and costs", () => {
  it("지수 봉이 있으면 같은 날짜 구간 수익률", () => {
    const idx = [
      { date: "2026-01-01", open: 100, high: 100, low: 100, close: 100, volume: 1 },
      { date: "2026-01-05", open: 110, high: 110, low: 110, close: 110, volume: 1 },
    ];
    expect(replayIndexReturn(idx, "2026-01-01", "2026-01-05")).toBeCloseTo(0.1, 10);
    expect(replayIndexReturn([], "2026-01-01", "2026-01-05")).toBeNull();
  });

  it("파일 값이 없으면 세금을 넣지 않는다", () => {
    const rates = replayCostRates();
    expect(rates.applied).toBe(false);
    expect(rates.note).toBe(REPLAY_TAX_OMITTED);
  });
});
