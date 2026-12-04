CREATE TABLE "expense_account_maps" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"business_role" text NOT NULL,
	"match_key" text NOT NULL,
	"account_code" text NOT NULL,
	"account_name" text NOT NULL,
	"sort" integer DEFAULT 0 NOT NULL,
	"source" text DEFAULT 'user' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "expense_account_maps" ADD CONSTRAINT "expense_account_maps_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "expense_maps_user_role_idx" ON "expense_account_maps" USING btree ("user_id","business_role");--> statement-breakpoint
CREATE UNIQUE INDEX "expense_maps_user_role_key_uidx" ON "expense_account_maps" USING btree ("user_id","business_role","match_key");