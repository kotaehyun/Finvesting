import { pgTable, uuid, text, integer, jsonb, index, uniqueIndex } from "drizzle-orm/pg-core";
import { users, timestamps } from "./common";

/** 사용자가 「돈의 흐름」에 추가한 테마(대표/수급). ADR 0082. */
export const userFlowThemes = pgTable(
  "user_flow_themes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    /** leaders | crowded */
    themeGroup: text("theme_group").notNull(),
    label: text("label").notNull(),
    /** 뉴스 매칭 키워드 */
    newsKeywords: jsonb("news_keywords").$type<string[]>().notNull().default([]),
    /** 사업부문 매칭 키워드 */
    segmentKeywords: jsonb("segment_keywords").$type<string[]>().notNull().default([]),
    /** KSIC 앞자리. 사용자가 확인한 것만. 없으면 [] */
    ksicPrefixes: jsonb("ksic_prefixes").$type<string[]>().notNull().default([]),
    sort: integer("sort").notNull().default(0),
    ...timestamps,
  },
  (t) => [
    index("user_flow_themes_user_idx").on(t.userId),
    uniqueIndex("user_flow_themes_user_label_uidx").on(t.userId, t.label),
  ],
);
