CREATE INDEX "macro_fetched_at_idx" ON "macro_indicators" USING btree ("fetched_at");--> statement-breakpoint
CREATE INDEX "news_fetched_at_idx" ON "market_news" USING btree ("fetched_at");--> statement-breakpoint
CREATE INDEX "quotes_fetched_at_idx" ON "market_quotes" USING btree ("fetched_at");--> statement-breakpoint
CREATE INDEX "fs_fetched_at_idx" ON "financial_statements" USING btree ("fetched_at");