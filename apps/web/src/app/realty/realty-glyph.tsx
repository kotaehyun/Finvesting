"use client";

import { useUiMode } from "@/lib/ui-mode";

/** 비즈니스만 이모지·아이콘. 일반 모드는 렌더하지 않는다. */
export function RealtyGlyph({ children }: { children: string }) {
  const mode = useUiMode();
  if (mode === "personal") return null;
  return <span>{children}</span>;
}
