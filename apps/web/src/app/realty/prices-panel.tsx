"use client";
import { useMemo, useState } from "react";
import { useUiMode } from "@/lib/ui-mode";
import { EASY } from "@/lib/easy-terms";
import { REALTY_LOAD_FAIL } from "@finvesting/core";
import { RealtyLoanChart, RealtyMomBars } from "./spark";

type PricePoint = { date: string; value: number };
type PriceSeries = {
  id: string;
  code: string;
  label: string;
  kind: "sale" | "jeonse" | "rent";
  region: string;
  regionLabel?: string;
  regionGroup?: "summary" | "metro";
  source: "kb" | "reb";
  asOf: string | null;
  latest: number | null;
  mom: number | null;
  yoy: number | null;
  tone: "up" | "down" | "flat";
  series: PricePoint[];
  momSeries: PricePoint[];
};

type PricesData = {
  status: "ok" | "empty" | "unavailable";
  rebAsOf: string | null;
  kbAsOf: string | null;
  unitNote: string;
  sourceTitle: string;
  regions: { id: string; label: string; group: "summary" | "metro" }[];
  kinds: { id: "sale" | "jeonse" | "rent"; label: string }[];
  kb: PriceSeries[];
  kbBasePeriod: string | null;
  kbBaseNote: string;
  verifiedNote: string | null;
  reb: PriceSeries[];
  rebByKind: {
    sale: PriceSeries[];
    jeonse: PriceSeries[];
    rent: PriceSeries[];
  };
  monthlyRent: { status: "ok" | "empty" | "unavailable"; note: string };
} | undefined;

const pct = (n: number | null) => {
  if (n == null || !Number.isFinite(n)) return "—";
  const s = (n * 100).toFixed(2);
  if (Number(s) === 0) return "0.00%";
  return `${n > 0 ? "+" : ""}${s}%`;
};

const idx = (n: number | null) =>
  n == null || !Number.isFinite(n) ? "—" : n.toLocaleString("ko-KR", { maximumFractionDigits: 2 });

function toneClass(tone: PriceSeries["tone"]) {
  if (tone === "up") return "up";
  if (tone === "down") return "down";
  return "flat";
}

function trendWord(tone: PriceSeries["tone"]) {
  if (tone === "up") return "상승";
  if (tone === "down") return "하락";
  return "보합";
}

export function RealtyPricesPanel({
  data,
  loading,
}: {
  data: PricesData;
  loading?: boolean;
}) {
  const personal = useUiMode() === "personal";
  const [kind, setKind] = useState<"sale" | "jeonse" | "rent">("sale");
  const [group, setGroup] = useState<"summary" | "metro">("metro");
  const [regionId, setRegionId] = useState("seoul");

  const rows = useMemo(() => {
    if (!data?.rebByKind) return [];
    return (data.rebByKind[kind] ?? []).filter((s) => (s.regionGroup ?? "metro") === group);
  }, [data, kind, group]);

  const selected = useMemo(() => {
    return rows.find((s) => s.region === regionId) ?? rows[0] ?? null;
  }, [regionId, rows]);

  if (loading) {
    return <p className="muted" style={{ margin: 0 }}>집값·전세·월세 지수를 불러오는 중…</p>;
  }
  if (!data || data.status === "unavailable") {
    return <p className="muted" style={{ margin: 0 }}>{personal ? REALTY_LOAD_FAIL : "집값 지수: DB 연결 불가. 숫자를 만들지 않습니다."}</p>;
  }
  if (data.status === "empty") {
    return (
      <p className="muted" style={{ margin: 0 }}>
        저장된 주택가격지수가 없습니다. worker ECOS 수집을 확인하세요.
      </p>
    );
  }

  const rawKind = data.kinds.find((k) => k.id === kind)?.label ?? kind;
  const kindLabel = personal && kind === "sale" ? EASY.salePrice : rawKind;
  const displayLabel = (label: string) => (personal ? label.replaceAll("매매", EASY.salePrice) : label);
  const rebMonth = data.rebAsOf?.slice(0, 7) ?? null;
  const kbMonth = data.kbAsOf?.slice(0, 7) ?? null;

  return (
    <div className="realty-prices">
      <p className="muted" style={{ margin: "0 0 12px", fontSize: 13 }}>
        {data.sourceTitle}
        {` · 부동산원 기준 ${rebMonth ?? "데이터 없음"}`}
        {" · "}
        {data.unitNote}
      </p>
      {rebMonth && kbMonth && rebMonth !== kbMonth && (
        <p className="muted" style={{ margin: "-6px 0 12px", fontSize: 12 }}>
          광역 표는 {rebMonth}까지, KB 참고는 {kbMonth}까지
        </p>
      )}

      <div className="realty-price-filters" role="tablist" aria-label={personal ? "집값·전세·월세" : "매매·전세·월세"}>
        {data.kinds.map((k) => (
          <button
            key={k.id}
            type="button"
            className={kind === k.id ? "on" : ""}
            onClick={() => setKind(k.id)}
          >
            {personal && k.id === "sale" ? EASY.salePrice : k.label}
          </button>
        ))}
      </div>

      <div className="realty-price-filters" role="tablist" aria-label="권역 구분">
        <button type="button" className={group === "summary" ? "on" : ""} onClick={() => setGroup("summary")}>
          전국·권역
        </button>
        <button type="button" className={group === "metro" ? "on" : ""} onClick={() => setGroup("metro")}>
          광역시도
        </button>
      </div>

      <div className="realty-price-layout">
        <div className="realty-price-rank">
          <h4>아파트 {kindLabel} · 전월비 순위</h4>
          {rows.length === 0 ? (
            <p className="muted" style={{ margin: 0 }}>이 구간에 저장된 지수가 없습니다.</p>
          ) : (
            <div className="table-wrap">
              <table className="erp-grid realty-price-table">
                <thead>
                  <tr>
                    <th>지역</th>
                    <th className="num">지수</th>
                    <th className="num">전월</th>
                    <th className="num">전년</th>
                    <th>추세</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((s) => (
                    <tr
                      key={s.id}
                      className={selected?.id === s.id ? "on" : ""}
                      onClick={() => setRegionId(s.region)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setRegionId(s.region);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      aria-pressed={selected?.id === s.id}
                    >
                      <td>{s.regionLabel ?? s.label}</td>
                      <td className="num">{idx(s.latest)}</td>
                      <td className={`num ${toneClass(s.tone)}`}>{pct(s.mom)}</td>
                      <td className="num">{pct(s.yoy)}</td>
                      <td className={toneClass(s.tone)}>{trendWord(s.tone)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="realty-price-detail">
          {selected ? (
            <>
              <div className={`realty-price-kpi ${toneClass(selected.tone)}`}>
                <div className="k">{displayLabel(selected.label)}</div>
                <div className="v">{idx(selected.latest)}</div>
                <div className={`trend ${toneClass(selected.tone)}`}>
                  전월 {pct(selected.mom)} · {trendWord(selected.tone)}
                </div>
                <div className="sub">
                  전년 동월 {pct(selected.yoy)}
                  {selected.asOf ? ` · ${selected.asOf.slice(0, 7)}` : ""}
                </div>
              </div>
              <div className="realty-price-chart-card">
                <h4>{displayLabel(selected.label)} 추이</h4>
                <RealtyLoanChart
                  points={selected.series}
                  caption={`${displayLabel(selected.label)} · 지수`}
                  tone={selected.tone === "flat" ? "balance" : selected.tone}
                />
                <h4 className="mom-title">전월 대비 등락</h4>
                <RealtyMomBars
                  points={selected.momSeries.slice(-18)}
                  caption={`${displayLabel(selected.label)} · 전월비`}
                />
              </div>
            </>
          ) : (
            <p className="muted">지역을 고르면 추이 그래프가 열립니다.</p>
          )}
        </div>
      </div>

      <details className="realty-price-kb">
        <summary>참고 · KB 전국·서울 (ECOS 별도 표 · 기준 {kbMonth ?? "데이터 없음"})</summary>
        <p className="muted" style={{ margin: "8px 0 0", fontSize: 12 }} title={data.kbBaseNote}>
          KB 지수 기준시점: {data.kbBasePeriod ? `${data.kbBasePeriod}=100` : "데이터 없음"}
        </p>
        <div className="realty-price-kpis" style={{ marginTop: 10 }}>
          {data.kb.map((s) => (
            <article key={s.id} className={`realty-price-kpi ${toneClass(s.tone)}`}>
              <div className="k">{s.label}</div>
              <div className="v">{idx(s.latest)}</div>
              <div className={`trend ${toneClass(s.tone)}`}>
                전월 {pct(s.mom)} · {trendWord(s.tone)}
              </div>
              <div className="sub">전년 동월 {pct(s.yoy)} · 기준월 {s.asOf ? s.asOf.slice(0, 7) : "데이터 없음"}</div>
            </article>
          ))}
        </div>
        {data.verifiedNote && (
          <p className="muted" style={{ margin: "8px 0 0", fontSize: 11 }}>확인 근거: {data.verifiedNote}</p>
        )}
      </details>

      {kind === "rent" && data.monthlyRent.status !== "ok" && (
        <p className="muted" style={{ margin: 0, fontSize: 13 }}>{data.monthlyRent.note}</p>
      )}
    </div>
  );
}
