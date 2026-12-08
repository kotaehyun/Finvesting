/**
 * 「돈의 흐름」 overview (ADR 0081).
 * FEATURE_MONEY_FLOWS=off 이면 disabled.
 */
import { and, desc, eq, gte, inArray, notInArray, sql } from "drizzle-orm";
import {
  allOpinionSources,
  countMentionsByWeek,
  listThemes,
  matchThemesForCompany,
  matchThemesForNews,
  mentionDelta,
  moneyFlowsEnabled,
  themeExposure,
  type ThemeId,
} from "@finvesting/core";
import {
  companyOverviews,
  companyYearFacts,
  fundamentals,
  instruments,
  news,
  quotes,
  type Db,
} from "@finvesting/db";
import { loadHoldings } from "./holdings";

export type FlowsPeriod = "1m" | "3m";

function periodDays(period: FlowsPeriod): number {
  return period === "3m" ? 92 : 31;
}

function periodStartDate(period: FlowsPeriod, now = new Date()): string {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  d.setUTCDate(d.getUTCDate() - periodDays(period));
  return d.toISOString().slice(0, 10);
}

function weeksForPeriod(period: FlowsPeriod): number {
  return period === "3m" ? 12 : 4;
}

function num(v: string | null | undefined): number | null {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

type SegmentItem = { name?: string | null; label?: string | null };

function segmentNames(items: unknown): string[] {
  if (!Array.isArray(items)) return [];
  const out: string[] = [];
  for (const row of items as SegmentItem[]) {
    const n = (row?.name ?? row?.label ?? "").toString().trim();
    if (n) out.push(n);
  }
  return out;
}

export async function loadFlowsOverview(
  db: Db,
  userId: string,
  input?: { weeks?: number; period?: FlowsPeriod },
) {
  if (!moneyFlowsEnabled()) {
    return { status: "disabled" as const };
  }

  const period: FlowsPeriod = input?.period === "3m" ? "3m" : "1m";
  const weeks = input?.weeks && input.weeks > 0 ? Math.min(16, Math.floor(input.weeks)) : weeksForPeriod(period);
  const since = periodStartDate(period);
  const themes = listThemes();

  const newsRows = await db
    .select({
      id: news.id,
      title: news.title,
      summary: news.summary,
      publisher: news.publisher,
      url: news.url,
      source: news.source,
      publishedAt: news.publishedAt,
    })
    .from(news)
    .where(
      and(
        notInArray(news.source, allOpinionSources()),
        gte(news.publishedAt, new Date(`${since}T00:00:00.000Z`)),
      ),
    )
    .orderBy(desc(news.publishedAt))
    .limit(800);

  const opinionRows = await db
    .select({
      id: news.id,
      title: news.title,
      summary: news.summary,
      publisher: news.publisher,
      url: news.url,
      source: news.source,
      publishedAt: news.publishedAt,
    })
    .from(news)
    .where(
      and(
        inArray(news.source, allOpinionSources()),
        gte(news.publishedAt, new Date(`${since}T00:00:00.000Z`)),
      ),
    )
    .orderBy(desc(news.publishedAt))
    .limit(200);

  const mentionNews = newsRows.map((r) => ({
    id: r.id,
    title: r.title,
    summary: r.summary,
    publishedAt: r.publishedAt ?? new Date(0),
  }));
  const weekMentions = countMentionsByWeek(mentionNews, weeks);

  const overviews = await db
    .select({
      instrumentId: companyOverviews.instrumentId,
      industryCode: companyOverviews.industryCode,
      industryName: companyOverviews.industryName,
      corpName: companyOverviews.corpName,
      stockName: companyOverviews.stockName,
      symbol: instruments.symbol,
      name: instruments.name,
    })
    .from(companyOverviews)
    .innerJoin(instruments, eq(instruments.id, companyOverviews.instrumentId));

  const segmentFacts = await db
    .select({
      instrumentId: companyYearFacts.instrumentId,
      items: companyYearFacts.items,
      fiscalYear: companyYearFacts.fiscalYear,
    })
    .from(companyYearFacts)
    .where(eq(companyYearFacts.kind, "segment"))
    .orderBy(desc(companyYearFacts.fiscalYear));

  const segmentsByInst = new Map<string, string[]>();
  for (const row of segmentFacts) {
    if (segmentsByInst.has(row.instrumentId)) continue;
    segmentsByInst.set(row.instrumentId, segmentNames(row.items));
  }

  const fundLatest = db
    .select({
      instrumentId: fundamentals.instrumentId,
      maxDate: sql<string>`max(${fundamentals.date})`.as("max_date"),
    })
    .from(fundamentals)
    .groupBy(fundamentals.instrumentId)
    .as("fund_latest");
  const fundRows = await db
    .select({
      instrumentId: fundamentals.instrumentId,
      marketCap: fundamentals.marketCap,
    })
    .from(fundamentals)
    .innerJoin(
      fundLatest,
      and(eq(fundamentals.instrumentId, fundLatest.instrumentId), eq(fundamentals.date, fundLatest.maxDate)),
    );
  const marketCapById = new Map(fundRows.map((r) => [r.instrumentId, num(r.marketCap)]));

  type CompanyHit = {
    instrumentId: string;
    symbol: string;
    name: string;
    industryCode: string | null;
    reason: string;
    marketCap: number | null;
    periodReturn: number | null;
  };

  const companiesByTheme = new Map<ThemeId, CompanyHit[]>();
  for (const t of themes) companiesByTheme.set(t.id, []);

  const companyInstrumentIds: string[] = [];
  for (const o of overviews) {
    const segs = segmentsByInst.get(o.instrumentId) ?? [];
    const matched = matchThemesForCompany({ industryCode: o.industryCode, segments: segs });
    if (matched.themeIds.length === 0) continue;
    companyInstrumentIds.push(o.instrumentId);
    const reason = matched.reasons
      .map((r) =>
        r.reason.kind === "industry"
          ? `업종 ${r.reason.code}(앞 ${r.reason.prefix})`
          : `사업부문 「${r.reason.segment}」·${r.reason.keyword}`,
      )
      .join(" · ");
    const hit: CompanyHit = {
      instrumentId: o.instrumentId,
      symbol: o.symbol,
      name: o.stockName || o.corpName || o.name,
      industryCode: o.industryCode,
      reason,
      marketCap: marketCapById.get(o.instrumentId) ?? null,
      periodReturn: null,
    };
    for (const themeId of matched.themeIds) {
      companiesByTheme.get(themeId)?.push({ ...hit });
    }
  }

  // 기간 등락: 시작일 이후 첫 종가 vs 최근 종가
  const uniqueIds = [...new Set(companyInstrumentIds)];
  if (uniqueIds.length) {
    const qRows = await db
      .select({
        instrumentId: quotes.instrumentId,
        date: quotes.date,
        close: quotes.close,
      })
      .from(quotes)
      .where(and(inArray(quotes.instrumentId, uniqueIds), gte(quotes.date, since)))
      .orderBy(quotes.date);

    const first = new Map<string, number>();
    const last = new Map<string, number>();
    for (const q of qRows) {
      const c = num(q.close);
      if (c == null || c <= 0) continue;
      if (!first.has(q.instrumentId)) first.set(q.instrumentId, c);
      last.set(q.instrumentId, c);
    }
    for (const [, list] of companiesByTheme) {
      for (const c of list) {
        const a = first.get(c.instrumentId);
        const b = last.get(c.instrumentId);
        c.periodReturn = a != null && b != null && a > 0 ? (b - a) / a : null;
      }
    }
  }

  for (const [, list] of companiesByTheme) {
    list.sort((a, b) => {
      const ac = a.marketCap;
      const bc = b.marketCap;
      if (ac != null && bc != null && ac !== bc) return bc - ac;
      if (ac != null && bc == null) return -1;
      if (ac == null && bc != null) return 1;
      return a.name.localeCompare(b.name, "ko");
    });
  }

  const articlesByTheme = new Map<ThemeId, typeof newsRows>();
  for (const t of themes) articlesByTheme.set(t.id, []);
  for (const row of newsRows) {
    const m = matchThemesForNews({ title: row.title, summary: row.summary });
    for (const themeId of m.themeIds) {
      const list = articlesByTheme.get(themeId);
      if (list && list.length < 5) list.push(row);
    }
  }

  const opinionsByTheme = new Map<ThemeId, typeof opinionRows>();
  for (const t of themes) opinionsByTheme.set(t.id, []);
  for (const row of opinionRows) {
    const m = matchThemesForNews({ title: row.title, summary: row.summary });
    for (const themeId of m.themeIds) {
      const list = opinionsByTheme.get(themeId);
      if (list && list.length < 5) list.push(row);
    }
  }

  const holdings = await loadHoldings(db, userId);
  const themeByInstrument = new Map<string, ThemeId[]>();
  for (const [themeId, list] of companiesByTheme) {
    for (const c of list) {
      const cur = themeByInstrument.get(c.instrumentId) ?? [];
      if (!cur.includes(themeId)) cur.push(themeId);
      themeByInstrument.set(c.instrumentId, cur);
    }
  }
  // 보유만 있고 overview 없으면 세그먼트·업종으로 재매칭
  for (const p of holdings.positions) {
    if (themeByInstrument.has(p.instrumentId)) continue;
    const o = overviews.find((x) => x.instrumentId === p.instrumentId);
    const segs = segmentsByInst.get(p.instrumentId) ?? [];
    const matched = matchThemesForCompany({
      industryCode: o?.industryCode ?? null,
      segments: segs,
    });
    if (matched.themeIds.length) themeByInstrument.set(p.instrumentId, matched.themeIds);
  }

  const exposureInput = holdings.positions.map((p) => ({
    instrumentId: p.instrumentId,
    symbol: p.symbol,
    name: p.name,
    marketValue: p.marketValueKrw,
    themeIds: themeByInstrument.get(p.instrumentId) ?? [],
  }));
  const exposure = themeExposure(exposureInput);

  const themeBlocks = themes.map((theme) => {
    const mentions = weekMentions.find((w) => w.themeId === theme.id)!;
    const delta = mentionDelta(mentions.weeks);
    const exp = exposure.rows.find((r) => r.themeId === theme.id)!;
    const articles = (articlesByTheme.get(theme.id) ?? []).map((a) => ({
      id: a.id,
      title: a.title,
      publisher: a.publisher,
      url: a.url,
      publishedAt: a.publishedAt ? new Date(a.publishedAt).toISOString() : null,
    }));
    const opinions = (opinionsByTheme.get(theme.id) ?? []).map((a) => ({
      id: a.id,
      title: a.title,
      publisher: a.publisher,
      url: a.url,
      source: a.source,
      publishedAt: a.publishedAt ? new Date(a.publishedAt).toISOString() : null,
    }));
    const companies = (companiesByTheme.get(theme.id) ?? []).slice(0, 40).map((c) => ({
      instrumentId: c.instrumentId,
      symbol: c.symbol,
      name: c.name,
      industryCode: c.industryCode,
      reason: c.reason,
      marketCap: c.marketCap,
      periodReturn: c.periodReturn,
    }));

    let sentence: string;
    if (delta.delta > 0) {
      sentence = `${theme.label} 기사가 지난주보다 ${delta.delta}건 늘었어요.`;
    } else if (delta.delta < 0) {
      sentence = `${theme.label} 기사가 지난주보다 ${Math.abs(delta.delta)}건 줄었어요.`;
    } else {
      sentence = `${theme.label} 기사 수는 지난주와 같아요.`;
    }

    return {
      id: theme.id,
      label: theme.label,
      note: theme.note,
      mentions: mentions.weeks,
      thisWeekMentions: delta.thisWeek,
      lastWeekMentions: delta.lastWeek,
      mentionDelta: delta.delta,
      sentence,
      articles,
      opinions,
      companies,
      exposure: {
        marketValue: exp.marketValue,
        weight: exp.weight,
        positionCount: exp.positionCount,
        missingQuoteCount: exp.missingQuoteCount,
        overlap: exp.overlap,
      },
    };
  });

  return {
    status: "ok" as const,
    period,
    weeks,
    since,
    hasOverlap: exposure.hasOverlap,
    themes: themeBlocks,
  };
}

/** 챗 컨텍스트용 짧은 요약. */
export function formatFlowsContext(
  data: Extract<Awaited<ReturnType<typeof loadFlowsOverview>>, { status: "ok" }>,
): string {
  const lines = data.themes.map((t) => {
    const w = t.exposure.weight != null ? `${(t.exposure.weight * 100).toFixed(1)}%` : "—";
    const ret = t.companies
      .filter((c) => c.periodReturn != null)
      .slice(0, 3)
      .map((c) => `${c.symbol} ${((c.periodReturn ?? 0) * 100).toFixed(1)}%`)
      .join(", ");
    return `- ${t.label}: 이번 주 기사 ${t.thisWeekMentions}건(지난주 대비 ${t.mentionDelta >= 0 ? "+" : ""}${t.mentionDelta}), 내 노출 ${w}${ret ? `, 기간 등락 예 ${ret}` : ""}`;
  });
  return [
    "테마 데이터는 설명만. 특정 종목을 고르거나 사라·팔라고 하지 않는다.",
    ...lines,
    data.hasOverlap ? "한 종목이 여러 테마에 겹칠 수 있어 노출 합이 100%를 넘을 수 있다." : "",
  ]
    .filter(Boolean)
    .join("\n");
}
