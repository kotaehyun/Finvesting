import { z } from "zod";
import { router, publicProcedure } from "../trpc";
import { loadMoneyCalendar } from "../lib/money-calendar";

export const calendarRouter = router({
  /** 다가오는 돈 달력: 고정비·적금 + 세금 신고 일정(조문 달력). */
  month: publicProcedure
    .input(z.object({ month: z.string().regex(/^\d{4}-\d{2}$/) }).optional())
    .query(async ({ ctx, input }) => loadMoneyCalendar(ctx.db, ctx.userId, input?.month)),
});
