"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { navFor } from "@finvesting/core";
import { trpc } from "@/lib/trpc";

type CmdItem = {
  id: string;
  label: string;
  href?: string;
  pending?: string;
  group: string;
};

/**
 * Ctrl/Cmd+K 명령 찾기. 비즈니스 모드 전용. ADR 0073.
 */
export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const holdings = trpc.trades.holdings.useQuery(undefined, {
    enabled: open,
    staleTime: 60_000,
  });

  const items = useMemo(() => {
    const nav: CmdItem[] = [];
    for (const g of navFor("business")) {
      for (const i of g.items) {
        nav.push({
          id: `nav:${i.href}`,
          label: `${g.label} › ${i.label}`,
          href: i.pending ? undefined : i.href,
          pending: i.pending,
          group: "메뉴",
        });
      }
    }
    const holds: CmdItem[] = (holdings.data?.positions ?? []).map((p) => {
      const m = p.market.toUpperCase();
      const isCrypto = m === "UPBIT" || m === "CRYPTO" || p.assetClass === "crypto";
      return {
        id: `hold:${p.accountId}:${p.instrumentId}`,
        label: `${p.symbol} · ${p.name}`,
        href: isCrypto
          ? "/holdings"
          : `/statements?q=${encodeURIComponent(p.symbol)}`,
        group: "보유",
      };
    });
    return [...nav, ...holds];
  }, [holdings.data?.positions]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((i) => i.label.toLowerCase().includes(needle));
  }, [items, q]);

  useEffect(() => {
    setSel(0);
  }, [q, open]);

  const close = useCallback(() => {
    setOpen(false);
    setQ("");
  }, []);

  const go = useCallback(
    (item: CmdItem | undefined) => {
      if (!item || item.pending || !item.href) return;
      close();
      router.push(item.href);
    },
    [close, router],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSel((i) => Math.min(filtered.length - 1, i + 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSel((i) => Math.max(0, i - 1));
      } else if (e.key === "Enter") {
        e.preventDefault();
        go(filtered[sel]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, filtered, sel, close, go]);

  // Tab 포커스 트랩 (Claude B6).
  useEffect(() => {
    if (!open) return;
    const onTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const root = document.querySelector(".cmd-palette");
      if (!root) return;
      const focusable = [
        ...root.querySelectorAll<HTMLElement>(
          'input, button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
        ),
      ].filter((el) => !el.hasAttribute("disabled"));
      if (!focusable.length) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      const active = document.activeElement as HTMLElement | null;
      if (e.shiftKey) {
        if (active === first || !root.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onTab, true);
    return () => window.removeEventListener("keydown", onTab, true);
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="cmd-palette-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        className="cmd-palette"
        role="dialog"
        aria-modal="true"
        aria-label="명령 찾기"
      >
        <input
          ref={inputRef}
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="메뉴·보유 종목 검색"
          aria-controls={listId}
          aria-activedescendant={filtered[sel] ? `${listId}-${filtered[sel].id}` : undefined}
        />
        <ul id={listId} role="listbox">
          {filtered.map((item, i) => (
            <li key={item.id} role="option" aria-selected={i === sel} id={`${listId}-${item.id}`}>
              <button
                type="button"
                disabled={Boolean(item.pending)}
                aria-selected={i === sel}
                onMouseEnter={() => setSel(i)}
                onClick={() => go(item)}
              >
                <span className="muted" style={{ marginRight: 8 }}>{item.group}</span>
                {item.label}
                {item.pending ? <span className="cmd-pending">준비 중</span> : null}
              </button>
            </li>
          ))}
          {!filtered.length && (
            <li>
              <button type="button" disabled>
                결과 없음
              </button>
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
