import { z } from "zod";
import { and, asc, eq } from "drizzle-orm";
import { expenseAccountMaps, type Db } from "@finvesting/db";
import {
  EXPENSE_CODES_PROMPT,
  EXPENSE_MAP_SEEDS,
  STANDARD_CHART_OF_ACCOUNTS,
  type ExpenseMapRole,
  type ExpenseMapRule,
} from "@finvesting/core";
import { createProvider, EXPENSE_MAP_SUGGEST_SYSTEM, buildContextBlock } from "@finvesting/ai";
import { TRPCError } from "@trpc/server";
import { router, publicProcedure } from "../trpc";

const roleZ = z.enum(["personal", "business", "corporation"]);
const AI_SUGGEST_TIMEOUT_MS = 20_000;

function normalizeAccount(code: string, name: string): { accountCode: string; accountName: string } {
  const chart = STANDARD_CHART_OF_ACCOUNTS[code];
  if (chart?.category === "expense") {
    return { accountCode: chart.code, accountName: chart.name };
  }
  // 허용 목록 밖이면 이름만 정리해 두되, 시드·AI는 표준만 쓰도록 UI·프롬프트에서 막음
  return { accountCode: code, accountName: name };
}

function normalizeMatchKey(raw: string): string {
  return raw.trim().toLowerCase();
}

function pgErrorCode(err: unknown): string | undefined {
  if (!err || typeof err !== "object") return undefined;
  const e = err as { code?: unknown; cause?: unknown };
  if (typeof e.code === "string") return e.code;
  if (e.cause && typeof e.cause === "object" && typeof (e.cause as { code?: unknown }).code === "string") {
    return (e.cause as { code: string }).code;
  }
  return undefined;
}

function throwMapWriteError(err: unknown): never {
  if (pgErrorCode(err) === "23505") {
    throw new TRPCError({ code: "CONFLICT", message: "같은 매칭 키가 이미 있습니다." });
  }
  console.error("[expenseMap] write failed", err);
  throw new TRPCError({
    code: "INTERNAL_SERVER_ERROR",
    message: err instanceof Error ? err.message : String(err),
  });
}

function parseSuggestJson(text: string): Array<{
  matchKey: string;
  accountCode: string;
  accountName: string;
  note?: string;
}> {
  const trimmed = text.trim();
  const start = trimmed.indexOf("[");
  const end = trimmed.lastIndexOf("]");
  if (start < 0 || end <= start) return [];
  try {
    const raw = JSON.parse(trimmed.slice(start, end + 1)) as unknown;
    if (!Array.isArray(raw)) return [];
    return raw
      .map((item) => {
        if (!item || typeof item !== "object") return null;
        const o = item as Record<string, unknown>;
        const matchKey = typeof o.matchKey === "string" ? o.matchKey.trim() : "";
        const accountCode = typeof o.accountCode === "string" ? o.accountCode.trim() : "";
        const accountName = typeof o.accountName === "string" ? o.accountName.trim() : "";
        const note = typeof o.note === "string" ? o.note.trim() : undefined;
        if (!matchKey || !accountCode || !accountName) return null;
        const norm = normalizeAccount(accountCode, accountName);
        if (!STANDARD_CHART_OF_ACCOUNTS[norm.accountCode] || STANDARD_CHART_OF_ACCOUNTS[norm.accountCode]!.category !== "expense") {
          return null;
        }
        return { matchKey, accountCode: norm.accountCode, accountName: norm.accountName, note };
      })
      .filter((x): x is NonNullable<typeof x> => x != null);
  } catch {
    return [];
  }
}

export const expenseMapRouter = router({
  list: publicProcedure
    .input(z.object({ businessRole: roleZ }))
    .query(async ({ ctx, input }) => {
      const rows = await ctx.db
        .select()
        .from(expenseAccountMaps)
        .where(
          and(
            eq(expenseAccountMaps.userId, ctx.userId),
            eq(expenseAccountMaps.businessRole, input.businessRole),
          ),
        )
        .orderBy(asc(expenseAccountMaps.sort), asc(expenseAccountMaps.matchKey));
      return { items: rows };
    }),

  create: publicProcedure
    .input(
      z.object({
        businessRole: roleZ,
        matchKey: z.string().trim().min(1).max(80),
        accountCode: z.string().trim().min(1).max(16),
        accountName: z.string().trim().min(1).max(80),
        sort: z.number().int().optional(),
        source: z.enum(["user", "ai"]).default("user"),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const norm = normalizeAccount(input.accountCode, input.accountName);
      if (!STANDARD_CHART_OF_ACCOUNTS[norm.accountCode] || STANDARD_CHART_OF_ACCOUNTS[norm.accountCode]!.category !== "expense") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "표준 비용계정 코드만 쓸 수 있습니다." });
      }
      try {
        const [row] = await ctx.db
          .insert(expenseAccountMaps)
          .values({
            userId: ctx.userId,
            businessRole: input.businessRole,
            matchKey: normalizeMatchKey(input.matchKey),
            accountCode: norm.accountCode,
            accountName: norm.accountName,
            sort: input.sort ?? 0,
            source: input.source,
          })
          .returning();
        return row;
      } catch (err) {
        throwMapWriteError(err);
      }
    }),

  update: publicProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        matchKey: z.string().trim().min(1).max(80).optional(),
        accountCode: z.string().trim().min(1).max(16).optional(),
        accountName: z.string().trim().min(1).max(80).optional(),
        sort: z.number().int().optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const existing = await ctx.db
        .select()
        .from(expenseAccountMaps)
        .where(and(eq(expenseAccountMaps.id, input.id), eq(expenseAccountMaps.userId, ctx.userId)))
        .limit(1);
      const cur = existing[0];
      if (!cur) throw new TRPCError({ code: "NOT_FOUND", message: "매핑이 없습니다." });

      const nextCode = input.accountCode ?? cur.accountCode;
      const nextName = input.accountName ?? cur.accountName;
      const norm = normalizeAccount(nextCode, nextName);
      if (!STANDARD_CHART_OF_ACCOUNTS[norm.accountCode] || STANDARD_CHART_OF_ACCOUNTS[norm.accountCode]!.category !== "expense") {
        throw new TRPCError({ code: "BAD_REQUEST", message: "표준 비용계정 코드만 쓸 수 있습니다." });
      }

      try {
        const [row] = await ctx.db
          .update(expenseAccountMaps)
          .set({
            matchKey: input.matchKey != null ? normalizeMatchKey(input.matchKey) : cur.matchKey,
            accountCode: norm.accountCode,
            accountName: norm.accountName,
            sort: input.sort ?? cur.sort,
            source: cur.source === "seed" ? "user" : cur.source,
            updatedAt: new Date(),
          })
          .where(and(eq(expenseAccountMaps.id, input.id), eq(expenseAccountMaps.userId, ctx.userId)))
          .returning();
        return row;
      } catch (err) {
        throwMapWriteError(err);
      }
    }),

  delete: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(async ({ ctx, input }) => {
      const deleted = await ctx.db
        .delete(expenseAccountMaps)
        .where(and(eq(expenseAccountMaps.id, input.id), eq(expenseAccountMaps.userId, ctx.userId)))
        .returning({ id: expenseAccountMaps.id });
      if (!deleted[0]) throw new TRPCError({ code: "NOT_FOUND", message: "매핑이 없습니다." });
      return { ok: true as const };
    }),

  /** 비어 있는 키만 시드로 채운다. 사용자·AI 행은 덮지 않음. */
  seed: publicProcedure
    .input(z.object({ businessRole: roleZ }))
    .mutation(async ({ ctx, input }) => {
      const role = input.businessRole as ExpenseMapRole;
      const seeds = EXPENSE_MAP_SEEDS[role];
      const existing = await ctx.db
        .select({ matchKey: expenseAccountMaps.matchKey })
        .from(expenseAccountMaps)
        .where(
          and(
            eq(expenseAccountMaps.userId, ctx.userId),
            eq(expenseAccountMaps.businessRole, role),
          ),
        );
      const have = new Set(existing.map((r) => r.matchKey.toLowerCase()));
      const toInsert = seeds.filter((s) => !have.has(s.matchKey.toLowerCase()));
      if (toInsert.length === 0) return { inserted: 0 };

      await ctx.db.insert(expenseAccountMaps).values(
        toInsert.map((s) => ({
          userId: ctx.userId,
          businessRole: role,
          matchKey: normalizeMatchKey(s.matchKey),
          accountCode: s.accountCode,
          accountName: s.accountName,
          sort: s.sort ?? 0,
          source: "seed" as const,
        })),
      );
      return { inserted: toInsert.length };
    }),

  aiSuggest: publicProcedure
    .input(z.object({ businessRole: roleZ }))
    .mutation(async ({ input }) => {
      const roleLabel =
        input.businessRole === "personal"
          ? "개인·가계"
          : input.businessRole === "business"
            ? "프리랜서·개인사업자"
            : "법인사업자";
      try {
        const llm = createProvider();
        const result = await Promise.race([
          llm.chat([
            { role: "system", content: EXPENSE_MAP_SUGGEST_SYSTEM },
            {
              role: "system",
              content: buildContextBlock({
                인격: `${input.businessRole} (${roleLabel})`,
                허용비용계정: EXPENSE_CODES_PROMPT,
              }),
            },
            {
              role: "user",
              content: `${roleLabel} 기준으로 비용항목 매핑 예시를 JSON 배열로만 주세요.`,
            },
          ]),
          new Promise<never>((_, reject) => {
            setTimeout(
              () => reject(new Error(`AI 제안 시간 초과(${AI_SUGGEST_TIMEOUT_MS / 1000}초)`)),
              AI_SUGGEST_TIMEOUT_MS,
            );
          }),
        ]);
        const text = result.content;
        const suggestions = parseSuggestJson(text);
        return {
          status: "ok" as const,
          provider: llm.name,
          suggestions,
          raw: suggestions.length ? undefined : text.slice(0, 500),
        };
      } catch (e) {
        const reason = e instanceof Error ? e.message : String(e);
        return {
          status: "unavailable" as const,
          reason: /fetch failed|ECONNREFUSED|ollama|시간 초과/i.test(reason)
            ? /시간 초과/.test(reason)
              ? reason
              : "로컬 AI(Ollama)가 꺼져 있거나 응답하지 않습니다."
            : reason,
          suggestions: [] as Array<{
            matchKey: string;
            accountCode: string;
            accountName: string;
            note?: string;
          }>,
        };
      }
    }),
});

/** 분개용 규칙 배열 */
export async function loadExpenseMapRules(
  db: Db,
  userId: string,
  businessRole: ExpenseMapRole,
): Promise<ExpenseMapRule[]> {
  const rows = await db
    .select({
      matchKey: expenseAccountMaps.matchKey,
      accountCode: expenseAccountMaps.accountCode,
      accountName: expenseAccountMaps.accountName,
      sort: expenseAccountMaps.sort,
    })
    .from(expenseAccountMaps)
    .where(
      and(eq(expenseAccountMaps.userId, userId), eq(expenseAccountMaps.businessRole, businessRole)),
    )
    .orderBy(asc(expenseAccountMaps.sort));
  return rows;
}
