/** 연말정산 「바꿔 보면」·한도 진행. 저장하지 않음. ADR 0040·0069. */

import limitsFile from "../data/tax/year-end-limits.json";
import { assertDataFile, dataSourceLine, getValue } from "./load-data";
import {
  calculateCardDeduction,
  calculateYearEndTaxSettlement,
  type YearEndTaxInput,
  type YearEndTaxResult,
} from "./tax";

assertDataFile(limitsFile as Parameters<typeof assertDataFile>[0], "tax/year-end-limits.json");

export const YEAR_END_LIMITS_SOURCE = dataSourceLine(limitsFile.defaults);

/** JSON `effectiveFrom` 연도. 화면 연도와 다르면 「N년 귀속 기준 한도」를 붙인다. */
export const YEAR_END_LIMITS_EFFECTIVE_YEAR = Number(
  String(limitsFile.defaults.effectiveFrom ?? "").slice(0, 4),
);

export type YearEndOverrides = Partial<YearEndTaxInput>;

export type YearEndWhatIfResult = {
  base: YearEndTaxResult;
  changed: YearEndTaxResult;
  diff: {
    refundOrPayback: number;
    determinedTax: number;
  };
};

/** base에 overrides를 덮어 다시 계산. 덮어쓰기 없으면 diff 0. */
export function yearEndWhatIf(
  baseInput: YearEndTaxInput,
  overrides: YearEndOverrides = {},
): YearEndWhatIfResult {
  const base = calculateYearEndTaxSettlement(baseInput);
  const changedInput: YearEndTaxInput = { ...baseInput, ...overrides };
  const changed = calculateYearEndTaxSettlement(changedInput);
  return {
    base,
    changed,
    diff: {
      refundOrPayback: changed.refundOrPayback - base.refundOrPayback,
      determinedTax: changed.determinedTax - base.determinedTax,
    },
  };
}

export type YearEndLimitRow = {
  id: string;
  label: string;
  used: number;
  limit: number;
  remaining: number;
  article: string;
};

type LimitItem = {
  id: string;
  label: string;
  article: string;
  usedKey: string;
  limitEntryId?: string;
  grossMaxInclusive?: number | null;
  limitByGross?: Array<{ grossMaxInclusive: number | null; limitEntryId: string }>;
};

function usedAmount(input: YearEndTaxInput, key: string): number {
  switch (key) {
    case "pensionSavingsContribution":
      return Math.max(0, input.pensionSavingsContribution ?? 0);
    case "pensionIrpCombined":
      return Math.max(0, (input.pensionSavingsContribution ?? 0) + (input.irpContribution ?? 0));
    case "housingSubscriptionDeposit":
      return Math.max(0, input.housingSubscriptionDeposit ?? 0);
    case "insurancePremiumPaid":
      return Math.max(0, input.insurancePremiumPaid ?? 0);
    case "cardDeduction":
      return Math.round(
        calculateCardDeduction(
          input.grossSalary,
          input.creditCardSpent ?? 0,
          input.debitCardCashSpent ?? 0,
        ),
      );
    default:
      return 0;
  }
}

function limitFromEntry(entryId: string): number | null {
  const v = getValue(limitsFile as Parameters<typeof getValue>[0], entryId);
  if (v == null || !Number.isFinite(v) || v <= 0) return null;
  return v;
}

function resolveLimit(item: LimitItem, grossSalary: number): number | null {
  if (item.grossMaxInclusive != null && grossSalary > item.grossMaxInclusive) {
    return null;
  }
  if (item.limitEntryId) return limitFromEntry(item.limitEntryId);
  if (item.limitByGross?.length) {
    for (const tier of item.limitByGross) {
      if (tier.grossMaxInclusive == null || grossSalary <= tier.grossMaxInclusive) {
        return limitFromEntry(tier.limitEntryId);
      }
    }
  }
  return null;
}

/**
 * JSON entries에 있는 한도만. 해당·총급여 조건 없으면 목록에서 뺀다.
 * used는 입력·계산값, remaining = max(0, limit − used).
 */
export function yearEndLimitProgress(input: YearEndTaxInput): YearEndLimitRow[] {
  const items = limitsFile.items as LimitItem[];
  const rows: YearEndLimitRow[] = [];
  for (const item of items) {
    const limit = resolveLimit(item, input.grossSalary);
    if (limit == null) continue;
    const used = usedAmount(input, item.usedKey);
    rows.push({
      id: item.id,
      label: item.label,
      used,
      limit,
      remaining: Math.max(0, limit - used),
      article: item.article,
    });
  }
  return rows;
}

/** KST YYYY-MM-DD 기준, 그 해 12-31까지 남은 날. */
export function daysUntilYearEnd(todayKst: string, year = Number(todayKst.slice(0, 4))): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(todayKst)) return null;
  const end = Date.parse(`${year}-12-31T00:00:00+09:00`);
  const today = Date.parse(`${todayKst}T00:00:00+09:00`);
  if (Number.isNaN(end) || Number.isNaN(today)) return null;
  return Math.round((end - today) / 86_400_000);
}
