"use client";

import { trpc } from "@/lib/trpc";

/**
 * 비즈니스 셸 하단 상태줄. ADR 0073.
 * 원장 기준일은 overview.asOf. 수집 요약 API가 없으면 unavailable.
 */
export function BusinessStatusBar() {
  const overview = trpc.dashboard.overview.useQuery(undefined, {
    refetchOnWindowFocus: false,
    staleTime: 60_000,
  });
  const statements = trpc.statements.list.useQuery(undefined, {
    refetchOnWindowFocus: false,
    staleTime: 60_000,
  });
  const fund = trpc.market.fundamentals.useQuery(undefined, {
    refetchOnWindowFocus: false,
    staleTime: 60_000,
  });

  const ledgerAsOf = overview.data?.asOf ?? null;
  const stmtStatus = statements.data?.status;
  const fundStatus = fund.data?.status;

  const ok =
    (stmtStatus === "ok" ? 1 : 0) + (fundStatus === "ok" ? 1 : 0);
  const empty =
    (stmtStatus === "empty" ? 1 : 0) + (fundStatus === "empty" ? 1 : 0);
  const unavailable =
    (stmtStatus === "unavailable" || statements.isError ? 1 : 0) +
    (fundStatus === "unavailable" || fund.isError ? 1 : 0);
  const known = stmtStatus != null || fundStatus != null || statements.isError || fund.isError;

  return (
    <footer className="bshell-status" role="status" aria-live="polite">
      <span>
        원장 기준 {ledgerAsOf ?? (overview.isLoading ? "…" : "unavailable")}
      </span>
      <span>
        수집{" "}
        {!known
          ? overview.isLoading || statements.isLoading || fund.isLoading
            ? "…"
            : "unavailable"
          : `정상 ${ok} · 지연/빈 ${empty} · 불가 ${unavailable}`}
      </span>
    </footer>
  );
}
