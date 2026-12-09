import { z } from "zod";
import { router, publicProcedure } from "../trpc";
import { addUserFlowTheme, loadFlowsOverview, removeUserFlowTheme } from "../lib/flows";

export const flowsRouter = router({
  /** 테마별 기사·구성 기업·내 노출. FEATURE_MONEY_FLOWS=off면 disabled. */
  overview: publicProcedure
    .input(
      z
        .object({
          weeks: z.number().int().min(1).max(16).optional(),
          period: z.enum(["1m", "3m"]).optional(),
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
});
