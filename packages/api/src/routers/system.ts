import { sql } from "drizzle-orm";
import { financialStatements, macroIndicators, news, quotes } from "@finvesting/db";
import { router, publicProcedure } from "../trpc";

type CollectSource = {
  id: string;
  label: string;
  lastSuccessAt: string | null;
  status: "ok" | "empty" | "unavailable";
};

/**
 * 수집 소스별 마지막 fetchedAt만. 「정상 N」판정 없이 시각을 보여 준다 (Claude B2).
 */
export const systemRouter = router({
  collectStatus: publicProcedure.query(async ({ ctx }) => {
    try {
      const [[q], [n], [m], [s]] = await Promise.all([
        ctx.db.select({ at: sql<Date | string | null>`max(${quotes.fetchedAt})` }).from(quotes),
        ctx.db.select({ at: sql<Date | string | null>`max(${news.fetchedAt})` }).from(news),
        ctx.db
          .select({ at: sql<Date | string | null>`max(${macroIndicators.fetchedAt})` })
          .from(macroIndicators),
        ctx.db
          .select({ at: sql<Date | string | null>`max(${financialStatements.fetchedAt})` })
          .from(financialStatements),
      ]);

      const toIso = (v: Date | string | null | undefined): string | null => {
        if (v == null) return null;
        const d = v instanceof Date ? v : new Date(v);
        return Number.isNaN(d.getTime()) ? null : d.toISOString();
      };

      const sources: CollectSource[] = [
        { id: "quotes", label: "시세", lastSuccessAt: toIso(q?.at), status: q?.at ? "ok" : "empty" },
        { id: "news", label: "뉴스", lastSuccessAt: toIso(n?.at), status: n?.at ? "ok" : "empty" },
        { id: "macro", label: "거시", lastSuccessAt: toIso(m?.at), status: m?.at ? "ok" : "empty" },
        {
          id: "statements",
          label: "재무제표",
          lastSuccessAt: toIso(s?.at),
          status: s?.at ? "ok" : "empty",
        },
      ];

      return { status: "ok" as const, sources };
    } catch {
      return { status: "unavailable" as const, sources: [] as CollectSource[] };
    }
  }),
});
