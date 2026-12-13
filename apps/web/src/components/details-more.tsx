"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { useUiMode } from "@/lib/ui-mode";
import { EASY } from "@/lib/easy-terms";

type Props = {
  /** localStorage 키 접미사. finvesting_details_<storageKey> */
  storageKey: string;
  children: ReactNode;
  /** 접기 버튼 라벨. 기본 「자세히 보기」 */
  label?: string;
  /** 이 해시(#…)로 들어오거나 바뀌면 펼침. 예: personal-todos */
  expandHash?: string;
};

function readStored(key: string): boolean {
  try {
    return window.localStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function writeStored(key: string, open: boolean) {
  try {
    window.localStorage.setItem(key, open ? "1" : "0");
  } catch {
    /* ignore */
  }
}

function hashMatches(expandHash: string | undefined): boolean {
  if (!expandHash || typeof window === "undefined") return false;
  return window.location.hash.replace(/^#/, "") === expandHash;
}

/**
 * 일반 모드: 「자세히 보기」로 접기. 비즈니스: 항상 펼침.
 * ADR 0074.
 */
export function DetailsMore({ storageKey, children, label = EASY.details, expandHash }: Props) {
  const mode = useUiMode();
  const panelId = useId();
  const lsKey = `finvesting_details_${storageKey}`;
  const [open, setOpen] = useState(false);
  const [hashTick, setHashTick] = useState(0);

  useEffect(() => {
    if (mode === "business") return;
    setOpen(readStored(lsKey) || hashMatches(expandHash));
  }, [lsKey, mode, expandHash]);

  useEffect(() => {
    if (mode === "business" || !expandHash) return;
    const onHash = () => {
      if (!hashMatches(expandHash)) return;
      setOpen(true);
      writeStored(lsKey, true);
      setHashTick((n) => n + 1);
    };
    window.addEventListener("hashchange", onHash);
    if (hashMatches(expandHash)) onHash();
    return () => window.removeEventListener("hashchange", onHash);
  }, [expandHash, lsKey, mode]);

  useEffect(() => {
    if (mode === "business" || !open || !expandHash || !hashMatches(expandHash)) return;
    // 펼친 직후만 맞춘다. 검색 결과가 커지는 동안은 다시 맞추고, 사용자 조작이나 1.5초 뒤에는 끌어당기지 않는다.
    let stopped = false;
    let programmatic = false;
    const scroll = () => {
      if (stopped) return;
      programmatic = true;
      document.getElementById(expandHash)?.scrollIntoView({ block: "start" });
      window.setTimeout(() => {
        programmatic = false;
      }, 80);
    };
    scroll();
    const panel = document.getElementById(panelId);
    const ro = panel && typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => scroll()) : null;
    if (panel && ro) ro.observe(panel);

    const stop = () => {
      if (stopped) return;
      stopped = true;
      ro?.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
      window.removeEventListener("scroll", onScroll);
    };
    const onScroll = () => {
      if (!programmatic) stop();
    };
    const timer = window.setTimeout(stop, 1500);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => stop();
  }, [open, expandHash, mode, hashTick, panelId]);

  if (mode === "business") {
    return <>{children}</>;
  }

  const toggle = () => {
    setOpen((v) => {
      const next = !v;
      writeStored(lsKey, next);
      return next;
    });
  };

  return (
    <div className="details-more">
      <button
        type="button"
        className="details-more-toggle"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggle}
      >
        {label}
      </button>
      {open ? (
        <div id={panelId} className="details-more-panel">
          {children}
        </div>
      ) : null}
    </div>
  );
}
