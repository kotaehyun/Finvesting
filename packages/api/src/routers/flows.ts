import { z } from "zod";
import { router, publicProcedure } from "../trpc";
import { loadFlowsOverview } from "../lib/flows";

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
});
