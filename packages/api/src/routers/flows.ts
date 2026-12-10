import { z } from "zod";
import { router, publicProcedure } from "../trpc";
import {
  addThemePick,
  addUserFlowTheme,
  loadFlowsOverview,
  removeThemePick,
  removeUserFlowTheme,
} from "../lib/flows";

export const flowsRouter = router({
  /** 테마별 기사·구성 기업·급등·대표·내 노출. FEATURE_MONEY_FLOWS=off면 disabled. */
  overview: publicProcedure
    .input(
      z
        .object({
          weeks: z.number().int().min(1).max(16).optional(),
          period: z.enum(["1m", "3m"]).optional(),
          surgingPeriod: z.enum(["1w", "1m"]).optional(),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => loadFlowsOverview(ctx.db, ctx.userId, input)),

  /** 대표/수급 그룹에 내 테마 추가(키워드 매칭). */
  addTheme: publicProcedure
    .input(
      z.object({
        label: z.string().min(1).max(40),
        group: z.enum(["leaders", "crowded"]),
        newsKeywords: z.array(z.string().min(1).max(40)).min(1).max(20),
        segmentKeywords: z.array(z.string().min(1).max(40)).max(20).optional(),
        ksicPrefixes: z.array(z.string().min(2).max(5)).max(10).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => addUserFlowTheme(ctx.db, ctx.userId, input)),

  /** 내가 추가한 테마만 삭제. */
  removeTheme: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => removeUserFlowTheme(ctx.db, ctx.userId, input.id)),

  /** 테마에 「내가 고른 대표」추가(DB instruments 심볼). */
  addPick: publicProcedure
    .input(
      z.object({
        themeId: z.string().min(1).max(80),
        symbol: z.string().min(1).max(32),
      }),
    )
    .mutation(async ({ ctx, input }) => addThemePick(ctx.db, ctx.userId, input)),

  /** 「내가 고른 대표」삭제. */
  removePick: publicProcedure
    .input(
      z.object({
        themeId: z.string().min(1).max(80),
        symbol: z.string().min(1).max(32),
      }),
    )
    .mutation(async ({ ctx, input }) => removeThemePick(ctx.db, ctx.userId, input)),
});
