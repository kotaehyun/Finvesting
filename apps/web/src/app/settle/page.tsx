"use client";

import { useMemo, useState } from "react";
import { trpc } from "@/lib/trpc";
import { useUiMode } from "@/lib/ui-mode";
import { categoryLabel } from "@/lib/categories";
import { GrossFlowSvg } from "./gross-flow-svg";

function currentMonth() {
  return new Date().toLocaleString("sv-SE", { timeZone: "Asia/Seoul" }).slice(0, 7);
}

function won(n: number) {
  return `${n.toLocaleString("ko-KR")}원`;
}

function deltaText(n: number) {
  if (n === 0) return "0원";
  const sign = n > 0 ? "+" : "";
  return `${sign}${n.toLocaleString("ko-KR")}원`;
}

export default function SettlePage() {
  const mode = useUiMode();
  const business = mode === "business";
  const [month, setMonth] = useState(currentMonth);
  const [period, setPeriod] = useState<"month" | "year">("month");

  const { data, isLoading, error } = trpc.settle.report.useQuery({ month, period });

  const yearOptions = useMemo(() => {
    const y = Number(month.slice(0, 4));
    return [y, y - 1];
  }, [month]);

  const summary = data?.summary;
  const line = summary?.line;

  return (
    <div className={business ? "erp wehago settle-page" : "card-page settle-page"}>
      <header className="settle-header">
        <div>
          <h1>{business ? "결산" : "이번 달 결산"}</h1>
          <p className="muted">
            원장 숫자만으로 들어온 돈·나간 돈·남은 돈을 모은 화면입니다. 외부 평균 비교는 없습니다.
          </p>
        </div>
        <div className="settle-controls">
          <div className="settle-period">
            <button
              type="button"
              className={period === "month" ? "on" : ""}
              aria-pressed={period === "month"}
              onClick={() => setPeriod("month")}
            >
              월간
            </button>
            <button
              type="button"
              className={period === "year" ? "on" : ""}
              aria-pressed={period === "year"}
              onClick={() => setPeriod("year")}
            >
              연간
            </button>
          </div>
          {period === "month" ? (
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              aria-label="결산 월"
            />
          ) : (
            <select
              value={month.slice(0, 4)}
              aria-label="결산 연도"
              onChange={(e) => setMonth(`${e.target.value}-12`)}
            >
              {yearOptions.map((y) => (
                <option key={y} value={y}>
                  {y}년
                </option>
              ))}
            </select>
          )}
        </div>
      </header>

      {isLoading && <p className="muted">불러오는 중…</p>}
      {error && <p className="warn">결산을 불러오지 못했습니다.</p>}

      {data && (
        <>
          {summary?.status === "todo" && (
            <p className="settle-todo muted">
              요약 계산은 <code>packages/core/src/settle-report.ts</code>의{" "}
              <code>buildSettleSummary</code>
              {period === "year" ? " / aggregateSettleYear" : ""}를 채우면 채워집니다.
            </p>
          )}

          <section className="settle-section" aria-labelledby="settle-line">
            <h2 id="settle-line">한 줄 요약</h2>
            <p className="settle-line">
              들어온 돈 {won(line?.income ?? 0)} − 나간 돈 {won(line?.spent ?? 0)} − 저축·투자{" "}
              {won(line?.savingAndInvest ?? 0)} = 남은 돈{" "}
              <strong>{won(line?.remaining ?? 0)}</strong>
            </p>
            {summary?.vsPrev && (
              <ul className="settle-vs-prev">
                <li>수입 전월 대비 {deltaText(summary.vsPrev.incomeDelta)}</li>
                <li>소비 전월 대비 {deltaText(summary.vsPrev.spentDelta)}</li>
                <li>남은 돈 전월 대비 {deltaText(summary.vsPrev.remainingDelta)}</li>
              </ul>
            )}
            {period === "month" && (
              <p className="muted settle-raw">
                (원장 직접) 수입 {won(data.cashflow.income)} · 고정 {won(data.cashflow.fixedCost)} · 변동{" "}
                {won(data.cashflow.variableCost)} · 저축·투자 {won(data.cashflow.savingAndInvest)} · net{" "}
                {won(data.cashflow.net)}
              </p>
            )}
          </section>

          <section className="settle-section" aria-labelledby="settle-ranks">
            <h2 id="settle-ranks">분류별 (큰 순)</h2>
            {summary?.categoryRanks?.length ? (
              <ol className="settle-ranks">
                {summary.categoryRanks.map((r) => (
                  <li key={r.category}>
                    {categoryLabel(r.category)} · {won(r.amount)}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="muted">이 기간 소비 분류 합계가 없습니다.</p>
            )}
          </section>

          <section className="settle-section" aria-labelledby="settle-flow">
            <h2 id="settle-flow">돈의 흐름 (세전)</h2>
            <p className="muted">
              급여 명세 기준 세전 → 세금·4대보험 → 고정·변동·저축 → 남은 돈. 통장 실수령만 보는 가계부와
              다릅니다.
            </p>
            <GrossFlowSvg flow={data.flow} />
            <p className="muted settle-raw">
              그림은 세전 − 원천(세금·국민연금·건보·고용보험) = 실수령으로 맞춘 값입니다.
              {data.pay.net !==
                (data.flow.nodes.find((n) => n.id === "net")?.amount ?? data.pay.net) && (
                <>
                  {" "}
                  프로필에 적어 둔 실수령은 {won(data.pay.net)}이라 그림과 다를 수 있습니다.
                </>
              )}
            </p>
          </section>

          <section className="settle-section" aria-labelledby="settle-anomaly">
            <h2 id="settle-anomaly">이상 지출</h2>
            {data.spendAnomaly.status === "ok" && data.spendAnomaly.flags.length > 0 ? (
              <ul>
                {data.spendAnomaly.flags.map((f) => (
                  <li key={f.category}>
                    {categoryLabel(f.category)} {won(f.monthTotal)} (이전 최대 {won(f.baselineMax)},{" "}
                    {f.baselineMonth})
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">
                {data.spendAnomaly.status === "insufficient"
                  ? "비교할 이전 달이 부족합니다."
                  : "표시할 이상 지출이 없습니다."}
              </p>
            )}
          </section>

          <section className="settle-section" aria-labelledby="settle-net">
            <h2 id="settle-net">순자산 (참고)</h2>
            <p>
              유동 {won(data.assets.liquid)} · 투자 {won(data.assets.invested)} · 부채{" "}
              {won(data.assets.debt)} · 순자산 <strong>{won(data.assets.net)}</strong>
            </p>
            <p className="muted">평가손익과 저축을 나눈 「변화 이유」는 이후 보강.</p>
          </section>

          <section className="settle-section" aria-labelledby="settle-upcoming">
            <h2 id="settle-upcoming">다가오는 것</h2>
            {data.upcoming.length ? (
              <ul>
                {data.upcoming.slice(0, 8).map((u) => (
                  <li key={`${u.kind}-${u.scheduledOn}-${u.title}`}>
                    {u.scheduledOn} · {u.title}
                    {u.amount != null ? ` · ${won(u.amount)}` : ""}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">다가오는 고정비·적금이 없습니다.</p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
