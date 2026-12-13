CREATE SCHEMA "vault";
--> statement-breakpoint
CREATE TABLE "vault"."baselines" (
	"protocol_id" uuid PRIMARY KEY NOT NULL,
	"date" date NOT NULL,
	"labs" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"iief5" integer,
	"notes" text DEFAULT '' NOT NULL,
	CONSTRAINT "baselines_iief5" CHECK ("vault"."baselines"."iief5" IS NULL OR "vault"."baselines"."iief5" BETWEEN 5 AND 25)
);
--> statement-breakpoint
CREATE TABLE "vault"."check_ins" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"protocol_id" uuid NOT NULL,
	"date" date NOT NULL,
	"week" integer NOT NULL,
	"metrics" jsonb NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vault"."entitlements" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"tier" text DEFAULT 'vault' NOT NULL,
	"stripe_customer_id" text,
	"stripe_subscription_id" text,
	"status" text DEFAULT 'none' NOT NULL,
	"current_period_end" timestamp with time zone,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "entitlements_stripe_customer_id_unique" UNIQUE("stripe_customer_id")
);
--> statement-breakpoint
CREATE TABLE "vault"."outcomes" (
	"protocol_id" uuid PRIMARY KEY NOT NULL,
	"date" date NOT NULL,
	"result" text NOT NULL,
	"iief5" integer,
	"summary" text DEFAULT '' NOT NULL,
	"labs" jsonb DEFAULT '[]'::jsonb NOT NULL,
	CONSTRAINT "outcomes_result" CHECK ("vault"."outcomes"."result" IN ('improved', 'unchanged', 'worse', 'stopped')),
	CONSTRAINT "outcomes_iief5" CHECK ("vault"."outcomes"."iief5" IS NULL OR "vault"."outcomes"."iief5" BETWEEN 5 AND 25)
);
--> statement-breakpoint
CREATE TABLE "vault"."protocols" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"title" text NOT NULL,
	"goal" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'baseline' NOT NULL,
	"started_at" date,
	"intervention_category" text,
	"intervention_text" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "protocols_status" CHECK ("vault"."protocols"."status" IN ('baseline', 'active', 'closed'))
);
--> statement-breakpoint
CREATE TABLE "vault"."sessions" (
	"session_token" text PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"expires" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vault"."stripe_events" (
	"id" text PRIMARY KEY NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vault"."users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"handle" text,
	"email" text NOT NULL,
	"email_verified" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_handle_shape" CHECK ("vault"."users"."handle" IS NULL OR "vault"."users"."handle" ~ '^[a-z0-9][a-z0-9_-]{2,23}$')
);
--> statement-breakpoint
CREATE TABLE "vault"."verification_tokens" (
	"identifier" text NOT NULL,
	"token" text NOT NULL,
	"expires" timestamp with time zone NOT NULL,
	CONSTRAINT "verification_tokens_identifier_token_pk" PRIMARY KEY("identifier","token")
);
--> statement-breakpoint
ALTER TABLE "vault"."baselines" ADD CONSTRAINT "baselines_protocol_id_protocols_id_fk" FOREIGN KEY ("protocol_id") REFERENCES "vault"."protocols"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vault"."check_ins" ADD CONSTRAINT "check_ins_protocol_id_protocols_id_fk" FOREIGN KEY ("protocol_id") REFERENCES "vault"."protocols"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vault"."entitlements" ADD CONSTRAINT "entitlements_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "vault"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vault"."outcomes" ADD CONSTRAINT "outcomes_protocol_id_protocols_id_fk" FOREIGN KEY ("protocol_id") REFERENCES "vault"."protocols"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vault"."protocols" ADD CONSTRAINT "protocols_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "vault"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vault"."sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "vault"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "check_ins_protocol_idx" ON "vault"."check_ins" USING btree ("protocol_id","date");--> statement-breakpoint
CREATE INDEX "protocols_user_idx" ON "vault"."protocols" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sessions_user_idx" ON "vault"."sessions" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_key" ON "vault"."users" USING btree (lower("email"));--> statement-breakpoint
CREATE UNIQUE INDEX "users_handle_key" ON "vault"."users" USING btree ("handle");