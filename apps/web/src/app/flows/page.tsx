"use client";

import { useMemo, useState } from "react";
import {
  FLOWS_DISCLAIMER,
  flowsCopyHasBannedPhrase,
  moneyFlowsEnabled,
} from "@finvesting/core";
import { trpc } from "@/lib/trpc";
import { useUiMode } from "@/lib/ui-mode";
import { DetailsMore } from "@/components/details-more";
import { DataTable, type DataTableCol } from "@/components/data-table";

function won(n: number) {
  return `${Math.round(n).toLocaleString("ko-KR")}원`;
}

function pct(n: number | null | undefined) {
  if (n == null || !Number.isFinite(n)) return "—";
  return `${(n * 100).toFixed(1)}%`;
}

function signedPct(n: number | null | undefined) {
  if (n == null || !Number.isFinite(n)) return "—";
  const s = n >= 0 ? "+" : "";
  return `${s}${(n * 100).toFixed(1)}%`;
}

type ThemeRow = {
  id: string;
  label: string;
  thisWeek: number;
  lastWeek: number;
  delta: number;
  exposureWeight: number | null;
  exposureValue: number;
  positions: number;
  missingQuotes: number;
};

type CompanyRow = {
  id: string;
  theme: string;
  symbol: string;
  name: string;
  industryCode: string;
  reason: string;
  periodReturn: number | null;
  marketCap: number | null;
};

export default function FlowsPage() {
  const mode = useUiMode();
  const business = mode === "business";
  const enabled = moneyFlowsEnabled({
    FEATURE_MONEY_FLOWS: process.env.FEATURE_MONEY_FLOWS,
    NEXT_PUBLIC_FEATURE_MONEY_FLOWS: process.env.NEXT_PUBLIC_FEATURE_MONEY_FLOWS,
  });
  const [period, setPeriod] = useState<"1m" | "3m">("1m");
  const q = trpc.flows.overview.useQuery(
    { period },
    { enabled },
  );

  const screenCopy = useMemo(() => {
    if (!q.data || q.data.status !== "ok") {
      return `돈의 흐름\n${FLOWS_DISCLAIMER}`;
    }
    const parts = [
      "돈의 흐름",
      ...q.data.themes.map((t) => `${t.label} ${t.sentence} 이번 주 ${t.thisWeekMentions}건`),
      FLOWS_DISCLAIMER,
    ];
    return parts.join("\n");
  }, [q.data]);

  const banned = flowsCopyHasBannedPhrase(screenCopy);

  if (!enabled) {
    return (
      <div className={business ? "erp wehago" : "card-page"}>
        <h1>돈의 흐름</h1>
        <p className="muted">이 기능은 꺼져 있습니다 (`FEATURE_MONEY_FLOWS=off`).</p>
      </div>
    );
  }

  if (q.isLoading) {
    return (
      <div className={business ? "erp wehago" : "card-page"}>
        <h1>돈의 흐름</h1>
        <p className="muted">불러오는 중…</p>
      </div>
    );
  }

  if (q.error) {
    return (
      <div className={business ? "erp wehago" : "card-page"}>
        <h1>돈의 흐름</h1>
        <p className="warn">오류: {q.error.message}</p>
      </div>
    );
  }

  if (!q.data || q.data.status === "disabled") {
    return (
      <div className={business ? "erp wehago" : "card-page"}>
        <h1>돈의 흐름</h1>
        <p className="muted">이 기능은 꺼져 있습니다.</p>
      </div>
    );
  }

  const data = q.data;

  const themeRows: ThemeRow[] = data.themes.map((t) => ({
    id: t.id,
    label: t.label,
    thisWeek: t.thisWeekMentions,
    lastWeek: t.lastWeekMentions,
    delta: t.mentionDelta,
    exposureWeight: t.exposure.weight,
    exposureValue: t.exposure.marketValue,
    positions: t.exposure.positionCount,
    missingQuotes: t.exposure.missingQuoteCount,
  }));

  const companyRows: CompanyRow[] = data.themes.flatMap((t) =>
    t.companies.map((c) => ({
      id: `${t.id}-${c.instrumentId}`,
      theme: t.label,
      symbol: c.symbol,
      name: c.name,
      industryCode: c.industryCode ?? "—",
      reason: c.reason,
      periodReturn: c.periodReturn,
      marketCap: c.marketCap,
    })),
  );

  const themeCols: DataTableCol<ThemeRow>[] = [
    { key: "label", title: "테마" },
    { key: "thisWeek", title: "이번 주", numeric: true },
    { key: "lastWeek", title: "지난 주", numeric: true },
    {
      key: "delta",
      title: "증감",
      numeric: true,
      format: (v) => {
        const n = Number(v);
        return `${n >= 0 ? "+" : ""}${n}`;
      },
    },
    {
      key: "exposureWeight",
      title: "내 노출",
      numeric: true,
      format: (v) => pct(v as number | null),
    },
    {
      key: "exposureValue",
      title: "평가액",
      numeric: true,
      csv: "int",
      format: (v) => won(Number(v) || 0),
    },
  ];

  const companyCols: DataTableCol<CompanyRow>[] = [
    { key: "theme", title: "테마" },
    { key: "symbol", title: "코드" },
    { key: "name", title: "이름" },
    { key: "industryCode", title: "업종" },
    { key: "reason", title: "근거" },
    {
      key: "periodReturn",
      title: "기간 등락",
      numeric: true,
      format: (v) => signedPct(v as number | null),
      cellClass: (v) => {
        const n = v as number | null;
        if (n == null) return undefined;
        return n > 0 ? "up" : n < 0 ? "down" : "flat";
      },
    },
  ];

  return (
    <div className={business ? "erp wehago flows-page" : "card-page flows-page"}>
      <header className="flows-header">
        <div>
          <h1>돈의 흐름</h1>
          <p className="muted">
            반도체·전력·인프라 테마의 기사 수와 저장된 시세, 내 보유 노출을 모읍니다.
            {data.hasOverlap ? " 한 종목이 여러 테마에 들어가면 각 테마에 전액으로 잡혀 겹침이 있습니다." : ""}
          </p>
        </div>
        <div className="row">
          <button type="button" className={period === "1m" ? "on" : ""} onClick={() => setPeriod("1m")} aria-pressed={period === "1m"}>
            1개월
          </button>
          <button type="button" className={period === "3m" ? "on" : ""} onClick={() => setPeriod("3m")} aria-pressed={period === "3m"}>
            3개월
          </button>
        </div>
      </header>

      {banned && (
        <p className="warn" role="alert">
          화면 문구에 금지 단어「{banned}」가 있습니다.
        </p>
      )}

      {!business && (
        <div className="flows-cards">
          {data.themes.map((t) => (
            <section key={t.id} className="card flows-card">
              <h2>{t.label}</h2>
              <p className="flows-big">{t.thisWeekMentions}건</p>
              <p className="muted">
                지난주 대비 {t.mentionDelta >= 0 ? "+" : ""}
                {t.mentionDelta}건 · 내 노출 {pct(t.exposure.weight)}
              </p>
              <p>{t.sentence}</p>
            </section>
          ))}
        </div>
      )}

      {business && (
        <>
          <h2>테마별 주간 언급</h2>
          <DataTable storageKey="flows-themes" columns={themeCols} rows={themeRows} />
          <h2>구성 기업</h2>
          <DataTable storageKey="flows-companies" columns={companyCols} rows={companyRows} />
        </>
      )}

      <DetailsMore storageKey="flows-details">
        {!business && (
          <>
            <h3>구성 기업</h3>
            <ul className="flows-company-list">
              {companyRows.slice(0, 30).map((c) => (
                <li key={c.id}>
                  <strong>
                    {c.theme} · {c.symbol}
                  </strong>{" "}
                  {c.name}
                  <span className="muted">
                    {" "}
                    · {c.reason} · 등락 {signedPct(c.periodReturn)}
                  </span>
                </li>
              ))}
            </ul>
            <h3>최근 기사</h3>
            <ul className="flows-article-list">
              {data.themes.flatMap((t) =>
                t.articles.map((a) => (
                  <li key={`${t.id}-${a.id}`}>
                    <span className="muted">[{t.label}]</span>{" "}
                    {a.url ? (
                      <a href={a.url} target="_blank" rel="noreferrer">
                        {a.title}
                      </a>
                    ) : (
                      a.title
                    )}
                    <span className="muted">
                      {" "}
                      · {a.publisher ?? "—"} · {a.publishedAt?.slice(0, 10) ?? "—"}
                    </span>
                  </li>
                )),
              )}
            </ul>
          </>
        )}
        {business && (
          <>
            <h3>최근 기사</h3>
            <ul className="flows-article-list">
              {data.themes.flatMap((t) =>
                t.articles.map((a) => (
                  <li key={`${t.id}-${a.id}`}>
                    <span className="muted">[{t.label}]</span>{" "}
                    {a.url ? (
                      <a href={a.url} target="_blank" rel="noreferrer">
                        {a.title}
                      </a>
                    ) : (
                      a.title
                    )}
                    <span className="muted">
                      {" "}
                      · {a.publisher ?? "—"} · {a.publishedAt?.slice(0, 10) ?? "—"}
                    </span>
                  </li>
                )),
              )}
            </ul>
          </>
        )}
        <h3>오피니언 언급</h3>
        <ul className="flows-article-list">
          {data.themes.every((t) => t.opinions.length === 0) && (
            <li className="muted">이 기간 오피니언·칼럼 매칭이 없습니다.</li>
          )}
          {data.themes.flatMap((t) =>
            t.opinions.map((a) => (
              <li key={`op-${t.id}-${a.id}`}>
                <span className="muted">[{t.label} · {a.source}]</span>{" "}
                {a.url ? (
                  <a href={a.url} target="_blank" rel="noreferrer">
                    {a.title}
                  </a>
                ) : (
                  a.title
                )}
              </li>
            )),
          )}
        </ul>
      </DetailsMore>

      <p className="flows-disclaimer muted">{FLOWS_DISCLAIMER}</p>
    </div>
  );
}
