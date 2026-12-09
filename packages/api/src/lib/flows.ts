/**
 * 「돈의 흐름」 overview (ADR 0081).
 * FEATURE_MONEY_FLOWS=off 이면 disabled.
 */
import { and, asc, desc, eq, gte, inArray, notInArray, sql } from "drizzle-orm";
import {
  allOpinionSources,
  countMentionsByWeek,
  listThemes,
  matchThemesForCompany,
  matchThemesForNews,
  mergeThemeCatalog,
  mentionDelta,
  moneyFlowsEnabled,
  normalizeThemeGroup,
  themeExposure,
  validateUserThemeInput,
  type ThemeDef,
  type ThemeId,
} from "@finvesting/core";
import {
  companyOverviews,
  companyYearFacts,
  fundamentals,
  instruments,
  news,
  quotes,
  userFlowThemes,
  type Db,
} from "@finvesting/db";
import { loadHoldings } from "./holdings";

export async function loadUserFlowThemes(db: Db, userId: string): Promise<ThemeDef[]> {
  const rows = await db
    .select()
    .from(userFlowThemes)
    .where(eq(userFlowThemes.userId, userId))
    .orderBy(asc(userFlowThemes.sort), asc(userFlowThemes.createdAt));
  return rows.map((r) => {
    const group = normalizeThemeGroup(r.themeGroup) ?? "crowded";
    return {
      id: r.id,
      label: r.label,
      group,
      ksicPrefixes: Array.isArray(r.ksicPrefixes) ? r.ksicPrefixes : [],
      newsKeywords: Array.isArray(r.newsKeywords) ? r.newsKeywords : [],
      segmentKeywords: Array.isArray(r.segmentKeywords) ? r.segmentKeywords : [],
      note: "내가 추가한 테마",
      kind: "user" as const,
    };
  });
}

export async function addUserFlowTheme(
  db: Db,
  userId: string,
  input: {
    label: string;
    group: string;
    newsKeywords: string[];
    segmentKeywords?: string[];
    ksicPrefixes?: string[];
  },
) {
  if (!moneyFlowsEnabled()) return { status: "disabled" as const };
  const v = validateUserThemeInput(input);
  if (!v.ok) return { status: "error" as const, error: v.error };
  try {
    const [row] = await db
      .insert(userFlowThemes)
      .values({
        userId,
        themeGroup: v.group,
        label: v.label,
        newsKeywords: v.newsKeywords,
        segmentKeywords: v.segmentKeywords,
        ksicPrefixes: v.ksicPrefixes,
      })
      .returning({ id: userFlowThemes.id });
    return { status: "ok" as const, id: row!.id };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg.includes("user_flow_themes_user_label_uidx") || msg.includes("unique")) {
      return { status: "error" as const, error: "같은 이름 테마가 이미 있습니다." };
    }
    throw e;
  }
}

export async function removeUserFlowTheme(db: Db, userId: string, id: string) {
  if (!moneyFlowsEnabled()) return { status: "disabled" as const };
  const deleted = await db
    .delete(userFlowThemes)
    .where(and(eq(userFlowThemes.id, id), eq(userFlowThemes.userId, userId)))
    .returning({ id: userFlowThemes.id });
  if (!deleted.length) return { status: "error" as const, error: "내 테마를 찾지 못했습니다." };
  return { status: "ok" as const };
}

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
  const custom = await loadUserFlowThemes(db, userId);
  const themes = mergeThemeCatalog(listThemes(), custom);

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
  const weekMentions = countMentionsByWeek(mentionNews, weeks, new Date(), themes);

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
      date: fundamentals.date,
    })
    .from(fundamentals)
    .innerJoin(
      fundLatest,
      and(eq(fundamentals.instrumentId, fundLatest.instrumentId), eq(fundamentals.date, fundLatest.maxDate)),
    );
  const marketCapById = new Map(fundRows.map((r) => [r.instrumentId, num(r.marketCap)]));
  const marketCapDateById = new Map(fundRows.map((r) => [r.instrumentId, r.date]));

  type CompanyHit = {
    instrumentId: string;
    symbol: string;
    name: string;
    industryCode: string | null;
    reason: string;
    marketCap: number | null;
    marketCapAsOf: string | null;
    periodReturn: number | null;
  };

  const companiesByTheme = new Map<ThemeId, CompanyHit[]>();
  for (const t of themes) companiesByTheme.set(t.id, []);

  const companyInstrumentIds: string[] = [];
  for (const o of overviews) {
    const segs = segmentsByInst.get(o.instrumentId) ?? [];
    const matched = matchThemesForCompany({ industryCode: o.industryCode, segments: segs }, themes);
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
      marketCapAsOf: marketCapDateById.get(o.instrumentId) ?? null,
      periodReturn: null,
    };
    for (const themeId of matched.themeIds) {
      companiesByTheme.get(themeId)?.push({ ...hit });
    }
  }

  // 기간 등락: 시작일 이후 첫 종가 vs 최근 종가 (구성 기업)
  const uniqueIds = [...new Set(companyInstrumentIds)];
  const first = new Map<string, number>();
  const last = new Map<string, number>();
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
    const m = matchThemesForNews({ title: row.title, summary: row.summary }, themes);
    for (const themeId of m.themeIds) {
      const list = articlesByTheme.get(themeId);
      if (list && list.length < 5) list.push(row);
    }
  }

  const opinionsByTheme = new Map<ThemeId, typeof opinionRows>();
  for (const t of themes) opinionsByTheme.set(t.id, []);
  for (const row of opinionRows) {
    const m = matchThemesForNews({ title: row.title, summary: row.summary }, themes);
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
  // 보유: 업종·세그먼트 매칭으로만 테마 보강 (종목 이름 표 없음)
  for (const p of holdings.positions) {
    const cur = themeByInstrument.get(p.instrumentId) ?? [];
    const o = overviews.find((x) => x.instrumentId === p.instrumentId);
    const segs = segmentsByInst.get(p.instrumentId) ?? [];
    const matched = matchThemesForCompany(
      {
        industryCode: o?.industryCode ?? null,
        segments: segs,
      },
      themes,
    );
    const merged = [...new Set([...cur, ...matched.themeIds])];
    if (merged.length) themeByInstrument.set(p.instrumentId, merged);
  }

  const exposureInput = holdings.positions.map((p) => ({
    instrumentId: p.instrumentId,
    symbol: p.symbol,
    name: p.name,
    marketValue: p.marketValueKrw,
    themeIds: themeByInstrument.get(p.instrumentId) ?? [],
  }));
  const exposure = themeExposure(exposureInput, themes);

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
    const allCompanies = companiesByTheme.get(theme.id) ?? [];
    const companies = allCompanies.slice(0, 40).map((c) => ({
      instrumentId: c.instrumentId,
      symbol: c.symbol,
      name: c.name,
      industryCode: c.industryCode,
      reason: c.reason,
      marketCap: c.marketCap,
      marketCapAsOf: c.marketCapAsOf,
      periodReturn: c.periodReturn,
    }));
    const topByMarketCap = allCompanies
      .filter((c) => c.marketCap != null && c.marketCap > 0)
      .slice(0, 3)
      .map((c) => ({
        instrumentId: c.instrumentId,
        symbol: c.symbol,
        name: c.name,
        reason: c.reason,
        marketCap: c.marketCap as number,
        marketCapAsOf: c.marketCapAsOf,
        periodReturn: c.periodReturn,
      }));
    const marketCapAsOf =
      topByMarketCap.map((c) => c.marketCapAsOf).filter((d): d is string => !!d).sort().at(-1) ?? null;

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
      group: theme.group,
      kind: theme.kind ?? "builtin",
      note: theme.note,
      mentions: mentions.weeks,
      thisWeekMentions: delta.thisWeek,
      lastWeekMentions: delta.lastWeek,
      mentionDelta: delta.delta,
      sentence,
      articles,
      opinions,
      companies,
      topByMarketCap,
      marketCapAsOf,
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
    const g = t.group === "leaders" ? "대표" : "수급";
    const w = t.exposure.weight != null ? `${(t.exposure.weight * 100).toFixed(1)}%` : "—";
    const tops = (t.topByMarketCap ?? [])
      .slice(0, 3)
      .map((c) => c.name)
      .join("·");
    const ret = (t.topByMarketCap ?? [])
      .filter((c) => c.periodReturn != null)
      .slice(0, 2)
      .map((c) => `${c.symbol} ${((c.periodReturn ?? 0) * 100).toFixed(1)}%`)
      .join(", ");
    return `- [${g}] ${t.label}${tops ? `(시총상위 ${tops})` : ""}: 이번 주 기사 ${t.thisWeekMentions}건(지난주 대비 ${t.mentionDelta >= 0 ? "+" : ""}${t.mentionDelta}), 내 노출 ${w}${ret ? `, 기간 등락 ${ret}` : ""}`;
  });
  return [
    "테마 데이터는 설명만. 특정 종목을 고르거나 사라·팔라고 하지 않는다. 구성 기업은 업종 코드·사업부문 매칭과 저장된 시가총액만 쓴다.",
    ...lines,
    data.hasOverlap ? "한 종목이 여러 테마에 겹칠 수 있어 노출 합이 100%를 넘을 수 있다." : "",
  ]
    .filter(Boolean)
    .join("\n");
}
