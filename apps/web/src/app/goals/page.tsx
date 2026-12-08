"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc";
import { useUiMode } from "@/lib/ui-mode";

function won(n: number) {
  return `${Math.round(n).toLocaleString("ko-KR")}원`;
}

function pct(ratio: number | null) {
  if (ratio == null) return "—";
  if (ratio >= 1) return "100%";
  return `${Math.floor(ratio * 100)}%`;
}

function barPct(ratio: number | null) {
  if (ratio == null || ratio <= 0) return "0%";
  if (ratio >= 1) return "100%";
  return `${Math.max(1, Math.floor(ratio * 100))}%`;
}

function etaText(months: number | null) {
  if (months == null) return "속도 데이터 없음(원장 저축·상환 합)";
  if (months === 0) return "목표 도달";
  return `지금 속도면 약 ${months}개월`;
}

function emergencyEta(
  status: "ok" | "empty" | undefined,
  months: number | null | undefined,
) {
  if (status === "empty") return "프로필에서 비상금 목표를 정하세요";
  return etaText(months ?? null);
}

function debtRowEta(d: {
  fxMissing: boolean;
  linkedRepay: boolean;
  progress: { monthsToHit: number | null };
}) {
  if (d.fxMissing) return "환율 없음";
  if (!d.linkedRepay) return "계좌별 상환 기록 없음";
  return etaText(d.progress.monthsToHit);
}

export default function GoalsPage() {
  const mode = useUiMode();
  const business = mode === "business";
  const { data, isLoading, error } = trpc.goals.overview.useQuery();

  const emergency = data?.emergency;
  const barWidth = barPct(emergency?.ratio ?? null);

  return (
    <div className={business ? "erp wehago goals-page" : "card-page goals-page"}>
      <header className="goals-header">
        <div>
          <h1>{business ? "목표" : "모으기·갚기 목표"}</h1>
          <p className="muted">
            비상금은 프로필 개월×고정비, 갚기는 대출 계좌 잔액입니다. 도달 시기는 원장 최근{" "}
            {data?.paceMonths ?? 3}개월(완료된 달) 속도만 쓰고 수익률은 가정하지 않습니다.
          </p>
        </div>
      </header>

      {isLoading && <p className="muted">불러오는 중…</p>}
      {error && <p className="warn">목표를 불러오지 못했습니다.</p>}

      {data && (
        <div className="goals-grid">
          <section className="goals-card" aria-labelledby="goal-emergency">
            <h2 id="goal-emergency">비상금 (모으기)</h2>
            <p className="muted">
              목표 {emergency?.emergencyFundMonths ?? "—"}개월 × 고정비{" "}
              {won(emergency?.monthlyFixedCost ?? 0)} = {won(emergency?.targetAmount ?? 0)}
            </p>
            <div
              className="goals-bar"
              role="progressbar"
              aria-valuenow={Math.round((emergency?.ratio ?? 0) * 100)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="goals-bar-fill" style={{ width: barWidth }} />
            </div>
            <ul className="goals-stats">
              <li>현재 유동 {won(emergency?.liquidAssets ?? 0)}</li>
              <li>진행 {pct(emergency?.ratio ?? null)}</li>
              <li>남은 금액 {won(emergency?.remaining ?? 0)}</li>
              <li>
                저축 월평균 {won(data.savePace)} ·{" "}
                {emergencyEta(emergency?.status, emergency?.monthsToHit)}
              </li>
            </ul>
            <p className="goals-links">
              <Link href={data.hrefs.profile}>프로필에서 비상금 개월·고정비</Link>
            </p>
          </section>

          <section className="goals-card" aria-labelledby="goal-debt">
            <h2 id="goal-debt">대출 갚기</h2>
            {data.debts.length === 0 ? (
              <p className="muted">등록된 대출 계좌가 없습니다.</p>
            ) : (
              <>
                <p className="muted">
                  합계 잔액 {won(data.debtTotal.currentAmount)} · 상환 월평균 {won(data.repayPace)} ·{" "}
                  {etaText(data.debtTotal.monthsToHit)}
                </p>
                <ul className="goals-debt-list">
                  {data.debts.map((d) => (
                    <li key={d.accountId}>
                      <strong>{d.name}</strong>
                      <span>{d.fxMissing ? "—" : won(d.progress.currentAmount)}</span>
                      <span className="muted">{debtRowEta(d)}</span>
                    </li>
                  ))}
                </ul>
                <p className="muted">
                  상환액에 이자가 들어 있으면 실제 기간은 더 깁니다.
                </p>
              </>
            )}
            <p className="goals-links">
              <Link href={data.hrefs.accounts}>계좌에서 대출 잔액</Link>
            </p>
          </section>
        </div>
      )}
    </div>
  );
}
