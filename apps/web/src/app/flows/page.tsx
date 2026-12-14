"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  FLOWS_DISCLAIMER,
  FLOWS_HOME_NOTE,
  THEME_GROUP_HINT,
  THEME_GROUP_LABEL,
  flowsCopyHasBannedPhrase,
  moneyFlowsEnabled,
  outsideCompanyPicks,
  outsideCompanyPicksLine,
  parseThemeKeywords,
  quoteStaleItemsMessage,
  type ThemeGroup,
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

function deltaTone(n: number): "up" | "down" | "flat" {
  if (n > 0) return "up";
  if (n < 0) return "down";
  return "flat";
}

function themeClass(id: string): string {
  switch (id) {
    case "semiconductor":
    case "internet":
    case "infra":
      return "flows-theme-a";
    case "battery":
    case "auto":
    case "power":
      return "flows-theme-b";
    case "bio":
    case "finance":
    case "defense":
      return "flows-theme-c";
    default:
      return "flows-theme-a";
  }
}

function surgingPeriodLabel(p: "1w" | "1m") {
  return p === "1w" ? "1주" : "1개월";
}

function mcapLabel(n: number) {
  if (n >= 1e12) return `${(n / 1e12).toFixed(1)}조`;
  if (n >= 1e8) return `${Math.round(n / 1e8)}억`;
  return won(n);
}

type WeekPoint = { weekStart: string; count: number; inProgress?: boolean };

function ThemePickForm({ themeId, onChanged }: { themeId: string; onChanged: () => void }) {
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [missCode, setMissCode] = useState<string | null>(null);
  const [missSymbol, setMissSymbol] = useState<string | null>(null);
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(q.trim()), 350);
    return () => window.clearTimeout(t);
  }, [q]);
  const enabled = debounced.length >= 2;
  const res = trpc.market.searchSymbols.useQuery({ q: debounced }, { enabled });
  const add = trpc.flows.addPick.useMutation({
    onSuccess: (r) => {
      if (r.status === "ok") {
        setQ("");
        setDebounced("");
        setMsg(null);
        setMissCode(null);
        setMissSymbol(null);
        onChanged();
        return;
      }
      if (r.status === "disabled") {
        setMsg("기능이 꺼져 있습니다.");
        setMissCode(null);
        setMissSymbol(null);
        return;
      }
      setMsg(r.error);
      setMissCode("code" in r && r.code ? r.code : null);
      setMissSymbol("symbol" in r && r.symbol ? r.symbol : null);
    },
    onError: (e) => {
      setMsg(e.message);
      setMissCode(null);
      setMissSymbol(null);
    },
  });

  return (
    <div className="flows-pick-form">
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="종목코드·영문 검색"
        aria-label="내가 고른 대표 추가"
        autoComplete="off"
      />
      {msg && (
        <p className="muted flows-pick-msg">
          {msg}
          {missCode === "NOT_IN_DB" && missSymbol ? (
            <>
              {" "}
              <Link href={`/invest?add=${encodeURIComponent(missSymbol)}#watchlist`}>관심 종목에 먼저 추가</Link>
            </>
          ) : null}
        </p>
      )}
      {enabled && res.isLoading && <p className="muted flows-pick-msg">찾는 중…</p>}
      {enabled && (res.data?.items?.length ?? 0) > 0 && (
        <ul className="flows-pick-hits">
          {res.data!.items.slice(0, 5).map((h) => (
            <li key={h.symbol}>
              <button
                type="button"
                disabled={add.isPending}
                onClick={() => add.mutate({ themeId, symbol: h.symbol })}
              >
                {h.symbol} · {h.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ThemeAddForm({
  group,
  onAdded,
}: {
  group: ThemeGroup;
  onAdded: () => void;
}) {
  const [label, setLabel] = useState("");
  const [newsRaw, setNewsRaw] = useState("");
  const [segRaw, setSegRaw] = useState("");
  const [ksicRaw, setKsicRaw] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const add = trpc.flows.addTheme.useMutation({
    onSuccess: (r) => {
      if (r.status === "ok") {
        setLabel("");
        setNewsRaw("");
        setSegRaw("");
        setKsicRaw("");
        setMsg(null);
        onAdded();
        return;
      }
      if (r.status === "disabled") setMsg("기능이 꺼져 있습니다.");
      else setMsg(r.error);
    },
    onError: (e) => setMsg(e.message),
  });

  return (
    <form
      className="flows-add"
      onSubmit={(e) => {
        e.preventDefault();
        const newsKeywords = parseThemeKeywords(newsRaw);
        const segmentKeywords = parseThemeKeywords(segRaw);
        const ksicPrefixes = parseThemeKeywords(ksicRaw).map((k) => k.replace(/\D/g, "")).filter(Boolean);
        add.mutate({
          group,
          label,
          newsKeywords,
          segmentKeywords: segmentKeywords.length ? segmentKeywords : undefined,
          ksicPrefixes: ksicPrefixes.length ? ksicPrefixes : undefined,
        });
      }}
    >
      <p className="flows-add-title">이 구분에 테마 추가</p>
      <p className="muted flows-add-hint">
        뉴스 키워드로 기사를 모읍니다. 업종 코드(KSIC)는 확인한 것만. 비우면 키워드만 씁니다.
      </p>
      <label className="flows-add-field">
        <span>이름</span>
        <input value={label} onChange={(e) => setLabel(e.target.value)} maxLength={40} placeholder="예: 로봇" required />
      </label>
      <label className="flows-add-field">
        <span>뉴스 키워드 (쉼표)</span>
        <input
          value={newsRaw}
          onChange={(e) => setNewsRaw(e.target.value)}
          placeholder="예: 로봇, 휴머노이드"
          required
        />
      </label>
      <label className="flows-add-field">
        <span>사업부문 키워드 (선택)</span>
        <input value={segRaw} onChange={(e) => setSegRaw(e.target.value)} placeholder="예: 로봇" />
      </label>
      <label className="flows-add-field">
        <span>KSIC 앞자리 (선택, 확인분)</span>
        <input value={ksicRaw} onChange={(e) => setKsicRaw(e.target.value)} placeholder="예: 292" />
      </label>
      {msg && <p className="warn">{msg}</p>}
      <button type="submit" disabled={add.isPending}>
        {add.isPending ? "저장 중…" : "추가"}
      </button>
    </form>
  );
}

function MentionSpark({ weeks, label }: { weeks: WeekPoint[]; label: string }) {
  const vals = weeks.map((w) => w.count);
  const max = Math.max(1, ...vals);
  const w = 88;
  const h = 28;
  const gap = 3;
  const barW = (w - gap * (vals.length - 1)) / Math.max(1, vals.length);
  return (
    <svg className="flows-spark" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-label={`${label} 주간 언급 추이`} role="img">
      {vals.map((v, i) => {
        const bh = Math.max(v > 0 ? 3 : 1, (v / max) * (h - 2));
        const x = i * (barW + gap);
        const y = h - bh;
        const last = i === vals.length - 1;
        return (
          <rect
            key={weeks[i]?.weekStart ?? i}
            x={x}
            y={y}
            width={barW}
            height={bh}
            rx={1.5}
            className={last ? "flows-spark-bar on" : "flows-spark-bar"}
          />
        );
      })}
    </svg>
  );
}

type ThemeRow = {
  id: string;
  groupLabel: string;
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
  quoteShort: boolean;
  marketCap: number | null;
  picked: string;
};

export default function FlowsPage() {
  const mode = useUiMode();
  const business = mode === "business";
  const enabled = moneyFlowsEnabled({
    FEATURE_MONEY_FLOWS: process.env.FEATURE_MONEY_FLOWS,
    NEXT_PUBLIC_FEATURE_MONEY_FLOWS: process.env.NEXT_PUBLIC_FEATURE_MONEY_FLOWS,
  });
  const [period, setPeriod] = useState<"1m" | "3m">("1m");
  const [surgingPeriod, setSurgingPeriod] = useState<"1w" | "1m">("1m");
  const utils = trpc.useUtils();
  const q = trpc.flows.overview.useQuery({ period, surgingPeriod }, { enabled });
  const removeTheme = trpc.flows.removeTheme.useMutation({
    onSuccess: () => utils.flows.overview.invalidate(),
  });
  const removePick = trpc.flows.removePick.useMutation({
    onSuccess: () => utils.flows.overview.invalidate(),
  });

  const screenCopy = useMemo(() => {
    if (!q.data || q.data.status !== "ok") {
      return `돈의 흐름\n${FLOWS_DISCLAIMER}\n${FLOWS_HOME_NOTE}`;
    }
    const parts = [
      "돈의 흐름",
      ...q.data.themes.map((t) => `${t.label} ${t.sentence} 이번 주 ${t.thisWeekMentions}건`),
      FLOWS_DISCLAIMER,
      FLOWS_HOME_NOTE,
    ];
    return parts.join("\n");
  }, [q.data]);

  const banned = flowsCopyHasBannedPhrase(screenCopy);

  const shell = business ? "erp wehago flows-page" : "card-page flows-page";

  if (!enabled) {
    return (
      <div className={shell}>
        <h1>돈의 흐름</h1>
        <p className="muted">이 기능은 꺼져 있습니다 (`FEATURE_MONEY_FLOWS=off`).</p>
      </div>
    );
  }

  if (q.isLoading) {
    return (
      <div className={shell}>
        <h1>돈의 흐름</h1>
        <p className="muted">불러오는 중…</p>
      </div>
    );
  }

  if (q.error) {
    return (
      <div className={shell}>
        <h1>돈의 흐름</h1>
        <p className="warn">오류: {q.error.message}</p>
      </div>
    );
  }

  if (!q.data || q.data.status === "disabled") {
    return (
      <div className={shell}>
        <h1>돈의 흐름</h1>
        <p className="muted">이 기능은 꺼져 있습니다.</p>
      </div>
    );
  }

  const data = q.data;
  type ThemeItem = (typeof data.themes)[number];
  const totalThisWeek = data.themes.reduce((s, t) => s + t.thisWeekMentions, 0);
  const articleCount = data.themes.reduce((s, t) => s + t.articles.length, 0);
  const companyCount = data.themes.reduce((s, t) => s + t.companies.length, 0);
  const groups: ThemeGroup[] = ["leaders", "crowded"];
  const themesIn = (g: ThemeGroup) => data.themes.filter((t) => t.group === g);

  const themeRows: ThemeRow[] = data.themes.map((t) => ({
    id: t.id,
    groupLabel: THEME_GROUP_LABEL[t.group as ThemeGroup] ?? t.group,
    label: t.label,
    thisWeek: t.thisWeekMentions,
    lastWeek: t.lastWeekMentions,
    delta: t.mentionDelta,
    exposureWeight: t.exposure.weight,
    exposureValue: t.exposure.marketValue,
    positions: t.exposure.positionCount,
    missingQuotes: t.exposure.missingQuoteCount,
  }));

  function renderPersonalCard(t: ThemeItem) {
    const tone = deltaTone(t.mentionDelta);
    const exp = t.exposure.weight;
    const bar = exp != null && exp > 0 ? `${Math.min(100, Math.round(exp * 100))}%` : "0%";
    const mine = t.kind === "user";
    return (
      <section key={t.id} className={`flows-card ${themeClass(t.id)} ${mine ? "flows-card-mine" : ""}`}>
        <div className="flows-card-top">
          <h2>
            {t.label}
            {mine && <span className="flows-pill mine">내 테마</span>}
          </h2>
          <div className="flows-card-actions">
            <MentionSpark weeks={t.mentions} label={t.label} />
            {mine && (
              <button
                type="button"
                className="flows-remove"
                disabled={removeTheme.isPending}
                onClick={() => {
                  if (confirm(`「${t.label}」테마를 삭제할까요?`)) removeTheme.mutate({ id: t.id });
                }}
              >
                삭제
              </button>
            )}
          </div>
        </div>
        <p className="flows-big">
          {t.thisWeekMentions}
          <span className="flows-big-unit">건</span>
          {t.mentions.some((w) => w.inProgress) && <span className="flows-pill">이번 주</span>}
        </p>
        <p className={`flows-delta ${tone}`}>
          지난주 대비 {t.mentionDelta >= 0 ? "+" : ""}
          {t.mentionDelta}건
        </p>
        <p className="flows-sentence">{t.sentence}</p>
        {((t.surging?.length ?? 0) > 0 || t.surgingShortCount > 0) && (
          <div className="flows-names">
            <p className="flows-names-label muted">
              급등 ({surgingPeriodLabel(surgingPeriod)}
              {t.surgingAsOf ? `, 기준 ${t.surgingAsOf}` : ""})
            </p>
            {t.surging.length > 0 && (
              <ul className="flows-reps">
                {t.surging.map((r) => (
                  <li key={r.symbol}>
                    <span className="flows-reps-name">
                      {r.name} <span className="muted">{r.symbol}</span>
                      <span className="flows-reps-reason muted"> · {r.reason}</span>
                    </span>
                    <span className="up">{signedPct(r.periodReturn)}</span>
                  </li>
                ))}
              </ul>
            )}
            {t.surgingShortCount > 0 && <p className="muted flows-names-note">시세 부족 {t.surgingShortCount}곳</p>}
          </div>
        )}
        {((t.leaders?.length ?? 0) > 0 || t.leadersShortCount > 0) && (
          <div className="flows-names">
            <p className="flows-names-label muted">
              대표 (시가총액 기준{t.marketCapAsOf ? ` ${t.marketCapAsOf}` : ""})
            </p>
            {t.leaders.length > 0 && (
              <ul className="flows-reps">
                {t.leaders.map((r) => (
                  <li key={r.symbol}>
                    <span className="flows-reps-name">
                      {r.name} <span className="muted">{r.symbol}</span>
                      <span className="flows-reps-reason muted"> · {r.reason}</span>
                    </span>
                    <span className="muted">{mcapLabel(r.marketCap)}</span>
                  </li>
                ))}
              </ul>
            )}
            {t.leadersShortCount > 0 && <p className="muted flows-names-note">시가총액 기준일 지남 {t.leadersShortCount}곳</p>}
          </div>
        )}
        <div className="flows-names">
          <p className="flows-names-label muted">내가 고른 대표</p>
          {(t.myPicks?.length ?? 0) > 0 ? (
            <ul className="flows-reps">
              {t.myPicks.map((r) => (
                <li key={r.symbol}>
                  <span className="flows-reps-name">
                    {r.name} <span className="muted">{r.symbol}</span>
                  </span>
                  <span className="flows-pick-actions">
                    {r.quoteShort ? (
                      <span className="muted">시세 부족</span>
                    ) : (
                      <span className={r.periodReturn == null ? "flat" : r.periodReturn > 0 ? "up" : r.periodReturn < 0 ? "down" : "flat"}>
                        {signedPct(r.periodReturn)}
                      </span>
                    )}
                    <button
                      type="button"
                      className="flows-remove"
                      disabled={removePick.isPending}
                      onClick={() => removePick.mutate({ themeId: t.id, symbol: r.symbol })}
                    >
                      삭제
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted flows-names-note">아직 고른 종목이 없습니다.</p>
          )}
          <ThemePickForm themeId={t.id} onChanged={() => utils.flows.overview.invalidate()} />
        </div>
        <div className="flows-exposure">
          <div className="flows-exposure-row">
            <span>내 노출</span>
            <strong>{pct(t.exposure.weight)}</strong>
          </div>
          <div className="flows-exposure-bar" aria-hidden="true">
            <span style={{ width: bar }} />
          </div>
          <p className="muted flows-exposure-meta">
            {t.exposure.positionCount > 0
              ? `${t.exposure.positionCount}종목 · ${won(t.exposure.marketValue)}`
              : "보유 매칭 없음"}
            {t.exposure.missingQuoteCount > 0 ? ` · 시세 없음 ${t.exposure.missingQuoteCount}` : ""}
            {t.exposure.overlap ? " · 겹침" : ""}
          </p>
        </div>
      </section>
    );
  }

  const companyRows: CompanyRow[] = data.themes.flatMap((t) => {
    const picked = new Set((t.myPicks ?? []).map((p) => p.symbol));
    return t.companies.map((c) => ({
      id: `${t.id}-${c.instrumentId}`,
      theme: t.label,
      symbol: c.symbol,
      name: c.name,
      industryCode: c.industryCode ?? "—",
      reason: c.reason,
      periodReturn: c.periodReturn,
      quoteShort: c.quoteShort,
      marketCap: c.marketCap,
      picked: picked.has(c.symbol) ? "내가 고름" : "—",
    }));
  });
  const outsideLine = outsideCompanyPicksLine(
    outsideCompanyPicks(
      companyRows.map((c) => c.symbol),
      data.themes.flatMap((t) => (t.myPicks ?? []).map((p) => ({ symbol: p.symbol, name: p.name }))),
    ),
  );

  const themeCols: DataTableCol<ThemeRow>[] = [
    { key: "groupLabel", title: "구분" },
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
      cellClass: (v) => deltaTone(Number(v)),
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
    { key: "picked", title: "내가 고름" },
    {
      key: "periodReturn",
      title: `등락(급등 기간 ${surgingPeriodLabel(surgingPeriod)})`,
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
    <div className={shell}>
      <header className="flows-header">
        <div>
          <p className="flows-kicker">시장 · 테마</p>
          <h1>돈의 흐름</h1>
          <p className="flows-lead muted">
            「업종 대표」와 「테마·수급」으로 나눕니다. 기사 수·저장된 시세·시가총액·내 노출을 모읍니다.
            구성 기업은 DART 수집 대상 회사만 표시합니다.
            {data.hasOverlap ? " 한 종목이 여러 테마면 각 테마에 전액으로 잡혀 「겹침」이 표시됩니다." : ""}
          </p>
        </div>
        <div className="flows-period-wrap">
          <div className="flows-period" role="group" aria-label="기사 조회 기간">
            <button type="button" className={period === "1m" ? "on" : ""} onClick={() => setPeriod("1m")} aria-pressed={period === "1m"}>
              기사 1개월
            </button>
            <button type="button" className={period === "3m" ? "on" : ""} onClick={() => setPeriod("3m")} aria-pressed={period === "3m"}>
              기사 3개월
            </button>
          </div>
          <div className="flows-period" role="group" aria-label="급등 기간">
            <button
              type="button"
              className={surgingPeriod === "1w" ? "on" : ""}
              onClick={() => setSurgingPeriod("1w")}
              aria-pressed={surgingPeriod === "1w"}
            >
              급등 1주
            </button>
            <button
              type="button"
              className={surgingPeriod === "1m" ? "on" : ""}
              onClick={() => setSurgingPeriod("1m")}
              aria-pressed={surgingPeriod === "1m"}
            >
              급등 1개월
            </button>
          </div>
        </div>
      </header>

      <div className="flows-summary" aria-label="요약">
        <div className="flows-summary-item">
          <span className="flows-summary-label">이번 주 기사</span>
          <strong className="flows-summary-value">{totalThisWeek}건</strong>
        </div>
        <div className="flows-summary-item">
          <span className="flows-summary-label">최근 기사 목록</span>
          <strong className="flows-summary-value">{articleCount}건</strong>
        </div>
        <div className="flows-summary-item">
          <span className="flows-summary-label">구성 기업</span>
          <strong className="flows-summary-value">{companyCount}곳</strong>
        </div>
        <div className="flows-summary-item">
          <span className="flows-summary-label">시세 기준</span>
          <strong className="flows-summary-value">{data.quoteAsOf ?? "데이터 없음"}</strong>
          {data.quoteStale.staleCount > 0 && data.quoteStale.oldest && (
            <span className="warn" role="status">{quoteStaleItemsMessage(data.quoteStale.staleCount, data.quoteStale.oldest)}</span>
          )}
        </div>
        {data.hasOverlap && (
          <div className="flows-summary-item flows-summary-overlap">
            <span className="flows-badge">겹침 있음</span>
            <span className="muted">노출 합이 100%를 넘을 수 있음</span>
          </div>
        )}
      </div>

      {banned && (
        <p className="warn" role="alert">
          화면 문구에 금지 단어「{banned}」가 있습니다.
        </p>
      )}

      {!business &&
        groups.map((g) => (
          <section key={g} className="flows-group">
            <header className="flows-group-head">
              <h2>{THEME_GROUP_LABEL[g]}</h2>
              <p className="muted">{THEME_GROUP_HINT[g]}</p>
            </header>
            <div className="flows-cards">{themesIn(g).map(renderPersonalCard)}</div>
            <ThemeAddForm group={g} onAdded={() => utils.flows.overview.invalidate()} />
          </section>
        ))}

      {business && (
        <>
          {groups.map((g) => (
            <section key={g} className="flows-group">
              <header className="flows-group-head">
                <h2>{THEME_GROUP_LABEL[g]}</h2>
                <p className="muted">{THEME_GROUP_HINT[g]}</p>
              </header>
              <div className="flows-biz-strip">
                {themesIn(g).map((t) => (
                  <section key={t.id} className={`flows-biz-chip ${themeClass(t.id)} ${t.kind === "user" ? "flows-card-mine" : ""}`}>
                    <div className="flows-card-top">
                      <h2>
                        {t.label}
                        {t.kind === "user" && <span className="flows-pill mine">내 테마</span>}
                      </h2>
                      <div className="flows-card-actions">
                        <MentionSpark weeks={t.mentions} label={t.label} />
                        {t.kind === "user" && (
                          <button
                            type="button"
                            className="flows-remove"
                            disabled={removeTheme.isPending}
                            onClick={() => {
                              if (confirm(`「${t.label}」테마를 삭제할까요?`)) removeTheme.mutate({ id: t.id });
                            }}
                          >
                            삭제
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="flows-biz-chip-num">
                      <strong>{t.thisWeekMentions}</strong>
                      <span className="muted">이번 주</span>
                      <span className={deltaTone(t.mentionDelta)}>
                        {t.mentionDelta >= 0 ? "+" : ""}
                        {t.mentionDelta}
                      </span>
                    </p>
                    {(t.surging?.length ?? 0) > 0 && (
                      <ul className="flows-reps compact">
                        {t.surging.slice(0, 3).map((r) => (
                          <li key={`s-${r.symbol}`}>
                            <span>
                              {r.name} <span className="muted">{r.symbol}</span>
                            </span>
                            <span className="up">{signedPct(r.periodReturn)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {t.surgingShortCount > 0 && <p className="muted">급등 시세 부족 {t.surgingShortCount}곳</p>}
                    {(t.leaders?.length ?? 0) > 0 && (
                      <ul className="flows-reps compact">
                        {t.leaders.slice(0, 3).map((r) => (
                          <li key={`l-${r.symbol}`}>
                            <span>
                              {r.name} <span className="muted">{r.symbol}</span>
                            </span>
                            <span className="muted">{mcapLabel(r.marketCap)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    {t.leadersShortCount > 0 && <p className="muted">대표 시가총액 기준일 지남 {t.leadersShortCount}곳</p>}
                    <div className="flows-names">
                      <p className="flows-names-label muted">내가 고른 대표</p>
                      {(t.myPicks?.length ?? 0) > 0 ? (
                        <ul className="flows-reps compact">
                          {t.myPicks.map((r) => (
                            <li key={`p-${r.symbol}`}>
                              <span className="flows-reps-name">
                                {r.name} <span className="muted">{r.symbol}</span>
                              </span>
                              <span className="flows-pick-actions">
                                {r.quoteShort ? (
                                  <span className="muted">시세 부족</span>
                                ) : (
                                  <span className={r.periodReturn == null ? "flat" : r.periodReturn > 0 ? "up" : r.periodReturn < 0 ? "down" : "flat"}>
                                    {signedPct(r.periodReturn)}
                                  </span>
                                )}
                                <button
                                  type="button"
                                  className="flows-remove"
                                  disabled={removePick.isPending}
                                  onClick={() => removePick.mutate({ themeId: t.id, symbol: r.symbol })}
                                >
                                  삭제
                                </button>
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="muted flows-names-note">아직 고른 종목이 없습니다.</p>
                      )}
                      <ThemePickForm themeId={t.id} onChanged={() => utils.flows.overview.invalidate()} />
                    </div>
                    <p className="muted">노출 {pct(t.exposure.weight)}</p>
                  </section>
                ))}
              </div>
              <ThemeAddForm group={g} onAdded={() => utils.flows.overview.invalidate()} />
            </section>
          ))}
          <section className="flows-panel">
            <h2>테마별 주간 언급</h2>
            <DataTable storageKey="flows-themes" columns={themeCols} rows={themeRows} />
          </section>
          <section className="flows-panel">
            <h2>구성 기업</h2>
            {companyRows.length === 0 ? (
              <p className="flows-empty muted">
                업종 코드·사업부문으로 맞는 상장사가 아직 없습니다. 구성 기업은 DART 수집 대상 회사만 표시합니다.
              </p>
            ) : (
              <DataTable storageKey="flows-companies" columns={companyCols} rows={companyRows} />
            )}
            {outsideLine && <p className="muted flows-outside-picks">{outsideLine}</p>}
          </section>
        </>
      )}

      <DetailsMore storageKey="flows-details" label="자세히 보기 · 기업·기사·오피니언">
        {!business && (
          <>
            <h3>구성 기업</h3>
            {companyRows.length === 0 ? (
              <p className="flows-empty muted">업종·사업부문 근거로 맞는 기업이 아직 없습니다. 구성 기업은 DART 수집 대상 회사만 표시합니다.</p>
            ) : (
              <ul className="flows-company-list">
                {companyRows.slice(0, 30).map((c) => (
                  <li key={c.id}>
                    <div className="flows-company-main">
                      <strong>
                        {c.symbol} · {c.name}
                      </strong>
                      {c.quoteShort ? (
                        <span className="flows-ret muted">시세 부족</span>
                      ) : (
                        <span className={`flows-ret ${c.periodReturn == null ? "flat" : c.periodReturn > 0 ? "up" : c.periodReturn < 0 ? "down" : "flat"}`}>
                          {signedPct(c.periodReturn)}
                        </span>
                      )}
                    </div>
                    <span className="muted">
                      {c.theme} · {c.reason}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <h3>최근 기사</h3>
          </>
        )}
        {business && <h3>최근 기사</h3>}
        {articleCount === 0 ? (
          <p className="flows-empty muted">이 기간에 테마 키워드와 맞은 기사가 없습니다.</p>
        ) : (
          <ul className="flows-article-list">
            {data.themes.flatMap((t) =>
              t.articles.map((a) => (
                <li key={`${t.id}-${a.id}`} className={`flows-article ${themeClass(t.id)}`}>
                  <span className="flows-article-tag">{t.label}</span>
                  {a.url ? (
                    <a href={a.url} target="_blank" rel="noreferrer">
                      {a.title}
                    </a>
                  ) : (
                    <span>{a.title}</span>
                  )}
                  <span className="muted">
                    {a.publisher ?? "—"} · {a.publishedAt?.slice(0, 10) ?? "—"}
                  </span>
                </li>
              )),
            )}
          </ul>
        )}
        <h3>오피니언 언급</h3>
        <ul className="flows-article-list">
          {data.themes.every((t) => t.opinions.length === 0) && (
            <li className="muted">이 기간 오피니언·칼럼 매칭이 없습니다.</li>
          )}
          {data.themes.flatMap((t) =>
            t.opinions.map((a) => (
              <li key={`op-${t.id}-${a.id}`} className={`flows-article ${themeClass(t.id)}`}>
                <span className="flows-article-tag">{t.label}</span>
                {a.url ? (
                  <a href={a.url} target="_blank" rel="noreferrer">
                    {a.title}
                  </a>
                ) : (
                  <span>{a.title}</span>
                )}
                <span className="muted">{a.source}</span>
              </li>
            )),
          )}
        </ul>
      </DetailsMore>

      <p className="flows-disclaimer muted">{FLOWS_DISCLAIMER}</p>
      <p className="flows-disclaimer muted">{FLOWS_HOME_NOTE}</p>
    </div>
  );
}
