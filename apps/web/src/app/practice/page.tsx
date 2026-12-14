"use client";

import { useEffect, useMemo, useState } from "react";
import {
  PRACTICE_SETTINGS_DEFAULT,
  REPLAY_SHORT_LABEL,
  bollinger,
  flowsCopyHasBannedPhrase,
  formatExactWon,
  macd,
  pnlTone,
  rsi,
  signedPct,
  signedWon,
  sma,
  LEARN_LESSONS,
  judgeTrend,
  supportResistanceBands,
  toDailyBars,
  trendLine,
  type PracticeSettings,
} from "@finvesting/core";
import { trpc } from "@/lib/trpc";
import { useUiMode } from "@/lib/ui-mode";
import { DataTable, type DataTableCol } from "@/components/data-table";
import { DetailsMore } from "@/components/details-more";
import { PracticeChart, lineOf, type ChartUserPoint } from "./practice-chart";

const ACTION_LABEL = { buy: "산다", sell: "판다", hold: "기다린다" } as const;
const FRAME_LABEL = { "1d": "일", "1w": "주", "1M": "월" } as const;

type ActionRow = {
  id: string;
  step: number;
  date: string;
  action: string;
  fill: string;
  traded: string;
};

type HistoryRow = {
  id: string;
  label: string;
  startDate: string;
  myReturn: number | null;
  holdReturn: number | null;
  tradeCount: number | null;
  winRate: number | null;
  maxDrawdown: number | null;
};

function pct(n: number | null | undefined) {
  if (n == null || !Number.isFinite(n)) return "—";
  return signedPct(n);
}

/** 세션 금액. KRW는 원, 그 밖은 통화 코드. 값이 없으면 —. */
function money(n: number | null | undefined, currency: string) {
  if (n == null || !Number.isFinite(n)) return "—";
  if (currency === "KRW") return formatExactWon(n);
  return `${n.toLocaleString("en-US", { maximumFractionDigits: 4 })} ${currency}`;
}

function signedMoney(n: number, currency: string) {
  if (currency === "KRW") return signedWon(n);
  const body = `${Math.abs(n).toLocaleString("en-US", { maximumFractionDigits: 4 })} ${currency}`;
  if (n > 0) return `+${body}`;
  if (n < 0) return `-${body}`;
  return body;
}

function buySizeLabel(settings: PracticeSettings) {
  if (settings.buyPct === "custom") {
    return settings.buyQty == null ? "수량 직접" : `수량 ${settings.buyQty.toLocaleString("ko-KR", { maximumFractionDigits: 8 })}`;
  }
  return `${Math.round(settings.buyPct * 100)}%`;
}

/** 입력 칸 금액. 천 단위 쉼표. */
function groupedCash(n: number) {
  if (!Number.isFinite(n)) return "";
  return Math.trunc(n).toLocaleString("ko-KR");
}

function parseGrouped(s: string) {
  const digits = s.replace(/[^\d]/g, "");
  if (!digits) return null;
  const n = Number(digits);
  return Number.isFinite(n) ? n : null;
}

/** 금액 단위. KRW는 원. 통화가 없으면 빈 글자. */
function cashUnit(currency: string | null | undefined) {
  if (!currency) return "";
  return currency === "KRW" ? "원" : currency;
}

function lastNum(values: Array<number | null>): string {
  for (let i = values.length - 1; i >= 0; i--) {
    const v = values[i];
    if (v != null && Number.isFinite(v)) return v.toLocaleString("ko-KR", { maximumFractionDigits: 2 });
  }
  return "데이터 없음";
}

export default function PracticePage() {
  const business = useUiMode() === "business";
  const utils = trpc.useUtils();
  const [settings, setSettings] = useState<PracticeSettings>(PRACTICE_SETTINGS_DEFAULT);
  const symbols = trpc.practice.symbols.useQuery({ settings });
  const presets = trpc.practice.presets.useQuery();
  const history = trpc.practice.history.useQuery(undefined, { enabled: business });
  const [instrumentId, setInstrumentId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [presetName, setPresetName] = useState("기본");
  const [showTrend, setShowTrend] = useState(false);
  const [draw, setDraw] = useState<ChartUserPoint[]>([]);
  useEffect(() => {
    setDraw([]);
  }, [sessionId]);
  const dates = trpc.practice.startDates.useQuery(
    { instrumentId, settings },
    { enabled: instrumentId.length > 0 && settings.symbolPick === "manual" },
  );
  const session = trpc.practice.session.useQuery(
    { sessionId: sessionId ?? "00000000-0000-0000-0000-000000000000" },
    { enabled: sessionId != null },
  );
  const start = trpc.practice.start.useMutation({
    onSuccess: (row) => {
      if (row.status === "ok") setSessionId(row.sessionId);
      void utils.practice.history.invalidate();
    },
  });
  const step = trpc.practice.step.useMutation({
    onSuccess: () => {
      void utils.practice.session.invalidate();
      void utils.practice.history.invalidate();
    },
  });
  const savePreset = trpc.practice.presetSave.useMutation({
    onSuccess: () => void utils.practice.presets.invalidate(),
  });
  const deletePreset = trpc.practice.presetDelete.useMutation({
    onSuccess: () => void utils.practice.presets.invalidate(),
  });

  const selected = symbols.data?.items.find((s) => s.instrumentId === instrumentId);
  const view = session.data?.status === "ok" ? session.data : null;
  const unit = cashUnit(view?.currency ?? selected?.currency);
  const activeSettings = view?.settings ?? settings;
  const hide = Boolean(view?.blind);
  const lead = "저장된 일봉으로 지난 차트를 다시 봅니다. 실제 보유·체결과 따로입니다. 집 사용 한정입니다.";
  const banned = flowsCopyHasBannedPhrase(lead);

  const patch = (next: Partial<PracticeSettings>) => setSettings((cur) => ({ ...cur, ...next }));

  const canStart =
    symbols.data?.status === "ok" &&
    (settings.symbolPick === "random" || Boolean(selected?.ready)) &&
    !start.isPending;

  const startSession = () => {
    if (!canStart) return;
    start.mutate({
      instrumentId: settings.symbolPick === "random" ? null : instrumentId,
      startDate: startDate || null,
      random: settings.symbolPick === "random",
      settings,
    });
  };

  const act = (action: "buy" | "sell" | "hold") => {
    if (!view || view.finished || step.isPending) return;
    step.mutate({ sessionId: view.sessionId, action });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA" || target?.isContentEditable) return;
      if ((e.key === " " || e.key === "Enter") && tag === "BUTTON") return;

      const key = e.key;
      const code = e.code;
      // 한글 입력 중에는 e.key가 자모라서 물리 키(e.code)도 본다.
      const letter = (latin: string, physical: string) => key === latin || key === latin.toUpperCase() || code === physical;

      if (view && !view.finished) {
        if (letter("b", "KeyB")) {
          e.preventDefault();
          act("buy");
        } else if (letter("s", "KeyS")) {
          e.preventDefault();
          act("sell");
        } else if (key === " " || code === "Space" || key === "ArrowRight" || letter("n", "KeyN")) {
          e.preventDefault();
          act("hold");
        }
        return;
      }

      if (view?.finished && (key === "Enter" || letter("r", "KeyR"))) {
        e.preventDefault();
        setSessionId(null);
        return;
      }

      if (view) return;

      if (letter("d", "KeyD")) {
        e.preventDefault();
        patch({ frame: "1d" });
      } else if (letter("w", "KeyW")) {
        e.preventDefault();
        patch({ frame: "1w" });
      } else if (letter("m", "KeyM")) {
        e.preventDefault();
        patch({ frame: "1M" });
      } else if (letter("b", "KeyB")) {
        e.preventDefault();
        patch({ blind: !settings.blind });
      } else if (key === "[" || key === "]") {
        e.preventDefault();
        const order = [1, 5, 10] as const;
        const i = order.indexOf(settings.stepBars);
        const next = key === "]" ? order[Math.min(order.length - 1, i + 1)] : order[Math.max(0, i - 1)];
        if (next) patch({ stepBars: next });
      } else if (key === "," || key === ".") {
        e.preventDefault();
        const order = [0.1, 0.25, 0.5, 1] as const;
        const cur = settings.buyPct === "custom" ? 1 : settings.buyPct;
        const i = order.indexOf(cur);
        const next = key === "." ? order[Math.min(order.length - 1, Math.max(0, i) + 1)] : order[Math.max(0, i - 1)];
        if (next) patch({ buyPct: next });
      } else if (letter("f", "KeyF")) {
        e.preventDefault();
        patch({ fillRule: settings.fillRule === "nextOpen" ? "thisClose" : "nextOpen" });
      } else if (key === "Enter") {
        e.preventDefault();
        startSession();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const actionRows: ActionRow[] = useMemo(
    () =>
      (view?.actions ?? []).map((a) => ({
        id: `${a.step}`,
        step: a.step,
        date: hide ? "날짜 숨김" : a.date || "—",
        action: ACTION_LABEL[a.action],
        fill: a.fillPrice == null ? "—" : money(a.fillPrice, view?.currency ?? ""),
        traded: a.traded ? "체결" : "—",
      })),
    [view?.actions, view?.currency, hide],
  );
  const actionCols: DataTableCol<ActionRow>[] = [
    { key: "step", title: "순서", numeric: true },
    { key: "date", title: "날짜" },
    { key: "action", title: "행동" },
    { key: "fill", title: "체결가" },
    { key: "traded", title: "체결" },
  ];
  const historyRows: HistoryRow[] = (history.data?.sessions ?? [])
    .filter((s) => s.finished)
    .map((s) => ({
      id: s.id,
      label: `${s.symbol} ${s.name}`.trim() || "—",
      startDate: s.startDate || "—",
      myReturn: s.myReturn,
      holdReturn: s.holdReturn,
      tradeCount: s.tradeCount,
      winRate: s.winRate,
      maxDrawdown: s.maxDrawdown,
    }));
  const historyCols: DataTableCol<HistoryRow>[] = [
    { key: "label", title: "종목" },
    { key: "startDate", title: "시작일" },
    { key: "myReturn", title: "내 수익률", numeric: true, format: (v) => pct(v as number | null) },
    { key: "holdReturn", title: "보유 수익률", numeric: true, format: (v) => pct(v as number | null) },
    { key: "tradeCount", title: "거래", numeric: true },
    { key: "winRate", title: "승률", numeric: true, format: (v) => (v == null ? "—" : `${((v as number) * 100).toFixed(1)}%`) },
    { key: "maxDrawdown", title: "최대 손실", numeric: true, format: (v) => pct(v as number | null) },
  ];

  const closes = (view?.bars ?? []).map((b) => b.close);
  const indicatorItems = [
    ...activeSettings.maPeriods.map((p) => ({ label: `이동평균 ${p}`, value: lastNum(sma(closes, p)) })),
    activeSettings.indicators.includes("volume")
      ? {
          label: "거래량",
          value: view?.bars.at(-1)?.volume == null ? "데이터 없음" : Number(view.bars.at(-1)?.volume).toLocaleString("ko-KR"),
        }
      : null,
    activeSettings.indicators.includes("bollinger")
      ? { label: "볼린저", value: lastNum(bollinger(closes, activeSettings.bollingerPeriod, activeSettings.bollingerMult).map((b) => b.mid)) }
      : null,
    activeSettings.indicators.includes("rsi") ? { label: "RSI", value: lastNum(rsi(closes, activeSettings.rsiPeriod)) } : null,
    activeSettings.indicators.includes("macd")
      ? { label: "MACD", value: lastNum(macd(closes, activeSettings.macdFast, activeSettings.macdSlow, activeSettings.macdSignal).map((p) => p.macd)) }
      : null,
  ].filter((item): item is { label: string; value: string } => Boolean(item));

  const frameButtons = (
    <span className="practice-frames" role="group" aria-label="봉 종류">
      {(["1d", "1w", "1M"] as const).map((frame) => (
        <button key={frame} type="button" aria-pressed={settings.frame === frame} onClick={() => patch({ frame })}>
          {FRAME_LABEL[frame]}
        </button>
      ))}
    </span>
  );

  const extraSettings = (
    <>
      <section className="practice-group">
        <h2>차트</h2>
        <div className="practice-fields">
          <label>
            처음에 보여 줄 봉 수
            <input type="number" value={settings.lookback} onChange={(e) => patch({ lookback: Number(e.target.value) })} />
          </label>
          <div className="practice-field">
            <span>보조 지표</span>
            <span className="practice-frames">
              {(["volume", "bollinger", "rsi", "macd"] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={settings.indicators.includes(id)}
                  onClick={() =>
                    patch({
                      indicators: settings.indicators.includes(id)
                        ? settings.indicators.filter((x) => x !== id)
                        : [...settings.indicators, id],
                    })
                  }
                >
                  {id === "volume" ? "거래량" : id === "bollinger" ? "볼린저" : id === "rsi" ? "RSI" : "MACD"}
                </button>
              ))}
            </span>
          </div>
          <label>
            볼린저 기간
            <input type="number" value={settings.bollingerPeriod} onChange={(e) => patch({ bollingerPeriod: Number(e.target.value) })} />
          </label>
          <label>
            볼린저 배수
            <input type="number" value={settings.bollingerMult} onChange={(e) => patch({ bollingerMult: Number(e.target.value) })} />
          </label>
          <label>
            RSI 기간
            <input type="number" value={settings.rsiPeriod} onChange={(e) => patch({ rsiPeriod: Number(e.target.value) })} />
          </label>
          <label>
            MACD
            <input
              value={`${settings.macdFast},${settings.macdSlow},${settings.macdSignal}`}
              onChange={(e) => {
                const [fast, slow, signal] = e.target.value.split(",").map((s) => Number(s.trim()));
                patch({
                  macdFast: Number.isInteger(fast) ? fast : settings.macdFast,
                  macdSlow: Number.isInteger(slow) ? slow : settings.macdSlow,
                  macdSignal: Number.isInteger(signal) ? signal : settings.macdSignal,
                });
              }}
            />
          </label>
          <label>
            오름 색
            <input value={settings.candleUp ?? ""} placeholder="기본" onChange={(e) => patch({ candleUp: e.target.value || null })} />
          </label>
          <label>
            내림 색
            <input value={settings.candleDown ?? ""} placeholder="기본" onChange={(e) => patch({ candleDown: e.target.value || null })} />
          </label>
        </div>
      </section>
      <section className="practice-group">
        <h2>훈련</h2>
        <div className="practice-fields">
          <label>
            한 번에 넘기는 봉 수
            <select value={settings.stepBars} onChange={(e) => patch({ stepBars: Number(e.target.value) as 1 | 5 | 10 })}>
              <option value={1}>1</option>
              <option value={5}>5</option>
              <option value={10}>10</option>
            </select>
          </label>
          <label>
            한 번 살 비중
            <select
              value={String(settings.buyPct)}
              onChange={(e) => patch({ buyPct: e.target.value === "custom" ? "custom" : (Number(e.target.value) as 0.1 | 0.25 | 0.5 | 1) })}
            >
              <option value="0.1">10%</option>
              <option value="0.25">25%</option>
              <option value="0.5">50%</option>
              <option value="1">100%</option>
              <option value="custom">수량 직접</option>
            </select>
          </label>
          {settings.buyPct === "custom" && (
            <label>
              수량
              <input type="number" value={settings.buyQty ?? ""} onChange={(e) => patch({ buyQty: Number(e.target.value) })} />
            </label>
          )}
          <label>
            체결 가격
            <select value={settings.fillRule} onChange={(e) => patch({ fillRule: e.target.value as PracticeSettings["fillRule"] })}>
              <option value="nextOpen">다음 봉 시가</option>
              <option value="thisClose">이번 봉 종가</option>
            </select>
          </label>
          <label className="practice-check">
            <input type="checkbox" checked={settings.costsEnabled} onChange={(e) => patch({ costsEnabled: e.target.checked })} />
            수수료·세금
          </label>
          <label>
            종목 고르기
            <select value={settings.symbolPick} onChange={(e) => patch({ symbolPick: e.target.value as PracticeSettings["symbolPick"] })}>
              <option value="manual">직접</option>
              <option value="random">무작위</option>
            </select>
          </label>
          <label>
            끝나는 조건
            <select value={settings.endMode} onChange={(e) => patch({ endMode: e.target.value as PracticeSettings["endMode"] })}>
              <option value="bars">봉 수</option>
              <option value="last">마지막 저장일까지</option>
            </select>
          </label>
          {settings.endMode === "bars" && (
            <label>
              끝나는 봉 수
              <input type="number" value={settings.endBars} onChange={(e) => patch({ endBars: Number(e.target.value) })} />
            </label>
          )}
          <label>
            비교 기준
            <select value={settings.compare} onChange={(e) => patch({ compare: e.target.value as PracticeSettings["compare"] })}>
              <option value="hold">그냥 들고 있기</option>
              <option value="kospi">코스피</option>
              <option value="nasdaq">나스닥</option>
            </select>
          </label>
        </div>
      </section>
      <section className="practice-group">
        <h2>프리셋</h2>
        <div className="practice-preset">
          <label>
            이름
            <input value={presetName} onChange={(e) => setPresetName(e.target.value)} />
          </label>
          <button type="button" className="practice-quiet" onClick={() => savePreset.mutate({ name: presetName, settings, isDefault: true })}>
            프리셋 저장
          </button>
        </div>
        {(presets.data?.presets ?? []).length > 0 && (
          <ul className="practice-preset-list">
            {(presets.data?.presets ?? []).map((p) => (
              <li key={p.id}>
                <button type="button" className="practice-quiet" onClick={() => setSettings(p.settings)}>
                  {p.name}
                  {p.isDefault ? " · 기본" : ""}
                </button>
                <button type="button" className="practice-quiet" onClick={() => deletePreset.mutate({ id: p.id })}>
                  삭제
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );

  const settingsForm = (
    <div className="practice-settings">
      <section className="practice-group">
        <h2>설정</h2>
        <div className="practice-fields">
          <div className="practice-field">
            <span>봉 종류</span>
            {frameButtons}
          </div>
          <label>
            이동평균 기간
            <input
              value={settings.maPeriods.join(",")}
              onChange={(e) => {
                const nums = e.target.value
                  .split(",")
                  .map((s) => Number(s.trim()))
                  .filter((n) => Number.isInteger(n));
                patch({ maPeriods: nums.slice(0, 4) });
              }}
            />
          </label>
          <label>
            시작 금액
            <span className="practice-amount">
              <input
                inputMode="numeric"
                value={groupedCash(settings.startCash)}
                onChange={(e) => {
                  const n = parseGrouped(e.target.value);
                  if (n != null) patch({ startCash: n });
                }}
              />
              {unit ? <span>{unit}</span> : null}
            </span>
          </label>
          <label className="practice-check">
            <input type="checkbox" checked={settings.blind} onChange={(e) => patch({ blind: e.target.checked })} />
            블라인드
          </label>
        </div>
      </section>
      <DetailsMore storageKey="practice-settings" label="자세히 보기">
        {extraSettings}
      </DetailsMore>
    </div>
  );

  return (
    <div className={business ? "erp wehago practice-page" : "card-page practice-page"}>
      {business ? (
        <>
          <div className="erp-titlebar">
            <h1>차트 복기</h1>
          </div>
          <p className="practice-lead">{banned ? "저장된 일봉으로 지난 차트를 다시 봅니다." : lead}</p>
        </>
      ) : (
        <header className="card-page-head">
          <div>
            <h1>차트 복기</h1>
            <p className="lead">{banned ? "저장된 일봉으로 지난 차트를 다시 봅니다." : lead}</p>
          </div>
        </header>
      )}

      <div className={view ? "practice-board practice-board-play" : "practice-board"}>
        <div className="practice-card practice-stage">
          {symbols.isLoading && <p className="muted">불러오는 중…</p>}
          {symbols.data?.status === "unavailable" && <p className="muted">저장된 값을 불러오지 못했어요</p>}
          {symbols.data?.status === "empty" && <p className="muted">저장된 일봉이 없습니다.</p>}

          {!view && symbols.data?.status === "ok" && (
            <section className="practice-setup">
              <h2>시작</h2>
              <div className="practice-fields">
                {settings.symbolPick === "manual" && (
                  <label>
                    종목
                    <select
                      value={instrumentId}
                      onChange={(e) => {
                        setInstrumentId(e.target.value);
                        setStartDate("");
                      }}
                    >
                      <option value="">고르기</option>
                      {symbols.data.items.map((s) => (
                        <option key={s.instrumentId} value={s.instrumentId} disabled={!s.ready}>
                          {s.symbol} · {s.name}
                          {s.ready ? "" : ` · ${REPLAY_SHORT_LABEL}`}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {settings.symbolPick === "manual" && selected?.ready && (
                  <label>
                    시작일
                    <select value={startDate} onChange={(e) => setStartDate(e.target.value)}>
                      <option value="">무작위</option>
                      {!settings.blind &&
                        (dates.data?.dates ?? []).map((d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        ))}
                    </select>
                  </label>
                )}
              </div>
              {selected && !selected.ready && <p className="muted">{REPLAY_SHORT_LABEL}</p>}
              <ul className="practice-rules">
                <li>{FRAME_LABEL[settings.frame]}봉</li>
                <li>한 번에 {settings.stepBars}봉</li>
                <li>살 비중 {buySizeLabel(settings)}</li>
                <li>{settings.fillRule === "thisClose" ? "이번 봉 종가" : "다음 봉 시가"}</li>
                <li>
                  시작 금액 {settings.startCash.toLocaleString("ko-KR")}
                  {unit ? ` ${unit}` : ""}
                </li>
              </ul>
              <button type="button" className="practice-start" disabled={!canStart} onClick={startSession}>
                시작
              </button>
              <p className="practice-keys">
                <kbd>D</kbd> 일 <kbd>W</kbd> 주 <kbd>M</kbd> 월 <kbd>B</kbd> 블라인드 <kbd>Enter</kbd> 시작
              </p>
              {start.data?.status === "short" && <p className="muted">{REPLAY_SHORT_LABEL}</p>}
              {start.data?.status === "empty" && <p className="muted">고를 종목이 없습니다.</p>}
            </section>
          )}

          {view && (
            <section className="practice-play">
              <div className="practice-play-head">
                <p className="practice-meta">
                  {hide ? "종목 숨김" : `${view.symbol} · ${view.name}`}
                  <span>시작일 {hide ? "날짜 숨김" : view.startDate}</span>
                </p>
                <span className="practice-frames" role="group" aria-label="봉 종류">
                  {(["1d", "1w", "1M"] as const).map((frame) => (
                    <button key={frame} type="button" disabled aria-pressed={activeSettings.frame === frame}>
                      {FRAME_LABEL[frame]}
                    </button>
                  ))}
                </span>
              </div>
              <dl className="practice-status">
                <div>
                  <dt>현금</dt>
                  <dd>{money(view.cash, view.currency)}</dd>
                </div>
                <div>
                  <dt>보유</dt>
                  <dd>{view.shares === 0 ? "없음" : view.shares.toLocaleString("ko-KR", { maximumFractionDigits: 8 })}</dd>
                </div>
                <div>
                  <dt>평단</dt>
                  <dd>{money(view.avgCost, view.currency)}</dd>
                </div>
                <div>
                  <dt>평가</dt>
                  <dd>{money(view.equity, view.currency)}</dd>
                </div>
                <div>
                  <dt>시작 대비</dt>
                  <dd className={view.equity == null ? undefined : pnlTone(view.equity - activeSettings.startCash)}>
                    {view.equity == null ? "—" : signedMoney(view.equity - activeSettings.startCash, view.currency)}
                  </dd>
                </div>
                <div>
                  <dt>진행</dt>
                  <dd>
                    {view.step} / {view.limit}
                  </dd>
                </div>
              </dl>
              <label className="practice-check">
                <input type="checkbox" checked={showTrend} onChange={(e) => setShowTrend(e.target.checked)} />
                이 차트에서 추세 보기
              </label>
              <button type="button" className="practice-quiet" onClick={() => setDraw([])}>
                그린 선 지우기
              </button>
              <p className="muted">두 점을 누르면 선이 생겨요. 이 선은 저장하지 않아요.</p>
              {showTrend && (
                <p className="muted">
                  {LEARN_LESSONS.machineLine}. {LEARN_LESSONS.rulesNote}. 좌우 {LEARN_LESSONS.rules.pivot}봉, 띠 ±
                  {(LEARN_LESSONS.rules.bandPct * 100).toFixed(1)}%, 닿은 횟수 {LEARN_LESSONS.rules.minTouches}번 이상. 이 구간은{" "}
                  {judgeTrend(
                    toDailyBars(view.bars).map((b) => ({ date: b.date, high: b.high, low: b.low, close: b.close })),
                    LEARN_LESSONS.rules.pivot,
                  ).trend === "up"
                    ? "오름세"
                    : judgeTrend(
                          toDailyBars(view.bars).map((b) => ({ date: b.date, high: b.high, low: b.low, close: b.close })),
                          LEARN_LESSONS.rules.pivot,
                        ).trend === "down"
                      ? "내림세"
                      : "옆걸음"}
                  로 읽어요.
                </p>
              )}
              <PracticeChart
                bars={view.bars}
                currency={view.currency}
                settings={activeSettings}
                hideDates={hide}
                overlay={(() => {
                  const drawn = {
                    userLine: draw.length === 2 ? lineOf(draw[0]!, draw[1]!) : null,
                    userPoints: draw,
                    onPoint: (point: ChartUserPoint) => setDraw((prev) => (prev.length >= 2 ? [point] : [...prev, point])),
                  };
                  if (!showTrend) return drawn;
                  const bars = toDailyBars(view.bars).map((b) => ({ date: b.date, high: b.high, low: b.low, close: b.close }));
                  const judged = judgeTrend(bars, LEARN_LESSONS.rules.pivot);
                  return {
                    ...drawn,
                    trend: judged.trend,
                    highs: judged.highs,
                    lows: judged.lows,
                    bands: supportResistanceBands(bars, LEARN_LESSONS.rules),
                    line: trendLine(bars, LEARN_LESSONS.rules),
                  };
                })()}
              />
              {view.actions.length > 0 && (
                <p className="practice-last">
                  방금 {ACTION_LABEL[view.actions[view.actions.length - 1]!.action]}
                  {view.actions[view.actions.length - 1]!.traded
                    ? ` · 체결${
                        view.actions[view.actions.length - 1]!.fillPrice == null
                          ? ""
                          : ` · ${money(view.actions[view.actions.length - 1]!.fillPrice, view.currency)}`
                      }`
                    : ""}
                </p>
              )}
              {business && (
                <section className="practice-indicators">
                  <h2>보조 지표</h2>
                  <dl className="practice-indicator-grid">
                    {indicatorItems.map((item) => (
                      <div key={item.label}>
                        <dt>{item.label}</dt>
                        <dd>{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}
              {!view.finished && (
                <>
                  <div className="practice-actions" role="group" aria-label="행동">
                    <button type="button" disabled={step.isPending} onClick={() => act("buy")}>
                      산다 <kbd>B</kbd>
                    </button>
                    <button type="button" disabled={step.isPending} onClick={() => act("sell")}>
                      판다 <kbd>S</kbd>
                    </button>
                    <button type="button" disabled={step.isPending} onClick={() => act("hold")}>
                      기다린다 <kbd>Space</kbd>
                    </button>
                  </div>
                  <p className="practice-keys">
                    <kbd>B</kbd> 산다 <kbd>S</kbd> 판다 <kbd>Space</kbd> 기다린다. 입력 칸에서는 단축키를 쓰지 않습니다.
                  </p>
                </>
              )}
              {view.finished && view.result && <p className="practice-result">{view.result.sentence}</p>}
              {view.finished && (
                <p className="practice-keys">
                  <kbd>Enter</kbd> 또는 <kbd>R</kbd> 다시 고르기
                </p>
              )}
              {!business && actionRows.length > 0 && (
                <ol className="practice-recent">
                  {actionRows.slice(-4).map((row) => (
                    <li key={row.id}>
                      <span>{row.step}</span>
                      <span>{row.date}</span>
                      <span>{row.action}</span>
                      <span>{row.fill}</span>
                    </li>
                  ))}
                </ol>
              )}
              {business && (
                <section className="practice-group">
                  <h2>행동 기록</h2>
                  {actionRows.length === 0 ? (
                    <p className="muted">아직 행동이 없습니다.</p>
                  ) : (
                    <DataTable storageKey="practice-actions" columns={actionCols} rows={actionRows} />
                  )}
                </section>
              )}
              <button type="button" className="practice-quiet" onClick={() => setSessionId(null)}>
                다시 고르기
              </button>
            </section>
          )}
        </div>

        {!view && <div className="practice-card">{settingsForm}</div>}
      </div>

      {business && (
        <section className="practice-card">
          <h2>지난 세션</h2>
          {history.data?.status === "unavailable" && <p className="muted">저장된 값을 불러오지 못했어요</p>}
          {history.data?.status === "empty" && <p className="muted">끝난 세션이 없습니다.</p>}
          {history.data && history.data.finishedCount > 0 && (
            <p className="muted">
              끝난 세션 {history.data.finishedCount}개
              {history.data.avgReturn == null ? "" : ` · 평균 수익률 ${signedPct(history.data.avgReturn)}`}
            </p>
          )}
          {historyRows.length > 0 && <DataTable storageKey="practice-history" columns={historyCols} rows={historyRows} />}
        </section>
      )}
    </div>
  );
}
