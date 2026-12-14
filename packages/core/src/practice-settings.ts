/**
 * 차트 복기 설정(ADR 0087). 범위는 원문 「설정」 표.
 * 값 검사는 이 zod 스키마 하나.
 */
import { z } from "zod";

export const PRACTICE_FRAMES = ["1d", "1w", "1M"] as const;
export const PRACTICE_STEP_BARS = [1, 5, 10] as const;
export const PRACTICE_BUY_PCTS = [0.1, 0.25, 0.5, 1] as const;
export const PRACTICE_FILL_RULES = ["nextOpen", "thisClose"] as const;
export const PRACTICE_SYMBOL_PICKS = ["manual", "random"] as const;
export const PRACTICE_END_MODES = ["bars", "last"] as const;
export const PRACTICE_COMPARE = ["hold", "kospi", "nasdaq"] as const;
export const PRACTICE_INDICATORS = ["volume", "bollinger", "rsi", "macd"] as const;

export const practiceSettingsSchema = z
  .object({
    frame: z.enum(PRACTICE_FRAMES),
    lookback: z.number().int().min(30).max(200),
    maPeriods: z.array(z.number().int().min(2).max(240)).max(4),
    indicators: z.array(z.enum(PRACTICE_INDICATORS)),
    bollingerPeriod: z.number().int().min(2).max(240),
    bollingerMult: z.number().positive().max(10),
    rsiPeriod: z.number().int().min(2).max(240),
    macdFast: z.number().int().min(2).max(240),
    macdSlow: z.number().int().min(2).max(240),
    macdSignal: z.number().int().min(2).max(240),
    candleUp: z.string().max(32).nullable(),
    candleDown: z.string().max(32).nullable(),
    startCash: z.number().min(1_000_000).max(1_000_000_000),
    stepBars: z.union([z.literal(1), z.literal(5), z.literal(10)]),
    buyPct: z.union([z.literal(0.1), z.literal(0.25), z.literal(0.5), z.literal(1), z.literal("custom")]),
    buyQty: z.number().positive().nullable(),
    fillRule: z.enum(PRACTICE_FILL_RULES),
    costsEnabled: z.boolean(),
    blind: z.boolean(),
    symbolPick: z.enum(PRACTICE_SYMBOL_PICKS),
    endMode: z.enum(PRACTICE_END_MODES),
    endBars: z.number().int().min(1).max(500),
    compare: z.enum(PRACTICE_COMPARE),
  })
  .superRefine((v, ctx) => {
    if (v.macdFast >= v.macdSlow) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "MACD 빠른 기간은 느린 기간보다 작아야 합니다.", path: ["macdFast"] });
    }
    if (v.buyPct === "custom" && (v.buyQty == null || !(v.buyQty > 0))) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "수량 직접은 0보다 커야 합니다.", path: ["buyQty"] });
    }
  });

export type PracticeSettings = z.infer<typeof practiceSettingsSchema>;

/** 원문 「설정」 표의 기본값. */
export const PRACTICE_SETTINGS_DEFAULT: PracticeSettings = {
  frame: "1d",
  lookback: 60,
  maPeriods: [5, 20, 60],
  indicators: ["volume"],
  bollingerPeriod: 20,
  bollingerMult: 2,
  rsiPeriod: 14,
  macdFast: 12,
  macdSlow: 26,
  macdSignal: 9,
  candleUp: null,
  candleDown: null,
  startCash: 10_000_000,
  stepBars: 1,
  buyPct: 1,
  buyQty: null,
  fillRule: "nextOpen",
  costsEnabled: true,
  blind: false,
  symbolPick: "manual",
  endMode: "bars",
  endBars: 60,
  compare: "hold",
};

export function parsePracticeSettings(raw: unknown): { ok: true; settings: PracticeSettings } | { ok: false; message: string } {
  const merged = raw && typeof raw === "object" ? { ...PRACTICE_SETTINGS_DEFAULT, ...(raw as object) } : PRACTICE_SETTINGS_DEFAULT;
  const parsed = practiceSettingsSchema.safeParse(merged);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "설정 값이 범위 밖입니다." };
  return { ok: true, settings: parsed.data };
}

/** 처음 보여 줄 봉 + 끝나는 조건. last면 최소 1봉. */
export function practiceMinBars(settings: PracticeSettings): number {
  const end = settings.endMode === "bars" ? settings.endBars : 1;
  return settings.lookback + end;
}

export function compareIndexSymbol(compare: PracticeSettings["compare"]): string | null {
  if (compare === "kospi") return "^KS11";
  if (compare === "nasdaq") return "^IXIC";
  return null;
}
