/**
 * OpenDART `fnlttXbrl` 인스턴스에서 연결·영업부문 매출.
 * SinglAcntAll에는 부문매출이 없음(계정표만). 주석 XBRL의 OperatingSegments + Revenue만.
 */

import type { CompanySegmentRow } from "./company-profile";

function localName(qname: string): string {
  const s = qname.trim();
  const i = s.indexOf(":");
  return i >= 0 ? s.slice(i + 1) : s;
}

/** lab-ko.xml → 요소 localName → 표시 라벨(`[구성요소]` 없는 쪽 우선). */
export function parseDartXbrlKoLabels(labKoXml: string): Map<string, string> {
  const out = new Map<string, string>();
  const re = /id="Label_label_(entity\d+_([^"]+?))(?:_ko(?:_\d+)?)"[^>]*>([^<]+)</g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(labKoXml))) {
    const key = m[2] ?? "";
    const label = (m[3] ?? "").replace(/\s+/g, " ").trim();
    if (!key || !label) continue;
    const prefer = label.replace(/\s*\[구성요소\]\s*$/, "").trim() || label;
    const prev = out.get(key);
    if (!prev) {
      out.set(key, prefer);
      continue;
    }
    const prevBare = !prev.includes("[구성요소]");
    const nextBare = !prefer.includes("[구성요소]");
    if ((!prevBare && nextBare) || (prevBare === nextBare && prefer.length < prev.length)) {
      out.set(key, prefer);
    }
  }
  return out;
}

/** 공시검색 list 행에서 해당 사업연도 사업보고서 접수번호. */
export function pickDartAnnualReceipt(
  rows: readonly { report_nm?: string | null; rcept_no?: string | null }[],
  fiscalYear: number,
): string | null {
  const exact = new RegExp(`사업보고서\\s*\\(${fiscalYear}\\.`);
  for (const row of rows) {
    const nm = row.report_nm ?? "";
    const no = (row.rcept_no ?? "").trim();
    if (no && exact.test(nm)) return no;
  }
  for (const row of rows) {
    const nm = row.report_nm ?? "";
    const no = (row.rcept_no ?? "").trim();
    if (no && nm.includes("사업보고서") && nm.includes(String(fiscalYear))) return no;
  }
  return null;
}

/** KSIC 11차 지주회사(64992). 금융지주와 비금융 지주(예: 에코프로)가 같은 코드라 업종만으로 금융 여부를 못 정한다. */
export const KSIC_HOLDING_COMPANY = "64992";

/** KSIC 11차 대분류 K 「금융 및 보험업」(64~66). 지주회사 64992는 제외. */
export function isKsicFinanceIndustry(industryCode: string | null | undefined): boolean {
  const code = (industryCode ?? "").trim();
  if (code.startsWith(KSIC_HOLDING_COMPANY)) return false;
  return /^6[456]/.test(code);
}

/**
 * 부문 Revenue가 없을 때 이름만 저장할지.
 * finance=KSIC 64~66(지주 제외), holding=지주회사(공시 보고부문에 은행이 있을 때만).
 */
export type DartSegmentNamesFallback = "finance" | "holding";

export function dartSegmentNamesFallback(industryCode: string | null | undefined): DartSegmentNamesFallback | undefined {
  const code = (industryCode ?? "").trim();
  if (code.startsWith(KSIC_HOLDING_COMPANY)) return "holding";
  return isKsicFinanceIndustry(code) ? "finance" : undefined;
}

const BANK_SEGMENT = /은행|Bank/i;

type Ctx = {
  members: string[];
  start: string | null;
  end: string | null;
};

function parseContexts(instanceXml: string): Map<string, Ctx> {
  const out = new Map<string, Ctx>();
  const re = /<xbrli:context id="([^"]+)">([\s\S]*?)<\/xbrli:context>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(instanceXml))) {
    const id = m[1] ?? "";
    const body = m[2] ?? "";
    const members = [...body.matchAll(/<xbrldi:explicitMember[^>]*>([^<]+)<\/xbrldi:explicitMember>/g)].map((x) => x[1]!.trim());
    const end = body.match(/<xbrli:endDate>([^<]+)<\/xbrli:endDate>/)?.[1] ?? null;
    const start = body.match(/<xbrli:startDate>([^<]+)<\/xbrli:startDate>/)?.[1] ?? null;
    out.set(id, { members, start, end });
  }
  return out;
}

/** 영업부문·제품/서비스 세분화 멤버. CGU·영업권 축은 제외. */
function isSegmentRevenueMember(qname: string): boolean {
  const n = localName(qname);
  if (n === "MaterialReconcilingItemsMember") return false;
  if (n === "OperatingSegmentsMember" || n === "SegmentsMember") return false;
  if (/CashGeneratingUnits|Goodwill|IntangibleAssetsWithIndefinite/i.test(n)) return false;
  if (n.includes("OfOperatingSegmentsMember")) return true;
  // 하이닉스 등: SegmentsAxis + 제품유형 (DRAM/NAND…)
  if (n.includes("OfSegmentsMember")) return true;
  return false;
}

/**
 * 금융지주 보고부문 멤버. `…OfReportableSegmentsMember…`(KB·신한·우리) 또는
 * 영업부문 표의 `…OfSegmentsMember…OfOperatingSegmentsTableOfMember`(하나). 시장위험 표 등의 자회사 멤버는 제외.
 */
function isReportableSegmentMember(qname: string): boolean {
  const n = localName(qname);
  if (/BusinessCombination|Adjustment|Reconcil|Elimination/i.test(n)) return false;
  if (n.includes("OfReportableSegmentsMember")) return true;
  return n.includes("OfSegmentsMember") && n.endsWith("OfOperatingSegmentsTableOfMember");
}

/**
 * 금융사는 부문 매출 대신 이자수익·수수료수익으로 공시하므로 보고부문 이름만 돌려준다.
 * 금액은 다른 계정으로 계산해 채우지 않는다(null).
 */
function reportableSegmentNamesOnly(
  ctxs: Map<string, Ctx>,
  labels: Map<string, string>,
  fiscalYear: number,
): { rows: CompanySegmentRow[]; hasBank: boolean } {
  const rows: CompanySegmentRow[] = [];
  const seen = new Set<string>();
  let hasBank = false;
  for (const ctx of ctxs.values()) {
    if (!ctx.end?.startsWith(`${fiscalYear}-`)) continue;
    if (ctx.members.some((x) => x.includes("SeparateMember"))) continue;
    const member = ctx.members.find(isReportableSegmentMember);
    if (!member) continue;
    const name = labelForMember(member, labels).slice(0, 80);
    if (BANK_SEGMENT.test(name) || BANK_SEGMENT.test(localName(member))) hasBank = true;
    if (!name || seen.has(name)) continue;
    seen.add(name);
    rows.push({ name, amount: null });
  }
  return { rows: rows.slice(0, 30), hasBank };
}

function labelForMember(qname: string, labels: Map<string, string>): string {
  const n = localName(qname);
  if (labels.has(n)) return labels.get(n)!;
  for (const [k, v] of labels) {
    if (k.endsWith(n) || k.includes(n)) return v;
  }
  // DxDivisionMemberOfOperatingSegments... → DxDivision
  const short = n.replace(/MemberOfOperatingSegmentsMemberOfDisclosureOfOperatingSegmentsTableOfMember$/i, "")
    .replace(/Member$/i, "");
  return short || n;
}

function pickEndDate(candidates: string[], fiscalYear: number): string | null {
  const uniq = [...new Set(candidates.filter(Boolean))];
  const prefer = `${fiscalYear}-12-31`;
  if (uniq.includes(prefer)) return prefer;
  const inYear = uniq.filter((d) => d.startsWith(`${fiscalYear}-`)).sort();
  if (inYear.length) return inYear[inYear.length - 1]!;
  const next = uniq.filter((d) => d.startsWith(`${fiscalYear + 1}-`)).sort();
  if (next.length) return next[0]!;
  return uniq.sort().at(-1) ?? null;
}

/**
 * 연결(Consolidated) · 영업부문 축 · Revenue 숫자만.
 * 조정·별도·본문 저장 없음.
 */
export function parseDartXbrlOperatingSegments(input: {
  instanceXml: string;
  labKoXml?: string | null;
  fiscalYear: number;
  /**
   * 부문 Revenue가 없을 때 보고부문 이름만(금액 null) 돌려줄지(`dartSegmentNamesFallback`).
   * holding은 공시 보고부문 멤버·라벨에 은행/Bank가 있을 때만(금융지주 판별).
   * 은행 없는 금융지주는 이름을 저장하지 않음(현재 수집 대상 기준: 64992는 에코프로·4대 금융지주뿐, 2026-12-11).
   */
  namesOnlyFallback?: DartSegmentNamesFallback;
}): CompanySegmentRow[] {
  const labels = input.labKoXml ? parseDartXbrlKoLabels(input.labKoXml) : new Map<string, string>();
  const ctxs = parseContexts(input.instanceXml);
  type Hit = { amount: number; member: string; end: string };
  const hits: Hit[] = [];
  const revRe = /<(?:[^:>]+:)?Revenue(?:FromContractWithCustomerExcludingAssessedTax)?(?:\s[^>]*)?\scontextRef="([^"]+)"[^>]*>([^<]+)</g;
  let m: RegExpExecArray | null;
  while ((m = revRe.exec(input.instanceXml))) {
    const ctxId = m[1] ?? "";
    const raw = (m[2] ?? "").replace(/,/g, "").trim();
    const amount = Number(raw);
    if (!Number.isFinite(amount)) continue;
    const ctx = ctxs.get(ctxId);
    if (!ctx?.end) continue;
    const joined = ctx.members.join("|");
    if (!joined.includes("ConsolidatedMember")) continue;
    if (joined.includes("SeparateMember")) continue;
    if (!ctx.members.some(isSegmentRevenueMember)) continue;
    const member = ctx.members.find(isSegmentRevenueMember);
    if (!member) continue;
    hits.push({ amount, member, end: ctx.end });
  }
  // 일반 기업은 부문 Revenue를 못 읽으면 비운다. 금액 없는 이름만 저장하면 이전 연도 금액을 가린다.
  if (!hits.length) {
    if (!input.namesOnlyFallback) return [];
    const names = reportableSegmentNamesOnly(ctxs, labels, input.fiscalYear);
    if (input.namesOnlyFallback === "holding" && !names.hasBank) return [];
    return names.rows;
  }
  const end = pickEndDate(hits.map((h) => h.end), input.fiscalYear);
  if (!end) return [];
  const byMember = new Map<string, number>();
  for (const h of hits) {
    if (h.end !== end) continue;
    byMember.set(h.member, h.amount);
  }
  const rows: CompanySegmentRow[] = [];
  const seen = new Set<string>();
  for (const [member, amount] of byMember) {
    const name = labelForMember(member, labels).slice(0, 80);
    if (!name || seen.has(name)) continue;
    seen.add(name);
    rows.push({ name, amount });
  }
  rows.sort((a, b) => (b.amount ?? 0) - (a.amount ?? 0));
  return rows.slice(0, 30);
}
