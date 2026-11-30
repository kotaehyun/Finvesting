import { z } from "zod";
import { router, publicProcedure } from "../trpc";
import { loadSettle } from "../lib/settle";

export const settleRouter = router({
  /** 결산(N1) + 세전 흐름(N2). core stub이 todo여도 껍데기는 내려준다. */
  report: publicProcedure
    .input(
      z
        .object({
          month: z.string().regex(/^\d{4}-\d{2}$/).optional(),
          period: z.enum(["month", "year"]).optional(),
        })
        .optional(),
    )
    .query(async ({ ctx, input }) => loadSettle(ctx.db, ctx.userId, input)),
});
