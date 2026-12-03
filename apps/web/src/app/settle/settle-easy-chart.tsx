"use client";

import { formatEasyWon, formatExactWon, type SettleLine, type SettleVsPrev } from "@finvesting/core";
import { EASY } from "@/lib/easy-terms";

type Part = {
  id: "spent" | "save" | "remain";
  label: string;
  amount: number;
};

/** 조각 % 합이 100이 되도록 큰 조각부터 보정 */
function pctParts(parts: Part[], whole: number): Record<string, number> {
  if (whole <= 0) return Object.fromEntries(parts.map((p) => [p.id, 0]));
  const raw = parts.map((p) => ({
    id: p.id,
    exact: (Math.max(0, p.amount) / whole) * 100,
  }));
  const floored = raw.map((r) => ({ ...r, n: Math.floor(r.exact) }));
  let rest = 100 - floored.reduce((s, r) => s + r.n, 0);
  const byFrac = [...floored].sort((a, b) => (b.exact - b.n) - (a.exact - a.n));
  for (const row of byFrac) {
    if (rest <= 0) break;
    if (row.exact <= 0) continue;
    row.n += 1;
    rest -= 1;
  }
  return Object.fromEntries(floored.map((r) => [r.id, r.n]));
}

/**
 * 일반 모드용. 들어온 돈을 쓴/저축·투자/남은으로 나눈 도넛.
 * 남은 돈이 마이너스면 쓴+저축만 그리고(합 100%), 마이너스는 글로 표시.
 */
export function SettleEasyChart({
  line,
  vsPrev,
}: {
  line: SettleLine;
  vsPrev: SettleVsPrev | null;
}) {
  const spent = Math.max(0, line.spent);
  const save = Math.max(0, line.savingAndInvest);
  const remainPos = Math.max(0, line.remaining);
  const deficit = line.remaining < 0;

  const parts: Part[] = deficit
    ? [
        { id: "spent", label: EASY.spent, amount: spent },
        { id: "save", label: EASY.savingInvest, amount: save },
      ]
    : [
        { id: "spent", label: EASY.spent, amount: spent },
        { id: "save", label: EASY.savingInvest, amount: save },
        { id: "remain", label: EASY.remaining, amount: remainPos },
      ];

  const partsSum = parts.reduce((a, p) => a + p.amount, 0);
  // 마이너스 달: 수입이 아니라 나간 합을 100%로. 플러스 달: 조각 합(수입과 같아야 함).
  const whole = partsSum;
  const empty = whole <= 0;
  const shares = pctParts(parts, whole);

  const r = 42;
  const circ = 2 * Math.PI * r;
  let acc = 0;

  return (
    <div className="settle-easy-chart">
      <p className="settle-easy-chart-caption muted">
        {empty
          ? "이 기간 원장에 나눌 금액이 없어 그림을 그리지 않습니다."
          : deficit
            ? `${EASY.spent}과 ${EASY.savingInvest} 합을 100%로 그립니다. ${EASY.remaining}은 아래에 따로 적습니다.`
            : line.income > 0
              ? `${EASY.income}을 쓴 돈·저축·남은 돈으로 나눈 비중입니다.`
              : `이 기간 ${EASY.income} 기록이 없어, 나간·저축·남은 합으로 비중을 그립니다.`}
      </p>

      {empty ? null : (
        <div className="settle-easy-chart-body">
          <svg
            className="settle-easy-donut"
            viewBox="0 0 120 120"
            width="148"
            height="148"
            role="img"
            aria-label={`${EASY.income} ${formatEasyWon(line.income)}, ${EASY.spent} ${formatEasyWon(line.spent)}, ${EASY.savingInvest} ${formatEasyWon(line.savingAndInvest)}, ${EASY.remaining} ${formatEasyWon(line.remaining)}`}
          >
            {parts.map((p) => {
              const frac = whole > 0 ? p.amount / whole : 0;
              if (frac <= 0) return null;
              const dash = frac * circ;
              const rot = (acc / whole) * 360 - 90;
              acc += p.amount;
              return (
                <circle
                  key={p.id}
                  className={`settle-easy-slice settle-easy-slice-${p.id}`}
                  cx="60"
                  cy="60"
                  r={r}
                  fill="none"
                  strokeWidth="16"
                  strokeDasharray={`${dash} ${circ - dash}`}
                  transform={`rotate(${rot} 60 60)`}
                />
              );
            })}
            <circle cx="60" cy="60" r="33" className="settle-easy-donut-hole" />
            <text x="60" y="56" textAnchor="middle" className="settle-easy-donut-k">
              {deficit ? "나간 합" : EASY.income}
            </text>
            <text x="60" y="74" textAnchor="middle" className="settle-easy-donut-v">
              {formatEasyWon(deficit ? whole : line.income)}
            </text>
          </svg>

          <ul className="settle-easy-legend">
            {parts.filter((p) => p.amount > 0).map((p) => (
              <li key={p.id}>
                <span className={`settle-easy-swatch settle-easy-slice-${p.id}`} aria-hidden />
                <span className="settle-easy-legend-label">{p.label}</span>
                <span className="settle-easy-legend-pct">{shares[p.id] ?? 0}%</span>
                <span className="settle-easy-legend-amt" title={formatExactWon(p.amount)}>
                  {formatEasyWon(p.amount)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {deficit && (
        <p className="settle-easy-neg down">
          {EASY.remaining}{" "}
          <span title={formatExactWon(line.remaining)}>{formatEasyWon(line.remaining)}</span>
          {" "}(수입보다 쓴 돈·저축이 큼). 도넛에는 넣지 않았습니다.
        </p>
      )}

      {vsPrev && !empty && (
        <div className="settle-easy-vs" aria-label="전월 대비">
          <VsChip label={EASY.income} delta={vsPrev.incomeDelta} />
          <VsChip label={EASY.spent} delta={vsPrev.spentDelta} />
          <VsChip label={EASY.remaining} delta={vsPrev.remainingDelta} />
        </div>
      )}
    </div>
  );
}

function VsChip({ label, delta }: { label: string; delta: number }) {
  const tone = delta > 0 ? "up" : delta < 0 ? "down" : "flat";
  const sign = delta > 0 ? "+" : "";
  return (
    <div className={`settle-easy-vs-chip ${tone}`}>
      <span className="k">{label} 전월 대비</span>
      <span className="v" title={formatExactWon(delta)}>
        {sign}
        {formatEasyWon(delta)}
      </span>
    </div>
  );
}
