/**
 * 「돈의 흐름」테마 매칭·언급 수·내 노출 (ADR 0081).
 * 업종은 KSIC 앞자리, 뉴스는 키워드(영문 단어 경계).
 * 테마에 종목 이름을 직접 넣지 않는다. 구성 기업은 업종 코드·사업부문 매칭으로만(ADR 0082).
 */
import dataFile from "../data/themes/themes.json";
import { assertDefaults } from "./load-data";

assertDefaults(dataFile, "themes/themes.json");

export type ThemeId = string;

/** leaders=업종 대표 축, crowded=테마·수급이 몰릴 때 기사·거래가 몰리는 축(등락·종목 고르기 아님). */
export type ThemeGroup = "leaders" | "crowded";

export type ThemeDef = {
  id: ThemeId;
  label: string;
  group: ThemeGroup;
  ksicPrefixes: string[];
  newsKeywords: string[];
  /** 뉴스 키워드가 맞아도 본문에 있으면 그 테마 매칭을 무시 */
  excludeKeywords?: string[];
  segmentKeywords: string[];
  note: string;
  /** builtin=기본 JSON, user=사용자가 추가 */
  kind?: "builtin" | "user";
};

export type ThemeMatchReason =
  | { kind: "industry"; code: string; prefix: string }
  | { kind: "segment"; keyword: string; segment: string };

export type ThemeCompanyMatch = {
  themeIds: ThemeId[];
  reasons: Array<{ themeId: ThemeId; reason: ThemeMatchReason }>;
};

export type ThemeNewsMatch = {
  themeIds: ThemeId[];
  keywords: Array<{ themeId: ThemeId; keyword: string }>;
};

export type NewsMentionRow = {
  id: string;
  title: string;
  summary: string | null;
  publishedAt: Date | string;
};

export type WeekMentionBucket = {
  /** YYYY-MM-DD (주 시작, 월요일 KST 기준 날짜 문자열) */
  weekStart: string;
  count: number;
  /** 마지막 주(진행 중)이면 true */
  inProgress: boolean;
};

export type ThemeWeekMentions = {
  themeId: ThemeId;
  weeks: WeekMentionBucket[];
};

export type ThemePosition = {
  instrumentId: string;
  symbol: string;
  name: string;
  marketValue: number | null;
  themeIds: ThemeId[];
};

export type ThemeExposureRow = {
  themeId: ThemeId;
  marketValue: number;
  weight: number | null;
  positionCount: number;
  missingQuoteCount: number;
  overlap: boolean;
};

const PARTICLE_TAIL = /(을|를|이|가|은|는|의|에|로|와|과|도|만|부터|까지|에서|으로)$/u;

export const THEME_DEFAULTS = dataFile.defaults;
export const THEMES: readonly ThemeDef[] = (dataFile.themes as ThemeDef[]).map((t) => ({
  ...t,
  kind: t.kind ?? "builtin",
  excludeKeywords: t.excludeKeywords ?? [],
}));

export function themeById(id: ThemeId, catalog: readonly ThemeDef[] = THEMES): ThemeDef | undefined {
  return catalog.find((t) => t.id === id);
}

export function listThemes(): readonly ThemeDef[] {
  return THEMES;
}

export function listThemesByGroup(group: ThemeGroup, catalog: readonly ThemeDef[] = THEMES): readonly ThemeDef[] {
  return catalog.filter((t) => t.group === group);
}

/** 기본 테마 + 사용자 테마. 같은 id면 사용자 쪽이 이김(거의 없음). */
export function mergeThemeCatalog(
  builtin: readonly ThemeDef[] = THEMES,
  custom: readonly ThemeDef[] = [],
): ThemeDef[] {
  const map = new Map<string, ThemeDef>();
  for (const t of builtin) map.set(t.id, { ...t, kind: t.kind ?? "builtin" });
  for (const t of custom) map.set(t.id, { ...t, kind: "user" });
  return [...map.values()];
}

/** 쉼표·줄바꿈으로 나눈 키워드. 빈 값·중복 제거. */
export function parseThemeKeywords(raw: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(/[,，\n]/u)) {
    const k = part.trim();
    if (!k || seen.has(k)) continue;
    seen.add(k);
    out.push(k);
  }
  return out;
}

export function normalizeThemeGroup(v: string): ThemeGroup | null {
  if (v === "leaders" || v === "crowded") return v;
  return null;
}

/** 사용자 추가 테마 입력 검사. 금지 문구·빈 라벨 거부. */
export function validateUserThemeInput(input: {
  label: string;
  group: string;
  newsKeywords: string[];
  segmentKeywords?: string[];
  ksicPrefixes?: string[];
}): { ok: true; group: ThemeGroup; label: string; newsKeywords: string[]; segmentKeywords: string[]; ksicPrefixes: string[] } | { ok: false; error: string } {
  const label = input.label.trim();
  if (!label) return { ok: false, error: "이름을 적어 주세요." };
  if (label.length > 40) return { ok: false, error: "이름은 40자 이내로." };
  const group = normalizeThemeGroup(input.group);
  if (!group) return { ok: false, error: "구분은 업종 대표 또는 테마·수급만." };
  const newsKeywords = input.newsKeywords.map((k) => k.trim()).filter(Boolean);
  if (newsKeywords.length === 0) return { ok: false, error: "뉴스 키워드를 하나 이상 적어 주세요." };
  const segmentKeywords = (input.segmentKeywords ?? []).map((k) => k.trim()).filter(Boolean);
  const ksicPrefixes = (input.ksicPrefixes ?? [])
    .map((k) => k.replace(/\D/g, "").trim())
    .filter((k) => k.length >= 2 && k.length <= 5);
  const banned = flowsCopyHasBannedPhrase([label, ...newsKeywords, ...segmentKeywords].join(" "));
  if (banned) return { ok: false, error: `「${banned}」는 쓸 수 없습니다.` };
  return { ok: true, group, label, newsKeywords, segmentKeywords, ksicPrefixes };
}

export const THEME_GROUP_LABEL: Record<ThemeGroup, string> = {
  leaders: "업종 대표",
  crowded: "테마·수급",
};

export const THEME_GROUP_HINT: Record<ThemeGroup, string> = {
  leaders: "시총·업종을 말할 때 자주 묶는 축입니다.",
  crowded: "이슈·수급이 몰릴 때 기사·거래가 몰리는 축입니다. 집 화면의 급등·대표는 저장된 시세·시총으로 계산합니다.",
};

function normalizeCode(code: string | null | undefined): string {
  return (code ?? "").replace(/\D/g, "");
}

function industryMatchesPrefix(code: string, prefix: string): boolean {
  if (!code || !prefix) return false;
  return code === prefix || code.startsWith(prefix);
}

/** 사업부문 키워드 「건설」은 부문 이름 전체가 같을 때만. 「건설공사」는 부분일치로 걸리지 않는다. */
const EXACT_SEGMENT_KEYWORDS = new Set(["건설"]);

function textHasKeyword(haystack: string, keyword: string): boolean {
  const h = haystack.normalize("NFC");
  const k = keyword.normalize("NFC").trim();
  if (!k) return false;
  if (/^[A-Za-z0-9.\-]+$/.test(k)) {
    const re = new RegExp(`(?:^|[^A-Za-z0-9])${escapeRegExp(k)}(?:$|[^A-Za-z0-9])`, "i");
    return re.test(h);
  }
  // 한글·혼합: 조사 붙은 형태도 허용
  const base = k.replace(PARTICLE_TAIL, "");
  if (h.includes(k)) return true;
  if (base.length >= 2 && base !== k && h.includes(base)) return true;
  return false;
}

/** 사업부문 매칭. 「건설」만 이름 전체 일치, 나머지 키워드는 기존 부분일치. */
function segmentHasKeyword(segment: string, keyword: string): boolean {
  const k = keyword.normalize("NFC").trim();
  if (EXACT_SEGMENT_KEYWORDS.has(k)) {
    return segment.normalize("NFC").trim() === k;
  }
  return textHasKeyword(segment, keyword);
}

/** 제외어는 문장에 그대로 있을 때만(조사 제거 확장 없음). */
function textHasExcludePhrase(haystack: string, phrase: string): boolean {
  const h = haystack.normalize("NFC");
  const p = phrase.normalize("NFC").trim();
  if (!p) return false;
  if (/^[A-Za-z0-9.\-]+$/.test(p)) {
    const re = new RegExp(`(?:^|[^A-Za-z0-9])${escapeRegExp(p)}(?:$|[^A-Za-z0-9])`, "i");
    return re.test(h);
  }
  return h.includes(p);
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * 업종 코드·사업부문명으로 테마 매칭.
 * `ksicPrefixes`는 한국표준산업분류다. EDGAR 개황의 코드는 미국 SIC라(예: 2834 의약품) 접두어를 대지 않는다.
 */
export function matchThemesForCompany(
  input: {
    industryCode?: string | null;
    /** 생략하면 ksic. EDGAR 개황은 "sic". */
    industryCodeSystem?: "ksic" | "sic";
    segments?: string[] | null;
  },
  catalog: readonly ThemeDef[] = THEMES,
): ThemeCompanyMatch {
  const code = (input.industryCodeSystem ?? "ksic") === "ksic" ? normalizeCode(input.industryCode) : "";
  const segments = (input.segments ?? []).map((s) => s.trim()).filter(Boolean);
  const themeIds: ThemeId[] = [];
  const reasons: ThemeCompanyMatch["reasons"] = [];
  const seen = new Set<ThemeId>();

  for (const theme of catalog) {
    let hit = false;
    for (const prefix of theme.ksicPrefixes) {
      if (industryMatchesPrefix(code, prefix)) {
        reasons.push({ themeId: theme.id, reason: { kind: "industry", code, prefix } });
        hit = true;
        break;
      }
    }
    if (!hit) {
      for (const seg of segments) {
        for (const kw of theme.segmentKeywords) {
          if (segmentHasKeyword(seg, kw)) {
            reasons.push({ themeId: theme.id, reason: { kind: "segment", keyword: kw, segment: seg } });
            hit = true;
            break;
          }
        }
        if (hit) break;
      }
    }
    if (hit && !seen.has(theme.id)) {
      seen.add(theme.id);
      themeIds.push(theme.id);
    }
  }
  return { themeIds, reasons };
}

/** 뉴스 제목·요약 키워드로 테마 매칭. 제외어가 있으면 그 테마의 키워드 매칭을 무시. */
export function matchThemesForNews(
  input: {
    title: string;
    summary?: string | null;
  },
  catalog: readonly ThemeDef[] = THEMES,
): ThemeNewsMatch {
  const text = `${input.title ?? ""}\n${input.summary ?? ""}`.normalize("NFC");
  const themeIds: ThemeId[] = [];
  const keywords: ThemeNewsMatch["keywords"] = [];
  const seen = new Set<ThemeId>();

  for (const theme of catalog) {
    const excluded = (theme.excludeKeywords ?? []).some((ex) => textHasExcludePhrase(text, ex));
    if (excluded) continue;
    for (const kw of theme.newsKeywords) {
      if (textHasKeyword(text, kw)) {
        keywords.push({ themeId: theme.id, keyword: kw });
        if (!seen.has(theme.id)) {
          seen.add(theme.id);
          themeIds.push(theme.id);
        }
        break;
      }
    }
  }
  return { themeIds, keywords };
}

function toDate(v: Date | string): Date {
  return v instanceof Date ? v : new Date(v);
}

/**
 * 주의 월요일(KST 달력, YYYY-MM-DD).
 * UTC+9로 옮긴 뒤 그 날짜의 월요일을 쓴다.
 */
export function weekStartKst(d: Date): string {
  const kst = new Date(d.getTime() + 9 * 60 * 60 * 1000);
  const y = kst.getUTCFullYear();
  const m = kst.getUTCMonth();
  const day = kst.getUTCDate();
  const dow = kst.getUTCDay(); // 0=일 (KST 달력)
  const diff = dow === 0 ? -6 : 1 - dow;
  const monday = new Date(Date.UTC(y, m, day + diff));
  return monday.toISOString().slice(0, 10);
}

function addDaysUtc(weekStart: string, days: number): string {
  const d = new Date(`${weekStart}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * 테마별 주간 언급 수. 최신 주부터 weeks개.
 * 이번 주(마지막 버킷)는 inProgress=true.
 */
export function countMentionsByWeek(
  newsRows: NewsMentionRow[],
  weeks = 4,
  now: Date = new Date(),
  catalog: readonly ThemeDef[] = THEMES,
): ThemeWeekMentions[] {
  const n = Math.max(1, Math.floor(weeks));
  const thisWeek = weekStartKst(now);
  const weekStarts: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    weekStarts.push(addDaysUtc(thisWeek, -7 * i));
  }
  const weekSet = new Set(weekStarts);

  const counts = new Map<ThemeId, Map<string, number>>();
  for (const theme of catalog) {
    counts.set(theme.id, new Map(weekStarts.map((w) => [w, 0])));
  }

  for (const row of newsRows) {
    const published = toDate(row.publishedAt);
    if (Number.isNaN(published.getTime())) continue;
    const w = weekStartKst(published);
    if (!weekSet.has(w)) continue;
    const matched = matchThemesForNews({ title: row.title, summary: row.summary }, catalog);
    for (const themeId of matched.themeIds) {
      const m = counts.get(themeId);
      if (!m) continue;
      m.set(w, (m.get(w) ?? 0) + 1);
    }
  }

  return catalog.map((theme) => {
    const m = counts.get(theme.id)!;
    return {
      themeId: theme.id,
      weeks: weekStarts.map((weekStart) => ({
        weekStart,
        count: m.get(weekStart) ?? 0,
        inProgress: weekStart === thisWeek,
      })),
    };
  });
}

/**
 * 테마별 내 평가액·비중.
 * 여러 테마면 각 테마에 전액. 시세 없으면 합계 제외 + missingQuoteCount.
 */
export function themeExposure(
  positions: ThemePosition[],
  catalog: readonly ThemeDef[] = THEMES,
): {
  rows: ThemeExposureRow[];
  totalWithQuote: number;
  hasOverlap: boolean;
} {
  const byTheme = new Map<ThemeId, { value: number; count: number; missing: number }>();
  for (const theme of catalog) {
    byTheme.set(theme.id, { value: 0, count: 0, missing: 0 });
  }

  let multiThemePositions = 0;
  let totalWithQuote = 0;
  const countedInstruments = new Set<string>();

  for (const p of positions) {
    const ids = p.themeIds.filter((id) => byTheme.has(id));
    if (ids.length === 0) continue;
    if (ids.length > 1) multiThemePositions += 1;
    const hasQuote = p.marketValue != null && Number.isFinite(p.marketValue);
    if (hasQuote && !countedInstruments.has(p.instrumentId)) {
      totalWithQuote += p.marketValue!;
      countedInstruments.add(p.instrumentId);
    }
    for (const id of ids) {
      const row = byTheme.get(id)!;
      row.count += 1;
      if (hasQuote) row.value += p.marketValue!;
      else row.missing += 1;
    }
  }

  const rows: ThemeExposureRow[] = catalog.map((theme) => {
    const r = byTheme.get(theme.id)!;
    return {
      themeId: theme.id,
      marketValue: r.value,
      weight: totalWithQuote > 0 ? r.value / totalWithQuote : null,
      positionCount: r.count,
      missingQuoteCount: r.missing,
      overlap: multiThemePositions > 0 && r.count > 0,
    };
  });

  return { rows, totalWithQuote, hasOverlap: multiThemePositions > 0 };
}

/** 지난주 대비 이번 주 언급 수 차이. */
export function mentionDelta(weeks: WeekMentionBucket[]): {
  thisWeek: number;
  lastWeek: number;
  delta: number;
} {
  const sorted = [...weeks].sort((a, b) => a.weekStart.localeCompare(b.weekStart));
  const thisWeek = sorted[sorted.length - 1]?.count ?? 0;
  const lastWeek = sorted[sorted.length - 2]?.count ?? 0;
  return { thisWeek, lastWeek, delta: thisWeek - lastWeek };
}

/** 화면 하단 고정 문구(ADR 0081). 「추천」이 들어가지만 부정 문구라 허용. */
export const FLOWS_DISCLAIMER = "기사 수와 시세를 모은 화면입니다. 종목 추천이 아닙니다.";

/** 집 사용 한정 안내(ADR 0081 2026-12-09). 「급등」「대표」 라벨은 허용. */
export const FLOWS_HOME_NOTE = "저장된 시세·시가총액으로 계산한 목록입니다. 집에서만 쓰는 화면입니다.";

/** 화면·테스트용 금지 문구. 「급등」「대표」는 허용(집 사용 계산 칸). */
export const FLOWS_BANNED_PHRASES = ["추천", "유망", "주목", "매수", "매도", "목표가"] as const;

export type ThemeRankCompany = {
  instrumentId: string;
  symbol: string;
  name: string;
  reason?: string;
  marketCap: number | null;
  marketCapAsOf?: string | null;
  periodReturn: number | null;
  quoteAsOf?: string | null;
};

export type ThemeLeaderRow = {
  instrumentId: string;
  symbol: string;
  name: string;
  reason: string;
  marketCap: number;
  marketCapAsOf: string | null;
  periodReturn: number | null;
};

export type ThemeSurgingRow = {
  instrumentId: string;
  symbol: string;
  name: string;
  reason: string;
  periodReturn: number;
  quoteAsOf: string | null;
};

/** 구성 기업 중 시가총액 상위. 시총 없는 기업 제외. */
export function rankThemeLeaders(
  companies: readonly ThemeRankCompany[],
  limit = 5,
): { rows: ThemeLeaderRow[]; marketCapAsOf: string | null } {
  const n = Math.max(0, Math.floor(limit));
  const rows = companies
    .filter((c) => c.marketCap != null && Number.isFinite(c.marketCap) && (c.marketCap as number) > 0)
    .slice()
    .sort((a, b) => (b.marketCap as number) - (a.marketCap as number))
    .slice(0, n)
    .map((c) => ({
      instrumentId: c.instrumentId,
      symbol: c.symbol,
      name: c.name,
      reason: c.reason ?? "",
      marketCap: c.marketCap as number,
      marketCapAsOf: c.marketCapAsOf ?? null,
      periodReturn: c.periodReturn,
    }));
  const marketCapAsOf =
    rows
      .map((r) => r.marketCapAsOf)
      .filter((d): d is string => !!d)
      .sort()
      .at(-1) ?? null;
  return { rows, marketCapAsOf };
}

/**
 * 구성 기업 중 기간 상승률 상위.
 * 시세 없음·등락 null·상승률≤0 제외. 오른 종목 없으면 빈 배열.
 */
export function rankThemeSurging(
  companies: readonly ThemeRankCompany[],
  limit = 5,
): { rows: ThemeSurgingRow[]; quoteAsOf: string | null } {
  const n = Math.max(0, Math.floor(limit));
  const rows = companies
    .filter(
      (c) =>
        c.periodReturn != null &&
        Number.isFinite(c.periodReturn) &&
        (c.periodReturn as number) > 0,
    )
    .slice()
    .sort((a, b) => (b.periodReturn as number) - (a.periodReturn as number))
    .slice(0, n)
    .map((c) => ({
      instrumentId: c.instrumentId,
      symbol: c.symbol,
      name: c.name,
      reason: c.reason ?? "",
      periodReturn: c.periodReturn as number,
      quoteAsOf: c.quoteAsOf ?? null,
    }));
  const quoteAsOf =
    rows
      .map((r) => r.quoteAsOf)
      .filter((d): d is string => !!d)
      .sort()
      .at(-1) ?? null;
  return { rows, quoteAsOf };
}

/** 고정 면책 문구를 뺀 뒤 금지 단어가 있으면 그 단어를 돌려준다. */
export function flowsCopyHasBannedPhrase(text: string): string | null {
  const stripped = text.split(FLOWS_DISCLAIMER).join("");
  for (const p of FLOWS_BANNED_PHRASES) {
    if (stripped.includes(p)) return p;
  }
  return null;
}
