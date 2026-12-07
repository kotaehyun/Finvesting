"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatEasyWon, formatExactWon, pnlTone, signedWon } from "@finvesting/core";
import { trpc } from "@/lib/trpc";
import { useUiMode } from "@/lib/ui-mode";
import { categoryLabel } from "@/lib/categories";
import { EASY } from "@/lib/easy-terms";
import { DetailsMore } from "@/components/details-more";
import { DataTable } from "@/components/data-table";
import { GrossFlowSvg } from "./gross-flow-svg";
import { SettleEasyChart } from "./settle-easy-chart";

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

const wonOrDash = (v: unknown) => (v == null ? "—" : won(Number(v)));
const rateOrDash = (v: unknown) => {
  if (v == null || typeof v !== "number") return "—";
  return `${v >= 0 ? "+" : ""}${(v * 100).toFixed(1)}%`;
};

const SETTLE_CAT_COLS = [
  { key: "label", title: "분류", sortable: true },
  { key: "current", title: "당월", sortable: true, numeric: true, csv: "int" as const, format: wonOrDash },
  { key: "prev", title: "전월", sortable: true, numeric: true, csv: "int" as const, format: wonOrDash },
  { key: "yearAgo", title: "전년동월", sortable: true, numeric: true, csv: "int" as const, format: wonOrDash },
  {
    key: "delta",
    title: "증감",
    sortable: true,
    numeric: true,
    csv: "int" as const,
    format: (v: unknown) => (v == null ? "—" : signedWon(Number(v))),
    cellClass: (v: unknown) => (v == null ? undefined : pnlTone(Number(v))),
  },
  {
    key: "deltaRate",
    title: "증감률",
    sortable: true,
    numeric: true,
    format: rateOrDash,
    cellClass: (v: unknown) => (v == null ? undefined : pnlTone(Number(v))),
  },
  { key: "count", title: "건수", sortable: true, numeric: true, csv: "int" as const },
];

export default function SettlePage() {
  const mode = useUiMode();
  const business = mode === "business";
  const router = useRouter();
  const [month, setMonth] = useState(currentMonth);
  const [period, setPeriod] = useState<"month" | "year">("month");

  const { data, isLoading, error } = trpc.settle.report.useQuery({ month, period });

  const yearOptions = useMemo(() => {
    const y = Number(month.slice(0, 4));
    return [y, y - 1];
  }, [month]);

  const summary = data?.summary;
  const line = summary?.line;
  const topRanks = (summary?.categoryRanks ?? []).slice(0, 5);
  const spentForShare = Math.max(line?.spent ?? 0, topRanks.reduce((s, r) => s + r.amount, 0), 1);

  const bizCatRows = useMemo(() => {
    const list = data?.categoryCompare ?? [];
    return list.map((r) => ({
      id: r.category,
      label: categoryLabel(r.category),
      current: r.current,
      prev: r.prev,
      yearAgo: r.yearAgo,
      delta: r.delta,
      deltaRate: r.deltaRate,
      count: r.count,
    }));
  }, [data?.categoryCompare]);

  const bizCatFooter = useMemo(() => {
    if (!bizCatRows.length) return null;
    return {
      label: "합계(당월)",
      current: bizCatRows.reduce((s, r) => s + r.current, 0),
      count: bizCatRows.reduce((s, r) => s + r.count, 0),
    };
  }, [bizCatRows]);

  return (
    <div className={business ? "erp wehago settle-page" : "card-page settle-page settle-personal"}>
      <header className="settle-header">
        <div>
          <h1>{period === "year" ? `${month.slice(0, 4)}년 결산` : business ? "결산" : "이번 달 결산"}</h1>
          <p className="muted">
            {business
              ? "원장 숫자만으로 들어온 돈·나간 돈·남은 돈을 모은 화면입니다. 외부 평균 비교는 없습니다."
              : `${EASY.income}·${EASY.spent}·${EASY.remaining}을 원장 숫자로만 모읍니다.`}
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

      {data && !business && (
        <>
          <section className="settle-summary" aria-label="한 줄 요약">
            <div className="settle-formula" role="group" aria-label="이번 달 돈 계산">
              <div className="settle-formula-tile in">
                <span className="k">{EASY.income}</span>
                <span className="v" title={formatExactWon(line?.income ?? 0)}>
                  {formatEasyWon(line?.income ?? 0)}
                </span>
              </div>
              <span className="settle-formula-op" aria-hidden>−</span>
              <div className="settle-formula-tile out">
                <span className="k">{EASY.spent}</span>
                <span className="v" title={formatExactWon(line?.spent ?? 0)}>
                  {formatEasyWon(line?.spent ?? 0)}
                </span>
              </div>
              <span className="settle-formula-op" aria-hidden>−</span>
              <div className="settle-formula-tile save">
                <span className="k">{EASY.savingInvest}</span>
                <span className="v" title={formatExactWon(line?.savingAndInvest ?? 0)}>
                  {formatEasyWon(line?.savingAndInvest ?? 0)}
                </span>
              </div>
              <span className="settle-formula-op eq" aria-hidden>=</span>
              <div className="settle-formula-tile remain">
                <span className="k">{EASY.remaining}</span>
                <span className="v">{formatEasyWon(line?.remaining ?? 0)}</span>
                <span className="muted settle-formula-exact">
                  {formatExactWon(line?.remaining ?? 0)}
                </span>
              </div>
            </div>
            <p className="muted settle-formula-hint">
              위 숫자는 「약」 반올림입니다. {EASY.remaining}만 정확한 원을 아래에 적습니다. 통장
              잔액과 다를 수 있습니다.
            </p>
            {line && (
              <SettleEasyChart line={line} vsPrev={summary?.vsPrev ?? null} />
            )}
          </section>

          <DetailsMore storageKey="settle">
            <section className="settle-section" aria-labelledby="settle-ranks">
              <h2 id="settle-ranks">쓴 돈 분류 (상위 5)</h2>
              <p className="muted settle-section-desc">
                {EASY.spent} 전체에서 차지하는 비중입니다.
              </p>
              {topRanks.length ? (
                <ul className="settle-rank-bars">
                  {topRanks.map((r) => {
                    const share = Math.round((r.amount / spentForShare) * 100);
                    return (
                      <li key={r.category}>
                        <span>{categoryLabel(r.category)}</span>
                        <span className="bar-track" aria-hidden>
                          <span className="bar-fill" style={{ width: `${Math.min(100, (r.amount / spentForShare) * 100)}%` }} />
                        </span>
                        <span className="settle-rank-meta">
                          <span className="settle-rank-pct">{share}%</span>
                          <span title={formatExactWon(r.amount)}>{formatEasyWon(r.amount)}</span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="muted">이 기간 소비 분류 합계가 없습니다.</p>
              )}
            </section>

            <section className="settle-section" aria-labelledby="settle-flow">
              <h2 id="settle-flow">돈의 흐름 (세전)</h2>
              <p className="muted">급여 → 세금·4대보험 → 고정·변동·저축 → {EASY.remaining}.</p>
              <GrossFlowSvg flow={data.flow} />
            </section>

            <section className="settle-section" aria-labelledby="settle-anomaly">
              <h2 id="settle-anomaly">이상 지출</h2>
              {data.spendAnomaly.status === "ok" && data.spendAnomaly.flags.length > 0 ? (
                <ul>
                  {data.spendAnomaly.flags.map((f) => (
                    <li key={f.category}>
                      {categoryLabel(f.category)} {formatEasyWon(f.monthTotal)} (이전 최대{" "}
                      {formatEasyWon(f.baselineMax)}, {f.baselineMonth})
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">표시할 이상 지출이 없습니다.</p>
              )}
            </section>

            <section className="settle-section" aria-labelledby="settle-net">
              <h2 id="settle-net">{EASY.netWorth} (참고)</h2>
              <p>
                {EASY.liquid} {formatEasyWon(data.assets.liquid)} · {EASY.invested}{" "}
                {formatEasyWon(data.assets.invested)} · {EASY.debt} {formatEasyWon(data.assets.debt)} ·{" "}
                {EASY.netWorth}{" "}
                <strong title={formatExactWon(data.assets.net)}>{formatEasyWon(data.assets.net)}</strong>
              </p>
            </section>

            <section className="settle-section" aria-labelledby="settle-upcoming">
              <h2 id="settle-upcoming">{EASY.upcoming}</h2>
              {data.upcoming.length ? (
                <ul>
                  {data.upcoming.slice(0, 8).map((u) => (
                    <li key={`${u.kind}-${u.scheduledOn}-${u.title}`}>
                      {u.scheduledOn} · {u.title}
                      {u.amount != null ? ` · ${formatEasyWon(u.amount)}` : ""}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">다가오는 고정비·적금이 없습니다.</p>
              )}
            </section>
          </DetailsMore>
        </>
      )}

      {data && business && (
        <>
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
          </section>

          {period === "month" && (
            <section className="settle-section" aria-labelledby="settle-ranks">
              <h2 id="settle-ranks">분류별 당월·전월·전년동월</h2>
              <p className="muted">건수 Enter·더블클릭 → 거래 흐름(해당 월·분류).</p>
              <DataTable
                storageKey="settle-cat"
                columns={SETTLE_CAT_COLS}
                rows={bizCatRows}
                footer={bizCatFooter}
                onRowOpen={(row) => {
                  router.push(`/timeline?month=${encodeURIComponent(month)}&category=${encodeURIComponent(row.id)}`);
                }}
              />
            </section>
          )}

          <section className="settle-section" aria-labelledby="settle-flow">
            <h2 id="settle-flow">돈의 흐름 (세전)</h2>
            <p className="muted">
              {period === "year"
                ? "선택한 해의 급여·원장 합으로 세전 → 세금·4대보험 → 고정·변동·저축 → 남은 돈을 그립니다."
                : "급여 명세(있으면) 또는 프로필 급여 기준 세전 → 세금·4대보험 → 고정·변동·저축 → 남은 돈."}{" "}
              통장 실수령만 보는 가계부와 다릅니다.
            </p>
            <GrossFlowSvg flow={data.flow} />
            <p className="muted" style={{ marginTop: 8 }}>
              출처: 원장·급여 명세 · 기준 {data.ledgerAsOf ?? month}
            </p>
            {data.flow.status === "ok" &&
              data.pay.net !==
                (data.flow.nodes.find((n) => n.id === "net")?.amount ?? data.pay.net) && (
                <p className="muted">
                  프로필에 적어 둔 실수령은 {won(data.pay.net)}이라 그림과 다를 수 있습니다.
                </p>
              )}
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
