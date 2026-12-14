/**
 * 차트 복기 훈련 API. 시세는 market_quotes만.
 * 종목 무작위 고르기는 관심·체결·테마 픽 심볼을 읽기만 한다. 세션 테이블은 그 원장과 연결하지 않는다.
 */
import { randomInt } from "node:crypto";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import {
  PRACTICE_SETTINGS_DEFAULT,
  REPLAY_SHORT_LABEL,
  compareIndexSymbol,
  completedFrameBars,
  finishReplay,
  parsePracticeSettings,
  pickReplayStartIndex,
  practiceMinBars,
  replayCostRates,
  replayEndStep,
  replayStartIndexForDate,
  replayStartIndexes,
  replaySymbolReady,
  startReplay,
  stepReplay,
  visibleReplayBars,
  type PracticeSettings,
  type ReplayAction,
  type ReplayBar,
  type ReplayFill,
  type ReplayResult,
  type ReplayState,
} from "@finvesting/core";
import {
  instruments,
  practicePresets,
  quotes,
  replayActions,
  replaySessions,
  trades,
  userFlowThemePicks,
  watchlist,
  type Db,
} from "@finvesting/db";

function todayKst(): string {
  return new Date().toLocaleString("sv-SE", { timeZone: "Asia/Seoul" }).slice(0, 10);
}

function num(v: string | null | undefined): number | null {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function settingsOf(raw: unknown): PracticeSettings {
  const parsed = parsePracticeSettings(raw ?? PRACTICE_SETTINGS_DEFAULT);
  return parsed.ok ? parsed.settings : PRACTICE_SETTINGS_DEFAULT;
}

async function loadDaily(db: Db, instrumentId: string) {
  return db
    .select({
      date: quotes.date,
      open: quotes.open,
      high: quotes.high,
      low: quotes.low,
      close: quotes.close,
      volume: quotes.volume,
    })
    .from(quotes)
    .where(eq(quotes.instrumentId, instrumentId))
    .orderBy(asc(quotes.date));
}

function toReplayBars(rows: Array<{ date: string; open: number; high: number; low: number; close: number; volume: number | null }>): ReplayBar[] {
  return rows.map((b) => ({
    date: b.date,
    open: b.open,
    high: b.high,
    low: b.low,
    close: b.close,
    volume: b.volume,
  }));
}

async function loadFrameBars(db: Db, instrumentId: string, settings: PracticeSettings): Promise<ReplayBar[]> {
  const daily = await loadDaily(db, instrumentId);
  return toReplayBars(completedFrameBars(daily, settings.frame, todayKst()));
}

async function loadIndexBars(db: Db, symbol: string): Promise<ReplayBar[]> {
  const [inst] = await db
    .select({ id: instruments.id })
    .from(instruments)
    .where(and(eq(instruments.symbol, symbol), eq(instruments.market, "INDEX")))
    .limit(1);
  if (!inst) return [];
  const daily = await loadDaily(db, inst.id);
  return daily
    .map((r) => {
      const close = num(r.close);
      if (close == null) return null;
      return {
        date: String(r.date).slice(0, 10),
        open: num(r.open),
        high: num(r.high),
        low: num(r.low),
        close,
        volume: num(r.volume),
      };
    })
    .filter((b): b is ReplayBar => b != null);
}

function stateFromRows(
  session: typeof replaySessions.$inferSelect,
  actions: Array<typeof replayActions.$inferSelect>,
  startIndex: number,
  settings: PracticeSettings,
): ReplayState {
  const fills: ReplayFill[] = actions.map((a) => ({
    step: a.step,
    action: a.action as ReplayAction,
    date: String(a.barDate).slice(0, 10),
    fillPrice: num(a.fillPrice),
    traded: a.traded,
    cashAfter: num(a.cashAfter) ?? 0,
    sharesAfter: num(a.sharesAfter) ?? 0,
    equityAfter: num(a.equityAfter) ?? 0,
  }));
  let closedTrades = 0;
  let wins = 0;
  let avgCost = 0;
  let shares = 0;
  for (const f of fills) {
    if (f.action === "buy" && f.traded && f.fillPrice != null) {
      const added = f.sharesAfter - shares;
      if (added > 0) avgCost = (avgCost * shares + f.fillPrice * added) / (shares + added);
      shares = f.sharesAfter;
    } else if (f.action === "sell" && f.traded && f.fillPrice != null) {
      closedTrades += 1;
      if (f.fillPrice > avgCost) wins += 1;
      shares = 0;
      avgCost = 0;
    } else {
      shares = f.sharesAfter;
    }
  }
  return {
    startIndex,
    step: session.step,
    cash: num(session.cash) ?? settings.startCash,
    shares: num(session.shares) ?? 0,
    avgCost,
    peakEquity: num(session.peakEquity) ?? settings.startCash,
    maxDrawdown: num(session.maxDrawdown) ?? 0,
    tradeCount: session.tradeCount,
    closedTrades,
    wins,
    fills,
    finished: session.finished,
  };
}

export async function listPracticeSymbols(db: Db, rawSettings?: unknown) {
  const settings = settingsOf(rawSettings);
  try {
    const rows = await db
      .select({
        instrumentId: instruments.id,
        symbol: instruments.symbol,
        name: instruments.name,
        market: instruments.market,
        currency: instruments.currency,
      })
      .from(instruments)
      .orderBy(asc(instruments.symbol));
    const items = [];
    for (const r of rows) {
      if (r.market === "INDEX") continue;
      const bars = await loadFrameBars(db, r.instrumentId, settings);
      const ready = replaySymbolReady(bars.length, settings);
      items.push({
        instrumentId: r.instrumentId,
        symbol: r.symbol,
        name: r.name,
        market: r.market,
        currency: r.currency,
        barCount: bars.length,
        ready,
        reason: ready ? null : REPLAY_SHORT_LABEL,
      });
    }
    return {
      status: items.length ? ("ok" as const) : ("empty" as const),
      items,
      minBars: practiceMinBars(settings),
      settings,
    };
  } catch {
    return { status: "unavailable" as const, items: [], minBars: practiceMinBars(settings), settings };
  }
}

export async function practiceStartDates(db: Db, instrumentId: string, rawSettings?: unknown) {
  const settings = settingsOf(rawSettings);
  const bars = await loadFrameBars(db, instrumentId, settings);
  if (!replaySymbolReady(bars.length, settings)) {
    return { status: "short" as const, dates: [] as string[], barCount: bars.length };
  }
  const dates = replayStartIndexes(bars.length, settings).map((i) => bars[i]!.date);
  return { status: "ok" as const, dates, barCount: bars.length };
}

async function randomPool(db: Db, userId: string): Promise<string[]> {
  const ids = new Set<string>();
  const watched = await db.select({ id: watchlist.instrumentId }).from(watchlist).where(eq(watchlist.userId, userId));
  for (const r of watched) ids.add(r.id);
  const held = await db.select({ id: trades.instrumentId }).from(trades).where(eq(trades.userId, userId));
  for (const r of held) ids.add(r.id);
  const picks = await db.select({ symbol: userFlowThemePicks.symbol }).from(userFlowThemePicks).where(eq(userFlowThemePicks.userId, userId));
  const symbols = [...new Set(picks.map((p) => p.symbol))];
  if (symbols.length) {
    const found = await db.select({ id: instruments.id }).from(instruments).where(inArray(instruments.symbol, symbols));
    for (const r of found) ids.add(r.id);
  }
  return [...ids];
}

function hideIfBlind<T extends { symbol: string; name: string; startDate: string; bars: ReplayBar[]; finished: boolean }>(
  view: T,
  settings: PracticeSettings,
): T {
  if (!settings.blind || view.finished) return view;
  return {
    ...view,
    symbol: "",
    name: "종목 숨김",
    startDate: "",
  };
}

async function sessionView(db: Db, userId: string, sessionId: string) {
  const [session] = await db
    .select()
    .from(replaySessions)
    .where(and(eq(replaySessions.id, sessionId), eq(replaySessions.userId, userId)))
    .limit(1);
  if (!session) return { status: "empty" as const };
  const settings = settingsOf(session.settings);
  const [inst] = await db.select().from(instruments).where(eq(instruments.id, session.instrumentId)).limit(1);
  if (!inst) return { status: "empty" as const };
  const bars = await loadFrameBars(db, session.instrumentId, settings);
  const startDate = String(session.startDate).slice(0, 10);
  const startIndex = bars.findIndex((b) => b.date === startDate);
  if (startIndex < 0) return { status: "short" as const };
  const actions = await db
    .select()
    .from(replayActions)
    .where(and(eq(replayActions.sessionId, session.id), eq(replayActions.userId, userId)))
    .orderBy(asc(replayActions.step));
  const state = stateFromRows(session, actions, startIndex, settings);
  const indexSymbol = compareIndexSymbol(settings.compare);
  const indexBars = indexSymbol ? await loadIndexBars(db, indexSymbol) : [];
  const result = (session.result as ReplayResult | null) ?? (state.finished ? finishReplay(state, bars, settings, replayCostRates(settings.costsEnabled), indexBars) : null);
  const shown = visibleReplayBars(bars, state, settings);
  const lastClose = shown.at(-1)?.close;
  const equity = lastClose == null ? null : state.cash + state.shares * lastClose;
  const view = {
    status: "ok" as const,
    sessionId: session.id,
    symbol: inst.symbol,
    name: inst.name,
    market: inst.market,
    currency: inst.currency,
    startDate,
    finished: session.finished,
    step: state.step,
    limit: replayEndStep(settings, bars.length, startIndex),
    cash: state.cash,
    shares: state.shares,
    avgCost: state.shares > 0 ? state.avgCost : null,
    equity,
    bars: shown,
    actions: settings.blind && !session.finished ? state.fills.map((f) => ({ ...f, date: "" })) : state.fills,
    result,
    settings,
    taxNote: replayCostRates(settings.costsEnabled).note,
    blind: settings.blind && !session.finished,
  };
  return hideIfBlind(view, settings);
}

export async function startPracticeSession(
  db: Db,
  userId: string,
  input: { instrumentId?: string | null; startDate?: string | null; random?: boolean; settings?: unknown },
) {
  const settings = settingsOf(input.settings);
  let instrumentId = input.instrumentId ?? null;
  if (settings.symbolPick === "random" || input.random) {
    const pool = await randomPool(db, userId);
    const ready: string[] = [];
    for (const id of pool) {
      const bars = await loadFrameBars(db, id, settings);
      if (replaySymbolReady(bars.length, settings)) ready.push(id);
    }
    if (!ready.length) return { status: "short" as const, reason: REPLAY_SHORT_LABEL };
    instrumentId = ready[randomInt(0, ready.length)] ?? null;
  }
  if (!instrumentId) return { status: "empty" as const };
  const bars = await loadFrameBars(db, instrumentId, settings);
  if (!replaySymbolReady(bars.length, settings)) {
    return { status: "short" as const, reason: REPLAY_SHORT_LABEL };
  }
  let startIndex: number | null = null;
  if (!input.startDate) {
    const roll = randomInt(0, 1_000_000) / 1_000_000;
    startIndex = pickReplayStartIndex(bars.length, roll, settings);
  } else {
    startIndex = replayStartIndexForDate(bars, input.startDate, settings);
  }
  if (startIndex == null) return { status: "short" as const, reason: REPLAY_SHORT_LABEL };
  const state = startReplay(startIndex, settings);
  const [row] = await db
    .insert(replaySessions)
    .values({
      userId,
      instrumentId,
      startDate: bars[startIndex]!.date,
      status: "active",
      cash: String(state.cash),
      shares: String(state.shares),
      step: 0,
      peakEquity: String(state.peakEquity),
      maxDrawdown: String(state.maxDrawdown),
      tradeCount: 0,
      settings,
      finished: false,
    })
    .returning({ id: replaySessions.id });
  if (!row) return { status: "unavailable" as const };
  return sessionView(db, userId, row.id);
}

async function persistStep(db: Db, userId: string, sessionId: string, action: ReplayAction | null, forceFinish: boolean) {
  const [session] = await db
    .select()
    .from(replaySessions)
    .where(and(eq(replaySessions.id, sessionId), eq(replaySessions.userId, userId)))
    .limit(1);
  if (!session) return { status: "empty" as const };
  if (session.finished) return sessionView(db, userId, sessionId);
  const settings = settingsOf(session.settings);
  const bars = await loadFrameBars(db, session.instrumentId, settings);
  const startIndex = bars.findIndex((b) => b.date === String(session.startDate).slice(0, 10));
  if (startIndex < 0) return { status: "short" as const, reason: REPLAY_SHORT_LABEL };
  const actions = await db
    .select()
    .from(replayActions)
    .where(eq(replayActions.sessionId, session.id))
    .orderBy(asc(replayActions.step));
  let state = stateFromRows(session, actions, startIndex, settings);
  if (action) {
    const next = stepReplay(state, bars, action, settings);
    const fill = next.fills[next.fills.length - 1];
    if (!fill) return { status: "unavailable" as const };
    await db.insert(replayActions).values({
      sessionId: session.id,
      userId,
      step: fill.step,
      action: fill.action,
      barDate: fill.date,
      fillPrice: fill.fillPrice == null ? null : String(fill.fillPrice),
      traded: fill.traded,
      cashAfter: String(fill.cashAfter),
      sharesAfter: String(fill.sharesAfter),
      equityAfter: String(fill.equityAfter),
    });
    state = next;
  }
  if (forceFinish && state.fills.length > 0) state = { ...state, finished: true };
  const indexSymbol = compareIndexSymbol(settings.compare);
  const indexBars = indexSymbol ? await loadIndexBars(db, indexSymbol) : [];
  const result = state.finished ? finishReplay(state, bars, settings, replayCostRates(settings.costsEnabled), indexBars) : null;
  await db
    .update(replaySessions)
    .set({
      cash: String(state.cash),
      shares: String(state.shares),
      step: state.step,
      peakEquity: String(state.peakEquity),
      maxDrawdown: String(state.maxDrawdown),
      tradeCount: state.tradeCount,
      finished: state.finished,
      status: state.finished ? "finished" : "active",
      result: result ?? null,
      finishedAt: state.finished ? new Date() : null,
    })
    .where(eq(replaySessions.id, session.id));
  return sessionView(db, userId, session.id);
}

export async function stepPracticeSession(db: Db, userId: string, sessionId: string, action: ReplayAction) {
  return persistStep(db, userId, sessionId, action, false);
}

export async function finishPracticeSession(db: Db, userId: string, sessionId: string) {
  return persistStep(db, userId, sessionId, null, true);
}

export async function getPracticeSession(db: Db, userId: string, sessionId: string) {
  return sessionView(db, userId, sessionId);
}

export async function practiceHistory(db: Db, userId: string) {
  try {
    const rows = await db
      .select({
        id: replaySessions.id,
        startDate: replaySessions.startDate,
        finished: replaySessions.finished,
        result: replaySessions.result,
        settings: replaySessions.settings,
        createdAt: replaySessions.createdAt,
        symbol: instruments.symbol,
        name: instruments.name,
      })
      .from(replaySessions)
      .innerJoin(instruments, eq(instruments.id, replaySessions.instrumentId))
      .where(eq(replaySessions.userId, userId))
      .orderBy(desc(replaySessions.createdAt))
      .limit(50);
    const finished = rows.filter((r) => r.finished && r.result);
    const returns = finished
      .map((r) => (r.result as ReplayResult | null)?.myReturn)
      .filter((n): n is number => typeof n === "number" && Number.isFinite(n));
    const avgReturn = returns.length ? returns.reduce((s, n) => s + n, 0) / returns.length : null;
    return {
      status: rows.length ? ("ok" as const) : ("empty" as const),
      sessions: rows.map((r) => {
        const settings = settingsOf(r.settings);
        const blindOpen = settings.blind && !r.finished;
        return {
          id: r.id,
          symbol: blindOpen ? "" : r.symbol,
          name: blindOpen ? "종목 숨김" : r.name,
          startDate: blindOpen ? "" : String(r.startDate).slice(0, 10),
          finished: r.finished,
          myReturn: (r.result as ReplayResult | null)?.myReturn ?? null,
          holdReturn: (r.result as ReplayResult | null)?.holdReturn ?? null,
          indexReturn: (r.result as ReplayResult | null)?.indexReturn ?? null,
          tradeCount: (r.result as ReplayResult | null)?.tradeCount ?? null,
          winRate: (r.result as ReplayResult | null)?.winRate ?? null,
          maxDrawdown: (r.result as ReplayResult | null)?.maxDrawdown ?? null,
        };
      }),
      finishedCount: finished.length,
      avgReturn,
    };
  } catch {
    return { status: "unavailable" as const, sessions: [], finishedCount: 0, avgReturn: null };
  }
}

export async function listPracticePresets(db: Db, userId: string) {
  try {
    const rows = await db.select().from(practicePresets).where(eq(practicePresets.userId, userId)).orderBy(asc(practicePresets.name));
    return {
      status: rows.length ? ("ok" as const) : ("empty" as const),
      presets: rows.map((r) => ({
        id: r.id,
        name: r.name,
        settings: settingsOf(r.settings),
        isDefault: r.isDefault,
      })),
      defaults: PRACTICE_SETTINGS_DEFAULT,
    };
  } catch {
    return { status: "unavailable" as const, presets: [], defaults: PRACTICE_SETTINGS_DEFAULT };
  }
}

export async function savePracticePreset(
  db: Db,
  userId: string,
  input: { id?: string; name: string; settings?: unknown; isDefault?: boolean },
) {
  const parsed = parsePracticeSettings(input.settings);
  if (!parsed.ok) return { status: "invalid" as const, message: parsed.message };
  const name = input.name.trim();
  if (!name) return { status: "invalid" as const, message: "이름이 없습니다." };
  if (input.isDefault) {
    await db.update(practicePresets).set({ isDefault: false }).where(eq(practicePresets.userId, userId));
  }
  if (input.id) {
    const [row] = await db
      .update(practicePresets)
      .set({ name, settings: parsed.settings, isDefault: Boolean(input.isDefault) })
      .where(and(eq(practicePresets.id, input.id), eq(practicePresets.userId, userId)))
      .returning();
    if (!row) return { status: "empty" as const };
    return { status: "ok" as const, id: row.id };
  }
  const [row] = await db
    .insert(practicePresets)
    .values({ userId, name, settings: parsed.settings, isDefault: Boolean(input.isDefault) })
    .returning({ id: practicePresets.id });
  if (!row) return { status: "unavailable" as const };
  return { status: "ok" as const, id: row.id };
}

export async function deletePracticePreset(db: Db, userId: string, id: string) {
  const deleted = await db
    .delete(practicePresets)
    .where(and(eq(practicePresets.id, id), eq(practicePresets.userId, userId)))
    .returning({ id: practicePresets.id });
  return { status: deleted.length ? ("ok" as const) : ("empty" as const) };
}
