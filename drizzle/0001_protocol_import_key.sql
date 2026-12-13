ALTER TABLE "vault"."protocols" ADD COLUMN "import_key" text;--> statement-breakpoint
CREATE UNIQUE INDEX "protocols_user_import_key" ON "vault"."protocols" USING btree ("user_id","import_key");