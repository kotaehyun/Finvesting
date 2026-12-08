import { z } from "zod";
import { router, publicProcedure } from "../trpc";
import { loadGoals } from "../lib/goals";

export const goalsRouter = router({
  /** 비상금·대출 갚기 진행률. 저장 없음. */
  overview: publicProcedure
    .input(z.object({ month: z.string().regex(/^\d{4}-\d{2}$/) }).optional())
    .query(async ({ ctx, input }) => loadGoals(ctx.db, ctx.userId, input?.month)),
});
