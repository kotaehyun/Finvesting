import { router } from "./trpc";
import { accountsRouter } from "./routers/accounts";
import { dashboardRouter } from "./routers/dashboard";
import { marketRouter } from "./routers/market";
import { chatRouter } from "./routers/chat";
import { transactionsRouter } from "./routers/transactions";
import { profileRouter } from "./routers/profile";
import { tradesRouter } from "./routers/trades";
import { savingsRouter } from "./routers/savings";
import { insuranceRouter } from "./routers/insurance";
import { statementsRouter } from "./routers/statements";
import { timelineRouter } from "./routers/timeline";
import { taxRouter } from "./routers/tax";
import { accountingRouter } from "./routers/accounting";
import { expenseMapRouter } from "./routers/expense-map";
import { settleRouter } from "./routers/settle";
import { calendarRouter } from "./routers/calendar";
import { goalsRouter } from "./routers/goals";
import { flowsRouter } from "./routers/flows";
import { practiceRouter } from "./routers/practice";
import { systemRouter } from "./routers/system";

export const appRouter = router({
  accounts: accountsRouter,
  dashboard: dashboardRouter,
  market: marketRouter,
  chat: chatRouter,
  transactions: transactionsRouter,
  profile: profileRouter,
  trades: tradesRouter,
  savings: savingsRouter,
  insurance: insuranceRouter,
  statements: statementsRouter,
  timeline: timelineRouter,
  tax: taxRouter,
  accounting: accountingRouter,
  expenseMap: expenseMapRouter,
  settle: settleRouter,
  calendar: calendarRouter,
  goals: goalsRouter,
  flows: flowsRouter,
  practice: practiceRouter,
  system: systemRouter,
});
export type AppRouter = typeof appRouter;
export { createContext } from "./trpc";
