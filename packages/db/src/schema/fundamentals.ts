import { pgTable, uuid, text, numeric, date, integer, jsonb, timestamp, uniqueIndex, index } from "drizzle-orm/pg-core";
import { instruments } from "./investments";

// 재무제표 원본 (기간 단위). 항목은 jsonb로 유연하게 보관하고, 자주 쓰는 값은 fundamentals 스냅샷에 정규화.
// source: "dart"(한국 금감원) | "edgar"(미국 SEC) | "yahoo"
export const financialStatements = pgTable("financial_statements", {
  id: uuid("id").primaryKey().defaultRandom(),
  instrumentId: uuid("instrument_id").notNull().references(() => instruments.id),
  fiscalYear: integer("fiscal_year").notNull(),
  fiscalPeriod: text("fiscal_period").notNull(),   // "FY" | "Q1" | "Q2" | "Q3" | "Q4" | "H1"
  statement: text("statement").notNull(),          // "income" | "balance" | "cashflow"
  consolidated: text("consolidated").notNull().default("CFS"), // CFS 연결 | OFS 별도
  currency: text("currency").notNull().default("KRW"),
  periodEnd: date("period_end"),
  items: jsonb("items").notNull(),                 // { revenue: 123, operating_income: 45, net_income: 30, ... } 표준화 키
  raw: jsonb("raw"),                               // 원본 응답 보존
  source: text("source").notNull(),
  fetchedAt: timestamp("fetched_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("fs_uq").on(t.instrumentId, t.fiscalYear, t.fiscalPeriod, t.statement, t.consolidated, t.source),
  index("fs_instrument_idx").on(t.instrumentId),
  index("fs_fetched_at_idx").on(t.fetchedAt),
]);

// 펀더멘털 스냅샷 (일 단위): 시총, PER, PBR, EPS, ROE, 배당수익률 등. 스크리너·챗봇 컨텍스트용.
export const fundamentals = pgTable("instrument_fundamentals", {
  id: uuid("id").primaryKey().defaultRandom(),
  instrumentId: uuid("instrument_id").notNull().references(() => instruments.id),
  date: date("date").notNull(),
  marketCap: numeric("market_cap", { precision: 24, scale: 0 }),
  per: numeric("per", { precision: 12, scale: 4 }),
  forwardPer: numeric("forward_per", { precision: 12, scale: 4 }),
  pbr: numeric("pbr", { precision: 12, scale: 4 }),
  eps: numeric("eps", { precision: 20, scale: 4 }),
  roe: numeric("roe", { precision: 10, scale: 4 }),
  dividendYield: numeric("dividend_yield", { precision: 10, scale: 4 }),
  revenueTtm: numeric("revenue_ttm", { precision: 24, scale: 0 }),
  netIncomeTtm: numeric("net_income_ttm", { precision: 24, scale: 0 }),
  debtToEquity: numeric("debt_to_equity", { precision: 12, scale: 4 }),
  beta: numeric("beta", { precision: 8, scale: 4 }),
  extra: jsonb("extra"),                           // 소스별 추가 지표 (finviz 스타일 등)
  source: text("source").notNull(),
  fetchedAt: timestamp("fetched_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex("fund_uq").on(t.instrumentId, t.date, t.source)]);

// 외부 식별자 매핑: DART 고유번호, SEC CIK, 야후 티커 등
export const instrumentIdentifiers = pgTable("instrument_identifiers", {
  id: uuid("id").primaryKey().defaultRandom(),
  instrumentId: uuid("instrument_id").notNull().references(() => instruments.id),
  provider: text("provider").notNull(),  // "dart" | "sec" | "yahoo" | "kis"
  externalId: text("external_id").notNull(), // corp_code / CIK / ticker
}, (t) => [uniqueIndex("ident_uq").on(t.provider, t.externalId), index("ident_instrument_idx").on(t.instrumentId)]);

/** 기업개황(연도 없음). DART company.json / SEC submissions. */
export const companyOverviews = pgTable("company_overviews", {
  id: uuid("id").primaryKey().defaultRandom(),
  instrumentId: uuid("instrument_id").notNull().references(() => instruments.id),
  source: text("source").notNull(), // dart | edgar
  corpName: text("corp_name"),
  corpNameEn: text("corp_name_en"),
  stockName: text("stock_name"),
  ceo: text("ceo"),
  corpClass: text("corp_class"),
  address: text("address"),
  homepage: text("homepage"),
  irUrl: text("ir_url"),
  phone: text("phone"),
  industryCode: text("industry_code"),
  industryName: text("industry_name"),
  establishedOn: date("established_on"),
  fiscalMonth: text("fiscal_month"),
  items: jsonb("items"),
  raw: jsonb("raw"),
  fetchedAt: timestamp("fetched_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("company_overview_uq").on(t.instrumentId, t.source),
  index("company_overview_instrument_idx").on(t.instrumentId),
]);

/**
 * 연도별 기업정보 칸. kind: holders | dividend | segment.
 * items는 표준 배열(jsonb). 본문·추측 숫자 없음.
 */
export const companyYearFacts = pgTable("company_year_facts", {
  id: uuid("id").primaryKey().defaultRandom(),
  instrumentId: uuid("instrument_id").notNull().references(() => instruments.id),
  fiscalYear: integer("fiscal_year").notNull(),
  reportCode: text("report_code").notNull().default("11011"),
  kind: text("kind").notNull(), // holders | dividend | segment
  items: jsonb("items").notNull(),
  source: text("source").notNull(),
  raw: jsonb("raw"),
  fetchedAt: timestamp("fetched_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("company_year_fact_uq").on(t.instrumentId, t.fiscalYear, t.reportCode, t.kind, t.source),
  index("company_year_fact_instrument_idx").on(t.instrumentId),
]);

// DART 정기보고서 감사인·감사의견. 감사보고서 본문(PDF/XML)은 저장하지 않는다.
export const auditReports = pgTable("audit_reports", {
  id: uuid("id").primaryKey().defaultRandom(),
  instrumentId: uuid("instrument_id").notNull().references(() => instruments.id),
  fiscalYear: integer("fiscal_year").notNull(),
  reportCode: text("report_code").notNull().default("11011"), // 11011 사업보고서
  auditor: text("auditor"),
  opinion: text("opinion"),
  emphasis: text("emphasis"),
  keyAuditMatters: text("key_audit_matters"),
  receiptNo: text("receipt_no"),
  settledOn: date("settled_on"),
  source: text("source").notNull(),
  raw: jsonb("raw"),
  fetchedAt: timestamp("fetched_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  uniqueIndex("audit_uq").on(t.instrumentId, t.fiscalYear, t.reportCode, t.source),
  index("audit_instrument_idx").on(t.instrumentId),
]);
