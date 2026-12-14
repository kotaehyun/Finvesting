"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  LEARN_LESSONS,
  PRACTICE_SETTINGS_DEFAULT,
  findFailedBreakout,
  judgeTrend,
  learnCopyHasBannedPhrase,
  supportResistanceBands,
  trendLine,
  volumeAboveAverage,
  type PracticeSettings,
  type SwingPoint,
} from "@finvesting/core";
import { trpc } from "@/lib/trpc";
import { useUiMode } from "@/lib/ui-mode";
import { DataTable, type DataTableCol } from "@/components/data-table";
import { PracticeChart, lineOf, type ChartUserPoint } from "../practice-chart";

const TREND_LABEL = { up: LEARN_LESSONS.quiz.up, down: LEARN_LESSONS.quiz.down, side: LEARN_LESSONS.quiz.side } as const;

type PivotRow = { id: string; kind: string; date: string; price: string };

function priceText(n: number, currency: string) {
  if (currency === "KRW") return `${Math.round(n).toLocaleString("ko-KR")}원`;
  return `${n.toLocaleString("en-US", { maximumFractionDigits: 4 })} ${currency}`;
}

export default function LearnPage() {
  const business = useUiMode() === "business";
  const [instrumentId, setInstrumentId] = useState<string | undefined>(undefined);
  const learn = trpc.practice.learn.useQuery({ instrumentId });
  const [lessonAt, setLessonAt] = useState(0);
  const [frame, setFrame] = useState<"1d" | "1w" | "1M">("1d");
  const [picked, setPicked] = useState<number | null>(null);
  const [maPeriod, setMaPeriod] = useState(20);
  const [pivot, setPivot] = useState(LEARN_LESSONS.rules.pivot);
  const [bandPct, setBandPct] = useState(LEARN_LESSONS.rules.bandPct);
  const [showMachine, setShowMachine] = useState(false);
  const [draw, setDraw] = useState<ChartUserPoint[]>([]);
  const [quizPick, setQuizPick] = useState<"up" | "down" | "side" | null>(null);

  const example = learn.data?.example ?? null;
  const lesson = LEARN_LESSONS.lessons[lessonAt] ?? LEARN_LESSONS.lessons[0]!;
  const bars = useMemo(() => {
    if (!example) return [];
    if (lesson.id === 2 && frame === "1w") return example.weekly;
    if (lesson.id === 2 && frame === "1M") return example.monthly;
    return example.bars;
  }, [example, frame, lesson.id]);

  const patternBars = bars.map((b) => ({ date: b.date, high: b.high, low: b.low, close: b.close }));
  const rules = { pivot, bandPct, minTouches: LEARN_LESSONS.rules.minTouches };
  const judged = judgeTrend(patternBars, pivot);
  const bands = supportResistanceBands(patternBars, rules);
  const machine = trendLine(patternBars, rules);
  const volume = volumeAboveAverage(
    bars.map((b) => ({ date: b.date, volume: b.volume })),
    LEARN_LESSONS.rules.volumeMultiple,
  );
  const failed = findFailedBreakout(patternBars, rules);
  const selected = picked != null ? bars[picked] : null;

  const settings: PracticeSettings = {
    ...PRACTICE_SETTINGS_DEFAULT,
    indicators: lesson.id === 3 ? ["volume"] : [],
    maPeriods: lesson.id === 7 ? [maPeriod] : [],
  };

  const overlay = (() => {
    if (!example) return undefined;
    if (lesson.id === 1) return { selectedIndex: picked, onCandle: setPicked };
    if (lesson.id === 3) return { markDates: volume.dates };
    if (lesson.id === 4) return { trend: judged.trend, highs: judged.highs, lows: judged.lows };
    if (lesson.id === 5) return { bands, highs: judged.highs, lows: judged.lows };
    if (lesson.id === 6) {
      return {
        line: showMachine ? machine : null,
        userLine: draw.length === 2 ? lineOf(draw[0]!, draw[1]!) : null,
        userPoints: draw,
        onPoint: (point: ChartUserPoint) => setDraw((prev) => (prev.length >= 2 ? [point] : [...prev, point])),
      };
    }
    if (lesson.id === 8) return { bands: bands.filter((b) => b.kind === "resistance"), markDates: failed ? [failed.date] : [] };
    return undefined;
  })();

  const pivotRows: PivotRow[] = [...judged.highs, ...judged.lows].map((p: SwingPoint) => ({
    id: `${p.kind}-${p.index}`,
    kind: p.kind === "high" ? "고점" : "저점",
    date: p.date,
    price: example ? priceText(p.price, example.currency) : "—",
  }));
  const pivotCols: DataTableCol<PivotRow>[] = [
    { key: "kind", title: "구분" },
    { key: "date", title: "날짜" },
    { key: "price", title: "가격" },
  ];

  const banned = learnCopyHasBannedPhrase(`${LEARN_LESSONS.intro}${lesson.title}${lesson.easy}${lesson.screen}${LEARN_LESSONS.outro}`);
  const emptyText = LEARN_LESSONS.emptyExample;

  const ruleLine = `${LEARN_LESSONS.rulesNote}. 좌우 ${pivot}봉, 띠 ±${(bandPct * 100).toFixed(1)}%, 닿은 횟수 ${LEARN_LESSONS.rules.minTouches}번 이상.`;

  return (
    <div className={business ? "erp wehago practice-page learn-page" : "card-page practice-page learn-page"}>
      {business ? (
        <div className="erp-titlebar">
          <h1>차트 배우기</h1>
        </div>
      ) : (
        <header className="card-page-head">
          <div>
            <h1>차트 배우기</h1>
          </div>
        </header>
      )}
      <p className="practice-lead">{banned ? LEARN_LESSONS.intro : LEARN_LESSONS.intro}</p>
      <p className="learn-links">
        <Link href="/practice">차트 복기</Link>
      </p>

      {learn.isLoading && <p className="muted">불러오는 중…</p>}
      {learn.data?.status === "unavailable" && <p className="muted">저장된 값을 불러오지 못했어요</p>}

      {learn.data?.status === "ok" && example && (
        <label className="learn-symbol">
          예시 종목
          <select
            value={example.instrumentId}
            onChange={(e) => {
              setInstrumentId(e.target.value);
              setPicked(null);
              setDraw([]);
              setQuizPick(null);
            }}
          >
            {learn.data.choices.map((c) => (
              <option key={c.instrumentId} value={c.instrumentId}>
                {c.symbol} · {c.name}
              </option>
            ))}
          </select>
        </label>
      )}

      <section className="practice-card learn-lesson">
        <p className="learn-step">
          레슨 {lesson.id} / {LEARN_LESSONS.lessons.length}
        </p>
        <h2>{lesson.title}</h2>
        <p>{lesson.easy}</p>
        <p className="muted">{lesson.screen}</p>

        {learn.data?.status === "empty" || (learn.data?.status === "ok" && !example) ? (
          <p className="muted">{emptyText}</p>
        ) : null}

        {example && bars.length === 0 && <p className="muted">{emptyText}</p>}

        {example && bars.length > 0 && (
          <>
            {lesson.id === 2 && (
              <span className="practice-frames" role="group" aria-label="봉 종류">
                {(["1d", "1w", "1M"] as const).map((f) => (
                  <button key={f} type="button" aria-pressed={frame === f} onClick={() => setFrame(f)}>
                    {f === "1d" ? "일" : f === "1w" ? "주" : "월"}
                  </button>
                ))}
              </span>
            )}
            {lesson.id === 7 && (
              <label>
                이동평균 기간
                <input
                  type="number"
                  min={2}
                  max={60}
                  value={maPeriod}
                  onChange={(e) => setMaPeriod(Math.max(2, Math.min(60, Number(e.target.value) || 20)))}
                />
              </label>
            )}
            {(lesson.id === 4 || lesson.id === 5 || lesson.id === 6 || lesson.id === 8) && (
              <div className="learn-rules">
                <label>
                  좌우 봉 수
                  <input type="number" min={1} max={12} value={pivot} onChange={(e) => setPivot(Math.max(1, Math.min(12, Number(e.target.value) || 5)))} />
                </label>
                <label>
                  띠 비율
                  <input
                    type="number"
                    min={0.5}
                    max={5}
                    step={0.1}
                    value={Number((bandPct * 100).toFixed(1))}
                    onChange={(e) => setBandPct(Math.max(0.005, Math.min(0.05, (Number(e.target.value) || 1.5) / 100)))}
                  />
                </label>
              </div>
            )}
            <PracticeChart bars={bars} currency={example.currency} settings={settings} hideDates={false} overlay={overlay} />
            {lesson.id === 1 && selected && (
              <p className="learn-ohlc">
                {selected.date} 시가 {priceText(selected.open, example.currency)} · 고가 {priceText(selected.high, example.currency)} · 저가{" "}
                {priceText(selected.low, example.currency)} · 종가 {priceText(selected.close, example.currency)}
              </p>
            )}
            {lesson.id === 3 && (
              <p className="muted">
                {volume.average == null
                  ? "데이터 없음"
                  : `평균 거래량 ${Math.round(volume.average).toLocaleString("ko-KR")}. 평균의 ${LEARN_LESSONS.rules.volumeMultiple}배를 넘은 날 ${volume.dates.length}개.`}
              </p>
            )}
            {lesson.id === 4 && <p>이 구간은 {TREND_LABEL[judged.trend]}로 읽어요.</p>}
            {lesson.id === 5 && <p className="muted">띠 {bands.length}개. {ruleLine}</p>}
            {lesson.id === 6 && (
              <>
                <label className="practice-check">
                  <input type="checkbox" checked={showMachine} onChange={(e) => setShowMachine(e.target.checked)} />
                  기계 예시선 겹쳐 보기
                </label>
                <button type="button" onClick={() => setDraw([])}>
                  그린 선 지우기
                </button>
                <p className="muted">두 점을 누르면 선이 생겨요. 이 선은 저장하지 않아요.</p>
                {showMachine && (
                  <p>
                    {LEARN_LESSONS.machineLine}. {ruleLine}
                    {machine ? ` 이후 닿은 횟수 ${machine.laterTouches}.` : " 이 구간에는 오름·내림 추세선이 없어요."}
                  </p>
                )}
              </>
            )}
            {lesson.id === 8 && (
              <>
                <p className="muted">
                  {failed
                    ? `${failed.date} 봉의 종가가 저항 띠 위로 올라갔고, 다음 봉 종가가 다시 띠 안으로 내려왔어요.`
                    : "이 시세에서는 넘었다가 되돌아온 구간을 찾지 못했어요."}
                </p>
                <p className="muted">
                  {LEARN_LESSONS.machineLine}. {ruleLine}
                </p>
              </>
            )}
            {lesson.id === 9 && (
              <p>
                차트 복기의 기본 「한 번 살 비중」은 {typeof PRACTICE_SETTINGS_DEFAULT.buyPct === "number" ? Math.round(PRACTICE_SETTINGS_DEFAULT.buyPct * 100) : "—"}%예요.{" "}
                <Link href="/practice">차트 복기에서 바꾸기</Link>
              </p>
            )}
            {(lesson.id === 4 || lesson.id === 5 || lesson.id === 6) && lesson.id !== 6 && (
              <p className="muted">
                {LEARN_LESSONS.machineLine}. {ruleLine}
              </p>
            )}
            {lesson.id === 6 && !showMachine && (
              <p className="muted">
                {LEARN_LESSONS.machineLine}. {ruleLine}
              </p>
            )}
          </>
        )}

        <div className="learn-nav">
          <button type="button" disabled={lessonAt === 0} onClick={() => setLessonAt((n) => Math.max(0, n - 1))}>
            이전 레슨
          </button>
          <button
            type="button"
            disabled={lessonAt >= LEARN_LESSONS.lessons.length - 1}
            onClick={() => setLessonAt((n) => Math.min(LEARN_LESSONS.lessons.length - 1, n + 1))}
          >
            다음 레슨
          </button>
        </div>
      </section>

      <p className="practice-lead">{LEARN_LESSONS.outro}</p>

      {example && example.bars.length > 0 && (
        <section className="practice-card learn-quiz">
          <h2>연습 문제</h2>
          <p>{LEARN_LESSONS.quiz.question}</p>
          <div className="learn-choices">
            {(["up", "down", "side"] as const).map((key) => (
              <button key={key} type="button" aria-pressed={quizPick === key} onClick={() => setQuizPick(key)}>
                {TREND_LABEL[key]}
              </button>
            ))}
          </div>
          {quizPick && (
            <p>{quizPick === judgeTrend(example.bars.map((b) => ({ date: b.date, high: b.high, low: b.low, close: b.close })), pivot).trend ? LEARN_LESSONS.quiz.right : LEARN_LESSONS.quiz.wrong}</p>
          )}
          {business && (
            <>
              <p className="muted">
                규칙 판정 {TREND_LABEL[judgeTrend(example.bars.map((b) => ({ date: b.date, high: b.high, low: b.low, close: b.close })), pivot).trend]}. {ruleLine}
              </p>
              <DataTable storageKey="learn-pivots" rows={pivotRows} columns={pivotCols} />
            </>
          )}
        </section>
      )}
    </div>
  );
}
