/**
 * 「돈의 흐름」테마 매칭·언급 수·내 노출 (ADR 0081).
 * 업종은 KSIC 앞자리, 뉴스는 키워드(영문 단어 경계).
 */
import dataFile from "../data/themes/themes.json";
import { assertDefaults } from "./load-data";

assertDefaults(dataFile, "themes/themes.json");

export type ThemeId = string;

export type ThemeDef = {
  id: ThemeId;
  label: string;
  ksicPrefixes: string[];
  newsKeywords: string[];
  segmentKeywords: string[];
  note: string;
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
export const THEMES = dataFile.themes as readonly ThemeDef[];

export function themeById(id: ThemeId): ThemeDef | undefined {
  return THEMES.find((t) => t.id === id);
}

export function listThemes(): readonly ThemeDef[] {
  return THEMES;
}

function normalizeCode(code: string | null | undefined): string {
  return (code ?? "").replace(/\D/g, "");
}

function industryMatchesPrefix(code: string, prefix: string): boolean {
  if (!code || !prefix) return false;
  return code === prefix || code.startsWith(prefix);
}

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

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** 업종 코드·사업부문명으로 테마 매칭. */
export function matchThemesForCompany(input: {
  industryCode?: string | null;
  segments?: string[] | null;
}): ThemeCompanyMatch {
  const code = normalizeCode(input.industryCode);
  const segments = (input.segments ?? []).map((s) => s.trim()).filter(Boolean);
  const themeIds: ThemeId[] = [];
  const reasons: ThemeCompanyMatch["reasons"] = [];
  const seen = new Set<ThemeId>();

  for (const theme of THEMES) {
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
          if (textHasKeyword(seg, kw)) {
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

/** 뉴스 제목·요약 키워드로 테마 매칭. */
export function matchThemesForNews(input: {
  title: string;
  summary?: string | null;
}): ThemeNewsMatch {
  const text = `${input.title ?? ""}\n${input.summary ?? ""}`.normalize("NFC");
  const themeIds: ThemeId[] = [];
  const keywords: ThemeNewsMatch["keywords"] = [];
  const seen = new Set<ThemeId>();

  for (const theme of THEMES) {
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

/** 주의 월요일(UTC 날짜 문자열 YYYY-MM-DD). 표시용 주 버킷. */
export function weekStartUtc(d: Date): string {
  const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = x.getUTCDay(); // 0=일
  const diff = day === 0 ? -6 : 1 - day;
  x.setUTCDate(x.getUTCDate() + diff);
  return x.toISOString().slice(0, 10);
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
): ThemeWeekMentions[] {
  const n = Math.max(1, Math.floor(weeks));
  const thisWeek = weekStartUtc(now);
  const weekStarts: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    weekStarts.push(addDaysUtc(thisWeek, -7 * i));
  }
  const weekSet = new Set(weekStarts);

  const counts = new Map<ThemeId, Map<string, number>>();
  for (const theme of THEMES) {
    counts.set(theme.id, new Map(weekStarts.map((w) => [w, 0])));
  }

  for (const row of newsRows) {
    const published = toDate(row.publishedAt);
    if (Number.isNaN(published.getTime())) continue;
    const w = weekStartUtc(published);
    if (!weekSet.has(w)) continue;
    const matched = matchThemesForNews({ title: row.title, summary: row.summary });
    for (const themeId of matched.themeIds) {
      const m = counts.get(themeId);
      if (!m) continue;
      m.set(w, (m.get(w) ?? 0) + 1);
    }
  }

  return THEMES.map((theme) => {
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
export function themeExposure(positions: ThemePosition[]): {
  rows: ThemeExposureRow[];
  totalWithQuote: number;
  hasOverlap: boolean;
} {
  const byTheme = new Map<ThemeId, { value: number; count: number; missing: number }>();
  for (const theme of THEMES) {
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

  const rows: ThemeExposureRow[] = THEMES.map((theme) => {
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

/** 화면·테스트용 금지 문구. */
export const FLOWS_BANNED_PHRASES = ["추천", "유망", "주목", "매수", "매도", "목표가"] as const;

/** 고정 면책 문구를 뺀 뒤 금지 단어가 있으면 그 단어를 돌려준다. */
export function flowsCopyHasBannedPhrase(text: string): string | null {
  const stripped = text.split(FLOWS_DISCLAIMER).join("");
  for (const p of FLOWS_BANNED_PHRASES) {
    if (stripped.includes(p)) return p;
  }
  return null;
}
