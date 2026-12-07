import chartFile from "../data/accounting/chart-douzone.json";

export interface AccountSubject {
  code: string;
  name: string;
  category: "asset" | "liability" | "equity" | "revenue" | "expense";
}

type ChartFile = {
  source: string;
  checkedAt: string | null;
  verifiedBy: string;
  accounts: AccountSubject[];
};

const chartData = chartFile as ChartFile;

/** 계정과목표. `packages/core/data/accounting/chart-douzone.json`이 SSOT. */
export const STANDARD_CHART_OF_ACCOUNTS: Record<string, AccountSubject> = Object.fromEntries(
  chartData.accounts.map((a) => [a.code, { code: a.code, name: a.name, category: a.category }]),
);

/** 코드표 메타(출처·확인자). verifiedBy가 비면 내보내기에 미확인 경고. */
export const CHART_OF_ACCOUNTS_META = {
  source: chartData.source,
  checkedAt: chartData.checkedAt,
  verifiedBy: chartData.verifiedBy,
} as const;

export function expenseFromChart(code: string): { code: string; name: string } {
  const a = STANDARD_CHART_OF_ACCOUNTS[code];
  if (!a || a.category !== "expense") {
    const fallback = STANDARD_CHART_OF_ACCOUNTS["980"];
    return { code: fallback?.code ?? "980", name: fallback?.name ?? "잡손실" };
  }
  return { code: a.code, name: a.name };
}

/** 프롬프트용 비용계정 목록(코드표 expense만). */
export const EXPENSE_CODES_PROMPT = Object.values(STANDARD_CHART_OF_ACCOUNTS)
  .filter((a) => a.category === "expense")
  .sort((a, b) => a.code.localeCompare(b.code, "en"))
  .map((a) => `${a.code} ${a.name}`)
  .join(", ");
