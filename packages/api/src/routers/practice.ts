import { z } from "zod";
import { router, publicProcedure } from "../trpc";
import {
  deletePracticePreset,
  finishPracticeSession,
  getPracticeSession,
  listPracticePresets,
  listPracticeSymbols,
  practiceHistory,
  practiceStartDates,
  savePracticePreset,
  startPracticeSession,
  stepPracticeSession,
} from "../lib/practice";
import { learnExample } from "../lib/learn";

const settingsInput = z.unknown().optional();

export const practiceRouter = router({
  symbols: publicProcedure.input(z.object({ settings: settingsInput }).optional()).query(({ ctx, input }) =>
    listPracticeSymbols(ctx.db, input?.settings),
  ),
  learn: publicProcedure
    .input(z.object({ instrumentId: z.string().uuid().optional() }).optional())
    .query(({ ctx, input }) => learnExample(ctx.db, input?.instrumentId)),
  startDates: publicProcedure
    .input(z.object({ instrumentId: z.string().uuid(), settings: settingsInput }))
    .query(({ ctx, input }) => practiceStartDates(ctx.db, input.instrumentId, input.settings)),
  start: publicProcedure
    .input(
      z.object({
        instrumentId: z.string().uuid().nullable().optional(),
        startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
        random: z.boolean().optional(),
        settings: settingsInput,
      }),
    )
    .mutation(({ ctx, input }) => startPracticeSession(ctx.db, ctx.userId, input)),
  step: publicProcedure
    .input(z.object({ sessionId: z.string().uuid(), action: z.enum(["buy", "sell", "hold"]) }))
    .mutation(({ ctx, input }) => stepPracticeSession(ctx.db, ctx.userId, input.sessionId, input.action)),
  finish: publicProcedure
    .input(z.object({ sessionId: z.string().uuid() }))
    .mutation(({ ctx, input }) => finishPracticeSession(ctx.db, ctx.userId, input.sessionId)),
  session: publicProcedure
    .input(z.object({ sessionId: z.string().uuid() }))
    .query(({ ctx, input }) => getPracticeSession(ctx.db, ctx.userId, input.sessionId)),
  history: publicProcedure.query(({ ctx }) => practiceHistory(ctx.db, ctx.userId)),
  presets: publicProcedure.query(({ ctx }) => listPracticePresets(ctx.db, ctx.userId)),
  presetSave: publicProcedure
    .input(
      z.object({
        id: z.string().uuid().optional(),
        name: z.string().min(1).max(40),
        settings: z.unknown().default({}),
        isDefault: z.boolean().optional(),
      }),
    )
    .mutation(({ ctx, input }) => savePracticePreset(ctx.db, ctx.userId, input)),
  presetDelete: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(({ ctx, input }) => deletePracticePreset(ctx.db, ctx.userId, input.id)),
});
