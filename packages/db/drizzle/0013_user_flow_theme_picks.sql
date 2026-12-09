CREATE TABLE "user_flow_theme_picks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"theme_id" text NOT NULL,
	"symbol" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user_flow_theme_picks" ADD CONSTRAINT "user_flow_theme_picks_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "user_flow_theme_picks_user_idx" ON "user_flow_theme_picks" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "user_flow_theme_picks_theme_idx" ON "user_flow_theme_picks" USING btree ("user_id","theme_id");--> statement-breakpoint
CREATE UNIQUE INDEX "user_flow_theme_picks_uidx" ON "user_flow_theme_picks" USING btree ("user_id","theme_id","symbol");