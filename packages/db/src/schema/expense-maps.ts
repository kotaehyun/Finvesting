import { pgTable, uuid, text, integer, index, uniqueIndex } from "drizzle-orm/pg-core";
import { users, timestamps } from "./common";

/** 거래 분류·키워드 → 비용계정 매핑. 사용자·인격(사업장)별. */
export const expenseAccountMaps = pgTable(
  "expense_account_maps",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    /** personal | business | corporation */
    businessRole: text("business_role").notNull(),
    /** 매칭 키(거래 category·적요 부분 문자열) */
    matchKey: text("match_key").notNull(),
    accountCode: text("account_code").notNull(),
    accountName: text("account_name").notNull(),
    sort: integer("sort").notNull().default(0),
    /** seed | user | ai */
    source: text("source").notNull().default("user"),
    ...timestamps,
  },
  (t) => [
    index("expense_maps_user_role_idx").on(t.userId, t.businessRole),
    uniqueIndex("expense_maps_user_role_key_uidx").on(t.userId, t.businessRole, t.matchKey),
  ],
);
