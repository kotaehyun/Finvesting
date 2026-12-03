/**
 * 비즈니스 고밀도 표용 순수 헬퍼. ADR 0073.
 * CSV는 화면에 보이는 열·정렬 그대로, UTF-8 BOM.
 */

export type DataTableColumn<T extends string = string> = {
  key: T;
  title: string;
  sortable?: boolean;
  numeric?: boolean;
};

export type DataTableSort = { key: string; dir: "asc" | "desc" } | null;

export function compareDataTableValues(a: unknown, b: unknown, numeric: boolean): number {
  if (a == null && b == null) return 0;
  if (a == null) return 1;
  if (b == null) return -1;
  if (numeric) {
    const na = Number(a);
    const nb = Number(b);
    if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb;
  }
  return String(a).localeCompare(String(b), "ko");
}

export function sortDataTableRows<R extends Record<string, unknown>>(
  rows: R[],
  sort: DataTableSort,
  columns: DataTableColumn[],
): R[] {
  if (!sort) return rows;
  const col = columns.find((c) => c.key === sort.key);
  const numeric = Boolean(col?.numeric);
  const dir = sort.dir === "asc" ? 1 : -1;
  return [...rows].sort(
    (a, b) => dir * compareDataTableValues(a[sort.key], b[sort.key], numeric),
  );
}

export function filterDataTableRows<R extends Record<string, unknown>>(
  rows: R[],
  query: string,
  visibleKeys: string[],
): R[] {
  const q = query.trim().toLowerCase();
  if (!q) return rows;
  return rows.filter((row) =>
    visibleKeys.some((k) => String(row[k] ?? "").toLowerCase().includes(q)),
  );
}

/** 셀 값을 CSV 필드로. 따옴표·콤마·개행 이스케이프. form-csv의 csvEscape와 이름 충돌 피함. */
function escapeDataTableCsvCell(value: unknown): string {
  const s = value == null ? "" : String(value);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export function buildDataTableCsv(
  columns: DataTableColumn[],
  rows: Record<string, unknown>[],
): string {
  const header = columns.map((c) => escapeDataTableCsvCell(c.title)).join(",");
  const body = rows
    .map((row) => columns.map((c) => escapeDataTableCsvCell(row[c.key])).join(","))
    .join("\r\n");
  return `\uFEFF${header}\r\n${body}`;
}

export type SettleCategoryCompareRow = {
  category: string;
  current: number;
  prev: number | null;
  yearAgo: number | null;
  delta: number | null;
  deltaRate: number | null;
  count: number;
};

export type CategoryAmountCount = {
  category: string;
  amount: number;
  count: number;
};

/** 분류별 당월·전월·전년동월·증감. 숫자는 입력값만 씀. */
export function buildSettleCategoryCompare(input: {
  current: CategoryAmountCount[];
  prev: CategoryAmountCount[] | null;
  yearAgo: CategoryAmountCount[] | null;
}): SettleCategoryCompareRow[] {
  const prevMap = new Map((input.prev ?? []).map((r) => [r.category, r]));
  const yearMap = new Map((input.yearAgo ?? []).map((r) => [r.category, r]));
  const keys = new Set<string>([
    ...input.current.map((r) => r.category),
    ...prevMap.keys(),
    ...yearMap.keys(),
  ]);
  const rows: SettleCategoryCompareRow[] = [];
  for (const category of keys) {
    const cur = input.current.find((r) => r.category === category);
    const current = cur?.amount ?? 0;
    const count = cur?.count ?? 0;
    const prevAmt = prevMap.has(category) ? prevMap.get(category)!.amount : null;
    const yearAmt = yearMap.has(category) ? yearMap.get(category)!.amount : null;
    const delta = prevAmt == null ? null : current - prevAmt;
    const deltaRate =
      prevAmt == null || prevAmt === 0 ? null : (current - prevAmt) / Math.abs(prevAmt);
    rows.push({ category, current, prev: prevAmt, yearAgo: yearAmt, delta, deltaRate, count });
  }
  return rows.sort((a, b) => b.current - a.current);
}
