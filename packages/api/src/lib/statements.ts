import { and, desc, eq } from "drizzle-orm";
import {
  auditReports,
  companyOverviews,
  companyYearFacts,
  financialStatements,
  instruments,
  type Db,
} from "@finvesting/db";
import {
  asStatementItems,
  auditorSite,
  dartViewerUrl,
  formatStatementContext,
  goingConcernMentioned,
  lookupServices,
  alignStatementRows,
  dedupeDividendRows,
  defaultStatementYear,
  statementRatiosForPeriod,
  type AuditBrief,
  type CompanyDividendRow,
  type CompanyHolder,
  type CompanyOverview,
  type CompanySegmentRow,
} from "@finvesting/core";

function toAudit(row: typeof auditReports.$inferSelect): AuditBrief {
  return {
    fiscalYear: row.fiscalYear,
    auditor: row.auditor,
    opinion: row.opinion,
    emphasis: row.emphasis,
    keyAuditMatters: row.keyAuditMatters,
    receiptNo: row.receiptNo,
  };
}

export async function listStatementInstruments(db: Db) {
  const fsRows = await db.select({
    instrumentId: financialStatements.instrumentId,
    fiscalYear: financialStatements.fiscalYear,
    source: financialStatements.source,
  }).from(financialStatements);
  const auRows = await db.select({
    instrumentId: auditReports.instrumentId,
    fiscalYear: auditReports.fiscalYear,
    source: auditReports.source,
    opinion: auditReports.opinion,
  }).from(auditReports);
  const byId = new Map<string, { years: Set<number>; sources: Set<string>; opinions: Set<string> }>();
  const touch = (instrumentId: string, fiscalYear: number, source: string) => {
    const cur = byId.get(instrumentId) ?? { years: new Set<number>(), sources: new Set<string>(), opinions: new Set<string>() };
    cur.years.add(fiscalYear);
    cur.sources.add(source);
    byId.set(instrumentId, cur);
    return cur;
  };
  for (const r of fsRows) touch(r.instrumentId, r.fiscalYear, r.source);
  for (const r of auRows) {
    const cur = touch(r.instrumentId, r.fiscalYear, r.source);
    if (r.opinion) cur.opinions.add(r.opinion);
  }
  if (!byId.size) return [];
  const insts = await db.select({
    id: instruments.id,
    symbol: instruments.symbol,
    name: instruments.name,
    market: instruments.market,
  }).from(instruments);
  return insts
    .filter((i) => byId.has(i.id))
    .map((i) => {
      const m = byId.get(i.id)!;
      return {
        ...i,
        years: [...m.years].sort((a, b) => b - a),
        sources: [...m.sources],
        opinions: [...m.opinions],
      };
    });
}

export async function loadStatementBundle(db: Db, instrumentId: string, year?: number) {
  const [inst] = await db.select({
    id: instruments.id,
    symbol: instruments.symbol,
    name: instruments.name,
    market: instruments.market,
  }).from(instruments).where(eq(instruments.id, instrumentId)).limit(1);
  if (!inst) return null;

  const fsAll = await db.select().from(financialStatements)
    .where(eq(financialStatements.instrumentId, instrumentId))
    .orderBy(desc(financialStatements.fiscalYear));
  const auAll = await db.select().from(auditReports)
    .where(eq(auditReports.instrumentId, instrumentId))
    .orderBy(desc(auditReports.fiscalYear));
  const years = [...new Set([...fsAll.map((r) => r.fiscalYear), ...auAll.map((r) => r.fiscalYear)])].sort((a, b) => b - a);
  const fiscalYear = year != null && years.includes(year)
    ? year
    : (defaultStatementYear(fsAll) ?? years[0]);
  if (fiscalYear == null) {
    const [overviewRow] = await db
      .select({
        corpName: companyOverviews.corpName,
        corpNameEn: companyOverviews.corpNameEn,
        stockName: companyOverviews.stockName,
        ceo: companyOverviews.ceo,
        corpClass: companyOverviews.corpClass,
        address: companyOverviews.address,
        homepage: companyOverviews.homepage,
        irUrl: companyOverviews.irUrl,
        phone: companyOverviews.phone,
        industryCode: companyOverviews.industryCode,
        industryName: companyOverviews.industryName,
        establishedOn: companyOverviews.establishedOn,
        fiscalMonth: companyOverviews.fiscalMonth,
        source: companyOverviews.source,
      })
      .from(companyOverviews)
      .where(eq(companyOverviews.instrumentId, instrumentId))
      .orderBy(desc(companyOverviews.fetchedAt))
      .limit(1);
    return {
      instrument: inst, fiscalYear: null, fiscalPeriod: null, years, income: {}, balance: {}, cashflow: {}, ratios: {},
      audit: null,
      overview: overviewRow
        ? {
          corpName: overviewRow.corpName,
          corpNameEn: overviewRow.corpNameEn,
          stockName: overviewRow.stockName,
          ceo: overviewRow.ceo,
          corpClass: overviewRow.corpClass,
          address: overviewRow.address,
          homepage: overviewRow.homepage,
          irUrl: overviewRow.irUrl,
          phone: overviewRow.phone,
          industryCode: overviewRow.industryCode,
          industryName: overviewRow.industryName,
          establishedOn: overviewRow.establishedOn,
          fiscalMonth: overviewRow.fiscalMonth,
          source: overviewRow.source,
        } satisfies CompanyOverview
        : null,
      holders: null,
      dividends: null,
      segments: null,
      context: "",
      lookups: lookupServices(inst.symbol || inst.name),
    };
  }
  const fs = fsAll.filter((r) => r.fiscalYear === fiscalYear);
  const aligned = alignStatementRows(fs);
  const fiscalPeriod = aligned.period;
  const income = asStatementItems(aligned.income?.items);
  const balance = asStatementItems(aligned.balance?.items);
  const cashflow = asStatementItems(aligned.cashflow?.items);
  const currency = aligned.income?.currency ?? aligned.balance?.currency ?? aligned.cashflow?.currency ?? "KRW";
  const au = auAll.find((r) => r.fiscalYear === fiscalYear) ?? null;
  const audit = au ? toAudit(au) : null;
  const [overviewRow] = await db
    .select({
      corpName: companyOverviews.corpName,
      corpNameEn: companyOverviews.corpNameEn,
      stockName: companyOverviews.stockName,
      ceo: companyOverviews.ceo,
      corpClass: companyOverviews.corpClass,
      address: companyOverviews.address,
      homepage: companyOverviews.homepage,
      irUrl: companyOverviews.irUrl,
      phone: companyOverviews.phone,
      industryCode: companyOverviews.industryCode,
      industryName: companyOverviews.industryName,
      establishedOn: companyOverviews.establishedOn,
      fiscalMonth: companyOverviews.fiscalMonth,
      source: companyOverviews.source,
    })
    .from(companyOverviews)
    .where(eq(companyOverviews.instrumentId, instrumentId))
    .orderBy(desc(companyOverviews.fetchedAt))
    .limit(1);
  const overview = overviewRow
    ? ({
      corpName: overviewRow.corpName,
      corpNameEn: overviewRow.corpNameEn,
      stockName: overviewRow.stockName,
      ceo: overviewRow.ceo,
      corpClass: overviewRow.corpClass,
      address: overviewRow.address,
      homepage: overviewRow.homepage,
      irUrl: overviewRow.irUrl,
      phone: overviewRow.phone,
      industryCode: overviewRow.industryCode,
      industryName: overviewRow.industryName,
      establishedOn: overviewRow.establishedOn,
      fiscalMonth: overviewRow.fiscalMonth,
      source: overviewRow.source,
    } satisfies CompanyOverview)
    : null;

  // raw(jsonb)는 화면·컨텍스트에 안 씀. select * 하면 플래너가 pg_statistic toast를
  // 읽다 손상 시 「missing chunk … pg_toast_2619」로 묶음 전체가 실패한다.
  const yearFacts = await db
    .select({
      kind: companyYearFacts.kind,
      items: companyYearFacts.items,
    })
    .from(companyYearFacts)
    .where(
      and(
        eq(companyYearFacts.instrumentId, instrumentId),
        eq(companyYearFacts.fiscalYear, fiscalYear),
      ),
    );
  const holdersRaw = (yearFacts.find((f) => f.kind === "holders")?.items ?? null) as CompanyHolder[] | null;
  const dividendsRaw = (yearFacts.find((f) => f.kind === "dividend")?.items ?? null) as CompanyDividendRow[] | null;
  const segmentsRaw = (yearFacts.find((f) => f.kind === "segment")?.items ?? null) as CompanySegmentRow[] | null;
  const holders = Array.isArray(holdersRaw) && holdersRaw.length ? holdersRaw : null;
  const dividends = Array.isArray(dividendsRaw) && dividendsRaw.length ? dedupeDividendRows(dividendsRaw) : null;
  const segments = Array.isArray(segmentsRaw) && segmentsRaw.length ? segmentsRaw : null;

  const context = formatStatementContext({
    symbol: inst.symbol,
    name: inst.name,
    fiscalYear,
    fiscalPeriod,
    currency,
    income,
    balance,
    cashflow,
    audit,
    overview,
    holders,
    dividends,
    segments,
  });

  return {
    instrument: inst,
    fiscalYear,
    fiscalPeriod,
    years,
    currency,
    income,
    balance,
    cashflow,
    ratios: statementRatiosForPeriod({ ...income, ...balance, ...cashflow }, fiscalPeriod),
    audit: audit
      ? {
        ...audit,
        goingConcern: goingConcernMentioned(audit.emphasis, audit.keyAuditMatters, audit.opinion),
        dartUrl: audit.receiptNo ? dartViewerUrl(audit.receiptNo) : null,
        auditorSite: auditorSite(audit.auditor),
      }
      : null,
    overview,
    holders,
    dividends,
    segments,
    lookups: lookupServices(inst.symbol || inst.name),
    context,
  };
}
