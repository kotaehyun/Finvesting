"use client";

import { trpc } from "@/lib/trpc";

function fmtAt(iso: string | null): string {
  if (!iso) return "없음";
  try {
    return new Date(iso).toLocaleString("ko-KR", {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "없음";
  }
}

/**
 * 비즈니스 셸 하단 상태줄. ADR 0073.
 * 원장 기준일은 overview.asOf. 수집은 소스별 마지막 fetchedAt만 (Claude B2).
 */
export function BusinessStatusBar() {
  const overview = trpc.dashboard.overview.useQuery(undefined, {
    refetchOnWindowFocus: false,
    staleTime: 60_000,
  });
  const collect = trpc.system.collectStatus.useQuery(undefined, {
    refetchOnWindowFocus: false,
    staleTime: 60_000,
  });

  const ledgerAsOf = overview.data?.asOf ?? null;
  const sources = collect.data?.sources ?? [];

  return (
    <footer className="bshell-status" role="status" aria-live="polite">
      <span>
        원장 기준 {ledgerAsOf ?? (overview.isLoading ? "…" : "unavailable")}
      </span>
      <span>
        마지막 수집{" "}
        {collect.isLoading
          ? "…"
          : collect.data?.status === "unavailable" || collect.isError
            ? "unavailable"
            : sources.length
              ? sources.map((s) => `${s.label} ${fmtAt(s.lastSuccessAt)}`).join(" · ")
              : "empty"}
      </span>
    </footer>
  );
}
