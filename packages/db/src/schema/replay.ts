import { boolean, date, integer, jsonb, numeric, pgTable, text, timestamp, uuid, index, uniqueIndex } from "drizzle-orm/pg-core";
import { users } from "./common";
import { instruments } from "./investments";

/**
 * 차트 복기 훈련 세션(ADR 0087).
 * holdings·trades·transactions와 연결하지 않는다.
 */
export const replaySessions = pgTable(
  "replay_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    instrumentId: uuid("instrument_id")
      .notNull()
      .references(() => instruments.id),
    startDate: date("start_date").notNull(),
    status: text("status").notNull().default("active"),
    cash: numeric("cash", { precision: 28, scale: 10 }).notNull(),
    shares: numeric("shares", { precision: 28, scale: 10 }).notNull(),
    step: integer("step").notNull().default(0),
    peakEquity: numeric("peak_equity", { precision: 28, scale: 10 }).notNull(),
    maxDrawdown: numeric("max_drawdown", { precision: 28, scale: 10 }).notNull(),
    tradeCount: integer("trade_count").notNull().default(0),
    result: jsonb("result"),
    settings: jsonb("settings"),
    finished: boolean("finished").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
  },
  (t) => [index("replay_sessions_user_idx").on(t.userId, t.createdAt)],
);

/** 복기 훈련의 한 행동. 실제 체결과 별개. */
export const replayActions = pgTable(
  "replay_actions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => replaySessions.id),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    step: integer("step").notNull(),
    action: text("action").notNull(),
    barDate: date("bar_date").notNull(),
    fillPrice: numeric("fill_price", { precision: 20, scale: 4 }),
    traded: boolean("traded").notNull().default(false),
    cashAfter: numeric("cash_after", { precision: 28, scale: 10 }).notNull(),
    sharesAfter: numeric("shares_after", { precision: 28, scale: 10 }).notNull(),
    equityAfter: numeric("equity_after", { precision: 28, scale: 10 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("replay_actions_session_idx").on(t.sessionId, t.step)],
);

/** 차트 복기 설정 프리셋(ADR 0087). holdings·trades·transactions와 연결하지 않는다. */
export const practicePresets = pgTable(
  "practice_presets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id),
    name: text("name").notNull(),
    settings: jsonb("settings").notNull(),
    isDefault: boolean("is_default").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("practice_presets_user_idx").on(t.userId),
    uniqueIndex("practice_presets_user_name_uq").on(t.userId, t.name),
  ],
);
