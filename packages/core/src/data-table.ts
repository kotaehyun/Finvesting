/**
 * 비즈니스 고밀도 표용 순수 헬퍼. ADR 0073.
 * CSV는 화면에 보이는 열·정렬 그대로, UTF-8 BOM.
 */

export type DataTableColumn<T extends string = string> = {
  key: T;
  title: string;
  sortable?: boolean;
  numeric?: boolean;
  /** CSV 숫자 형식. 기본 decimal(값 그대로). 원화 금액만 int. */
  csv?: "int" | "decimal";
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
function escapeDataTableCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

/** 숫자 열은 csv 형식에 따름. 문자 열은 엑셀 수식 주입 방지. */
function formatDataTableCsvCell(
  value: unknown,
  col: Pick<DataTableColumn, "numeric" | "csv">,
): string {
  if (col.numeric) {
    if (value == null || value === "") return "";
    const n = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(n)) return escapeDataTableCsvCell(String(value));
    if (col.csv === "int") return String(Math.round(n));
    return String(n);
  }
  let s = value == null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return escapeDataTableCsvCell(s);
}

export function buildDataTableCsv(
  columns: DataTableColumn[],
  rows: Record<string, unknown>[],
): string {
  const header = columns.map((c) => escapeDataTableCsvCell(c.title)).join(",");
  const body = rows
    .map((row) => columns.map((c) => formatDataTableCsvCell(row[c.key], c)).join(","))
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

/**
 * 분류별 당월·전월·전년동월·증감. 숫자는 입력값만 씀.
 * prev/yearAgo가 null이면 원장 없음 → 비교 null.
 * 배열이면(빈 배열 포함) 원장 있음 → 없는 분류는 0.
 */
export function buildSettleCategoryCompare(input: {
  current: CategoryAmountCount[];
  prev: CategoryAmountCount[] | null;
  yearAgo: CategoryAmountCount[] | null;
}): SettleCategoryCompareRow[] {
  const prevHasLedger = input.prev != null;
  const yearHasLedger = input.yearAgo != null;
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
    const prevAmt = prevMap.has(category)
      ? prevMap.get(category)!.amount
      : prevHasLedger
        ? 0
        : null;
    const yearAmt = yearMap.has(category)
      ? yearMap.get(category)!.amount
      : yearHasLedger
        ? 0
        : null;
    const delta = prevAmt == null ? null : current - prevAmt;
    const deltaRate =
      prevAmt == null || prevAmt === 0 ? null : (current - prevAmt) / Math.abs(prevAmt);
    rows.push({ category, current, prev: prevAmt, yearAgo: yearAmt, delta, deltaRate, count });
  }
  return rows.sort((a, b) => b.current - a.current);
}
