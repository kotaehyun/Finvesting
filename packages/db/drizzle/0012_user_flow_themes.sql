CREATE TABLE "user_flow_themes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"theme_group" text NOT NULL,
	"label" text NOT NULL,
	"news_keywords" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"segment_keywords" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"ksic_prefixes" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"sort" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user_flow_themes" ADD CONSTRAINT "user_flow_themes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "user_flow_themes_user_idx" ON "user_flow_themes" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "user_flow_themes_user_label_uidx" ON "user_flow_themes" USING btree ("user_id","label");