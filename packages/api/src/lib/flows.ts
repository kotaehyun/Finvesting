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
  rankThemeLeaders,
  rankThemeSurging,
  themeExposure,
  validateUserThemeInput,
  hasPeriodQuoteCoverage,
  periodReturnEdgeBusinessDays,
  quoteFreshness,
  quoteFreshnessByItem,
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
  userFlowThemePicks,
  userFlowThemes,
  type Db,
} from "@finvesting/db";
import { loadHoldings } from "./holdings";
import { currentKstDate } from "./overview";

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
  await db
    .delete(userFlowThemePicks)
    .where(and(eq(userFlowThemePicks.userId, userId), eq(userFlowThemePicks.themeId, id)));
  return { status: "ok" as const };
}

export async function addThemePick(db: Db, userId: string, input: { themeId: string; symbol: string }) {
  if (!moneyFlowsEnabled()) return { status: "disabled" as const };
  const themeId = input.themeId.trim();
  const symbol = input.symbol.trim().toUpperCase();
  if (!themeId || !symbol) return { status: "error" as const, error: "테마와 종목코드를 적어 주세요." };
  const catalog = mergeThemeCatalog(listThemes(), await loadUserFlowThemes(db, userId));
  if (!catalog.some((t) => t.id === themeId)) {
    return { status: "error" as const, error: "테마를 찾지 못했습니다." };
  }
  const [inst] = await db
    .select({ id: instruments.id, symbol: instruments.symbol })
    .from(instruments)
    .where(eq(instruments.symbol, symbol))
    .limit(1);
  if (!inst) {
    return {
      status: "error" as const,
      code: "NOT_IN_DB" as const,
      symbol,
      error: "DB에 없는 종목입니다. 관심·수집 대상에 먼저 넣으세요.",
    };
  }
  try {
    await db.insert(userFlowThemePicks).values({ userId, themeId, symbol: inst.symbol });
    return { status: "ok" as const, symbol: inst.symbol };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg.includes("user_flow_theme_picks_uidx") || msg.includes("unique")) {
      return { status: "error" as const, error: "이미 고른 종목입니다." };
    }
    throw e;
  }
}

export async function removeThemePick(db: Db, userId: string, input: { themeId: string; symbol: string }) {
  if (!moneyFlowsEnabled()) return { status: "disabled" as const };
  const themeId = input.themeId.trim();
  const symbol = input.symbol.trim().toUpperCase();
  const deleted = await db
    .delete(userFlowThemePicks)
    .where(
      and(
        eq(userFlowThemePicks.userId, userId),
        eq(userFlowThemePicks.themeId, themeId),
        eq(userFlowThemePicks.symbol, symbol),
      ),
    )
    .returning({ id: userFlowThemePicks.id });
  if (!deleted.length) return { status: "error" as const, error: "고른 종목을 찾지 못했습니다." };
  return { status: "ok" as const };
}

export type FlowsPeriod = "1m" | "3m";
export type SurgingPeriod = "1w" | "1m";

function periodDays(period: FlowsPeriod): number {
  return period === "3m" ? 92 : 31;
}

function surgingDays(period: SurgingPeriod): number {
  return period === "1w" ? 7 : 31;
}

function periodStartDate(period: FlowsPeriod, now = new Date()): string {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  d.setUTCDate(d.getUTCDate() - periodDays(period));
  return d.toISOString().slice(0, 10);
}

function surgingStartDate(period: SurgingPeriod, now = new Date()): string {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  d.setUTCDate(d.getUTCDate() - surgingDays(period));
  return d.toISOString().slice(0, 10);
}

function weeksForPeriod(period: FlowsPeriod): number {
  return period === "3m" ? 12 : 4;
}

/**
 * DART 개황 업종은 KSIC, EDGAR는 미국 SIC.
 * source가 없으면(보유 종목에 개황이 아직 없음) `matchThemesForCompany` 기본값과 같은 ksic. 이때는 업종 코드도 없어 접두어 매칭이 일어나지 않는다.
 */
function codeSystemOf(source: string | null | undefined): "ksic" | "sic" {
  return source === "edgar" ? "sic" : "ksic";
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
  input?: { weeks?: number; period?: FlowsPeriod; surgingPeriod?: SurgingPeriod },
) {
  if (!moneyFlowsEnabled()) {
    return { status: "disabled" as const };
  }

  const period: FlowsPeriod = input?.period === "3m" ? "3m" : "1m";
  const surgingPeriod: SurgingPeriod = input?.surgingPeriod === "1w" ? "1w" : "1m";
  const weeks = input?.weeks && input.weeks > 0 ? Math.min(16, Math.floor(input.weeks)) : weeksForPeriod(period);
  const since = periodStartDate(period);
  const surgingSince = surgingStartDate(surgingPeriod);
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
      source: companyOverviews.source,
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
    quoteAsOf: string | null;
    /** 기간 시작·끝 5평일 안에 시세가 없어 등락을 계산하지 않음 */
    quoteShort: boolean;
  };

  const companiesByTheme = new Map<ThemeId, CompanyHit[]>();
  for (const t of themes) companiesByTheme.set(t.id, []);

  const companyInstrumentIds: string[] = [];
  for (const o of overviews) {
    const segs = segmentsByInst.get(o.instrumentId) ?? [];
    const matched = matchThemesForCompany(
      { industryCode: o.industryCode, industryCodeSystem: codeSystemOf(o.source), segments: segs },
      themes,
    );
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
      quoteAsOf: null,
      quoteShort: true,
    };
    for (const themeId of matched.themeIds) {
      companiesByTheme.get(themeId)?.push({ ...hit });
    }
  }

  // 급등용 기간 등락: surgingSince 이후 첫 종가 vs 최근 종가 (구성 기업)
  // 첫·마지막 종가가 기간 시작·끝 허용 평일(1주 1일, 1개월 3일) 안에 없으면 「시세 부족」으로 등락을 비운다.
  const edgeDays = periodReturnEdgeBusinessDays(surgingPeriod);
  const today = currentKstDate();
  const uniqueIds = [...new Set(companyInstrumentIds)];
  const first = new Map<string, number>();
  const firstQuoteDate = new Map<string, string>();
  const last = new Map<string, number>();
  const lastQuoteDate = new Map<string, string>();
  // 기간과 무관한 종목별 마지막 시세일(멈춤 판정용)
  const latestQuoteDate = new Map<string, string>();
  if (uniqueIds.length) {
    const latestRows = await db
      .select({ instrumentId: quotes.instrumentId, date: sql<string>`max(${quotes.date})` })
      .from(quotes)
      .where(inArray(quotes.instrumentId, uniqueIds))
      .groupBy(quotes.instrumentId);
    for (const r of latestRows) if (r.date) latestQuoteDate.set(r.instrumentId, String(r.date).slice(0, 10));
  }
  if (uniqueIds.length) {
    const qRows = await db
      .select({
        instrumentId: quotes.instrumentId,
        date: quotes.date,
        close: quotes.close,
      })
      .from(quotes)
      .where(and(inArray(quotes.instrumentId, uniqueIds), gte(quotes.date, surgingSince)))
      .orderBy(quotes.date);

    for (const q of qRows) {
      const c = num(q.close);
      if (c == null || c <= 0) continue;
      if (!first.has(q.instrumentId)) {
        first.set(q.instrumentId, c);
        firstQuoteDate.set(q.instrumentId, q.date);
      }
      last.set(q.instrumentId, c);
      lastQuoteDate.set(q.instrumentId, q.date);
    }
    for (const [, list] of companiesByTheme) {
      for (const c of list) {
        const a = first.get(c.instrumentId);
        const b = last.get(c.instrumentId);
        c.quoteAsOf = lastQuoteDate.get(c.instrumentId) ?? null;
        c.quoteShort = !hasPeriodQuoteCoverage(firstQuoteDate.get(c.instrumentId), c.quoteAsOf, surgingSince, today, edgeDays);
        c.periodReturn = !c.quoteShort && a != null && b != null && a > 0 ? (b - a) / a : null;
      }
    }
  }

  const pickRows = await db
    .select({
      themeId: userFlowThemePicks.themeId,
      symbol: userFlowThemePicks.symbol,
    })
    .from(userFlowThemePicks)
    .where(eq(userFlowThemePicks.userId, userId));
  const pickSymbols = [...new Set(pickRows.map((p) => p.symbol))];
  const pickInstRows = pickSymbols.length
    ? await db
        .select({ id: instruments.id, symbol: instruments.symbol, name: instruments.name })
        .from(instruments)
        .where(inArray(instruments.symbol, pickSymbols))
    : [];
  const pickInstBySymbol = new Map(pickInstRows.map((r) => [r.symbol, r]));
  const pickQuoteFirst = new Map<string, number>();
  const pickQuoteFirstDate = new Map<string, string>();
  const pickQuoteLast = new Map<string, number>();
  const pickQuoteAsOf = new Map<string, string>();
  if (pickInstRows.length) {
    const pq = await db
      .select({
        instrumentId: quotes.instrumentId,
        date: quotes.date,
        close: quotes.close,
      })
      .from(quotes)
      .where(
        and(
          inArray(
            quotes.instrumentId,
            pickInstRows.map((r) => r.id),
          ),
          gte(quotes.date, surgingSince),
        ),
      )
      .orderBy(quotes.date);
    for (const q of pq) {
      const c = num(q.close);
      if (c == null || c <= 0) continue;
      if (!pickQuoteFirst.has(q.instrumentId)) {
        pickQuoteFirst.set(q.instrumentId, c);
        pickQuoteFirstDate.set(q.instrumentId, q.date);
      }
      pickQuoteLast.set(q.instrumentId, c);
      pickQuoteAsOf.set(q.instrumentId, q.date);
    }
  }
  const picksByTheme = new Map<string, typeof pickRows>();
  for (const p of pickRows) {
    const list = picksByTheme.get(p.themeId) ?? [];
    list.push(p);
    picksByTheme.set(p.themeId, list);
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
        industryCodeSystem: codeSystemOf(o?.source),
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
      quoteAsOf: c.quoteAsOf,
      quoteShort: c.quoteShort,
    }));
    // 대표: 시가총액 기준일이 7영업일 넘게 지난 종목은 순위에서 뺀다.
    const leaderPool = allCompanies.filter(
      (c) => c.marketCap == null || quoteFreshness(c.marketCapAsOf, today).status !== "stale",
    );
    const leadersRank = rankThemeLeaders(leaderPool, 5);
    const leadersShortCount = allCompanies.length - leaderPool.length;
    const surgingRank = rankThemeSurging(allCompanies, 5);
    const surgingShortCount = allCompanies.filter((c) => c.quoteShort).length;
    const myPicks = (picksByTheme.get(theme.id) ?? []).map((p) => {
      const inst = pickInstBySymbol.get(p.symbol);
      const a = inst ? pickQuoteFirst.get(inst.id) : undefined;
      const b = inst ? pickQuoteLast.get(inst.id) : undefined;
      const quoteAsOf = inst ? pickQuoteAsOf.get(inst.id) ?? null : null;
      const quoteShort = !hasPeriodQuoteCoverage(inst ? pickQuoteFirstDate.get(inst.id) : null, quoteAsOf, surgingSince, today, edgeDays);
      return {
        symbol: p.symbol,
        name: inst?.name ?? p.symbol,
        instrumentId: inst?.id ?? null,
        periodReturn: !quoteShort && a != null && b != null && a > 0 ? (b - a) / a : null,
        quoteAsOf,
        quoteShort,
        inDb: !!inst,
      };
    });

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
      leaders: leadersRank.rows,
      marketCapAsOf: leadersRank.marketCapAsOf,
      leadersShortCount,
      surging: surgingRank.rows,
      surgingAsOf: surgingRank.quoteAsOf,
      surgingShortCount,
      myPicks,
      exposure: {
        marketValue: exp.marketValue,
        weight: exp.weight,
        positionCount: exp.positionCount,
        missingQuoteCount: exp.missingQuoteCount,
        overlap: exp.overlap,
      },
    };
  });

  const quoteAsOf = [...latestQuoteDate.values()].reduce<string | null>((a, b) => (a == null || b > a ? b : a), null);
  const quoteStale = quoteFreshnessByItem(
    uniqueIds.map((id) => ({ id, lastDate: latestQuoteDate.get(id) ?? null })),
    today,
  );

  return {
    status: "ok" as const,
    period,
    surgingPeriod,
    quoteAsOf,
    quoteStale: { staleCount: quoteStale.staleCount, oldest: quoteStale.oldest },
    surgingSince,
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
    const tops = (t.leaders ?? [])
      .slice(0, 3)
      .map((c) => c.name)
      .join("·");
    const surge = (t.surging ?? [])
      .slice(0, 2)
      .map((c) => `${c.symbol} ${((c.periodReturn ?? 0) * 100).toFixed(1)}%`)
      .join(", ");
    return `- [${g}] ${t.label}${tops ? `(대표 ${tops})` : ""}: 이번 주 기사 ${t.thisWeekMentions}건(지난주 대비 ${t.mentionDelta >= 0 ? "+" : ""}${t.mentionDelta}), 내 노출 ${w}${surge ? `, 급등 ${surge}` : ""}`;
  });
  return [
    "테마 데이터는 설명만. 특정 종목을 사라·팔라고 하지 않는다. 급등·대표는 저장된 시세·시가총액 계산이며 집 사용 한정이다.",
    ...lines,
    data.hasOverlap ? "한 종목이 여러 테마에 겹칠 수 있어 노출 합이 100%를 넘을 수 있다." : "",
  ]
    .filter(Boolean)
    .join("\n");
}
