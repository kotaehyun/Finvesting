"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  buildDataTableCsv,
  filterDataTableRows,
  sortDataTableRows,
  type DataTableColumn,
  type DataTableSort,
} from "@finvesting/core";

type Row = Record<string, unknown> & { id: string };

export type DataTableCol<R extends Row = Row> = DataTableColumn & {
  /** 화면·CSV에 쓸 표시. 없으면 값 그대로. 정렬은 원본 값. */
  format?: (value: unknown, row: R) => string;
  /** 셀 className (예: up/down). */
  cellClass?: (value: unknown, row: R) => string | undefined;
};

type Props<R extends Row> = {
  storageKey: string;
  columns: DataTableCol<R>[];
  rows: R[];
  footer?: Partial<Record<string, unknown>> | null;
  onRowOpen?: (row: R) => void;
};

function readHidden(key: string, allKeys: string[]): Set<string> {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as string[];
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((k) => allKeys.includes(k)));
  } catch {
    return new Set();
  }
}

function writeHidden(key: string, hidden: Set<string>) {
  try {
    window.localStorage.setItem(key, JSON.stringify([...hidden]));
  } catch {
    /* ignore */
  }
}

function cellText<R extends Row>(col: DataTableCol<R>, row: R): string {
  const v = row[col.key];
  if (col.format) return col.format(v, row);
  if (v == null) return "—";
  return String(v);
}

export function DataTable<R extends Row>({
  storageKey,
  columns,
  rows,
  footer,
  onRowOpen,
}: Props<R>) {
  const lsKey = `finvesting_dt_cols_${storageKey}`;
  const tableId = useId();
  const [sort, setSort] = useState<DataTableSort>(null);
  const [filter, setFilter] = useState("");
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [sel, setSel] = useState(0);
  const bodyRef = useRef<HTMLTableSectionElement>(null);

  useEffect(() => {
    setHidden(readHidden(lsKey, columns.map((c) => c.key)));
  }, [lsKey, columns]);

  const visibleCols = useMemo(
    () => columns.filter((c) => !hidden.has(c.key)),
    [columns, hidden],
  );

  const visibleKeys = visibleCols.map((c) => c.key);
  const filtered = useMemo(
    () => filterDataTableRows(rows, filter, visibleKeys),
    [rows, filter, visibleKeys],
  );
  const sorted = useMemo(
    () => sortDataTableRows(filtered, sort, columns),
    [filtered, sort, columns],
  );

  useEffect(() => {
    setSel((i) => (sorted.length ? Math.min(i, sorted.length - 1) : 0));
  }, [sorted.length]);

  const toggleSort = (key: string) => {
    const col = columns.find((c) => c.key === key);
    if (!col?.sortable) return;
    setSort((cur) => {
      if (cur?.key !== key) return { key, dir: "desc" };
      if (cur.dir === "desc") return { key, dir: "asc" };
      return null;
    });
  };

  const toggleCol = (key: string) => {
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else {
        if (next.size >= columns.length - 1) return prev;
        next.add(key);
      }
      writeHidden(lsKey, next);
      return next;
    });
  };

  const exportCsv = () => {
    // 숫자 열은 원값(CSV에서 합계 가능). 표시 포맷 문자열은 넣지 않는다 (Claude B4).
    const rawRows = sorted.map((row) => {
      const out: Record<string, unknown> = {};
      for (const c of visibleCols) out[c.key] = row[c.key];
      return out;
    });
    const csv = buildDataTableCsv(visibleCols, rawRows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${storageKey}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    // 필터·열 체크박스 등 입력 중이면 j/k·Enter 단축키를 먹지 않는다 (Claude B1).
    const t = e.target as HTMLElement | null;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) {
      return;
    }
    if (!sorted.length) return;
    if (e.key === "j" || e.key === "ArrowDown") {
      e.preventDefault();
      setSel((i) => Math.min(sorted.length - 1, i + 1));
    } else if (e.key === "k" || e.key === "ArrowUp") {
      e.preventDefault();
      setSel((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter" && onRowOpen) {
      e.preventDefault();
      const row = sorted[sel];
      if (row) onRowOpen(row);
    }
  };

  return (
    <div className="data-table-wrap" onKeyDown={onKeyDown} tabIndex={0}>
      <div className="data-table-tools">
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="필터"
          aria-label="표 필터"
        />
        <button type="button" onClick={exportCsv}>CSV</button>
        <details>
          <summary>열</summary>
          <ul className="plain" style={{ padding: 8 }}>
            {columns.map((c) => (
              <li key={c.key}>
                <label style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
                  <input
                    type="checkbox"
                    checked={!hidden.has(c.key)}
                    onChange={() => toggleCol(c.key)}
                  />
                  {c.title}
                </label>
              </li>
            ))}
          </ul>
        </details>
      </div>
      <div className="table-wrap">
        <table className="data-table" id={tableId} role="grid">
          <thead>
            <tr>
              {visibleCols.map((c) => {
                const ariaSort =
                  sort?.key === c.key
                    ? sort.dir === "asc"
                      ? "ascending"
                      : "descending"
                    : c.sortable
                      ? "none"
                      : undefined;
                return (
                  <th
                    key={c.key}
                    className={c.numeric ? "num" : undefined}
                    aria-sort={ariaSort as "ascending" | "descending" | "none" | undefined}
                  >
                    {c.sortable ? (
                      <button
                        type="button"
                        className="link"
                        onClick={() => toggleSort(c.key)}
                        style={{ fontWeight: 700, color: "inherit" }}
                      >
                        {c.title}
                        {sort?.key === c.key ? (sort.dir === "asc" ? " ↑" : " ↓") : ""}
                      </button>
                    ) : (
                      c.title
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody ref={bodyRef}>
            {sorted.map((row, i) => (
              <tr
                key={row.id}
                tabIndex={i === sel ? 0 : -1}
                aria-selected={i === sel}
                onClick={() => setSel(i)}
                onDoubleClick={() => onRowOpen?.(row)}
              >
                {visibleCols.map((c) => {
                  const v = row[c.key];
                  const extra = c.cellClass?.(v, row);
                  return (
                    <td
                      key={c.key}
                      className={[c.numeric ? "num" : "", extra ?? ""].filter(Boolean).join(" ") || undefined}
                    >
                      {cellText(c, row)}
                    </td>
                  );
                })}
              </tr>
            ))}
            {!sorted.length && (
              <tr>
                <td colSpan={Math.max(1, visibleCols.length)} className="muted">
                  행이 없습니다.
                </td>
              </tr>
            )}
          </tbody>
          {footer && visibleCols.length > 0 && (
            <tfoot>
              <tr>
                {visibleCols.map((c) => (
                  <td key={c.key} className={c.numeric ? "num" : undefined}>
                    {footer[c.key] == null
                      ? ""
                      : c.format
                        ? c.format(footer[c.key], { id: "__footer__", ...footer } as R)
                        : String(footer[c.key])}
                  </td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
