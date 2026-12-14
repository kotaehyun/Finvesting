CREATE TABLE "practice_presets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"name" text NOT NULL,
	"settings" jsonb NOT NULL,
	"is_default" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "replay_sessions" ADD COLUMN "settings" jsonb;--> statement-breakpoint
ALTER TABLE "practice_presets" ADD CONSTRAINT "practice_presets_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "practice_presets_user_idx" ON "practice_presets" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "practice_presets_user_name_uq" ON "practice_presets" USING btree ("user_id","name");