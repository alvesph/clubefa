CREATE SCHEMA auth_session;
--> statement-breakpoint
CREATE TABLE "auth_session"."limits" (
	"hash" text PRIMARY KEY NOT NULL,
	"hits" integer NOT NULL,
	"expires" timestamp (3) with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "auth_session"."pending" (
	"hash" text PRIMARY KEY NOT NULL,
	"sealed" text NOT NULL,
	"expires" timestamp (3) with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "auth_session"."replay" (
	"hash" text PRIMARY KEY NOT NULL,
	"expires" timestamp (3) with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "auth_session"."sessions" (
	"hash" text PRIMARY KEY NOT NULL,
	"account" uuid NOT NULL,
	"issuer" text NOT NULL,
	"subject" text NOT NULL,
	"sid" text NOT NULL,
	"sealed" text,
	"issued" timestamp (3) with time zone DEFAULT now() NOT NULL,
	"touched" timestamp (3) with time zone DEFAULT now() NOT NULL,
	"revoked" timestamp (3) with time zone,
	"version" integer DEFAULT 0 NOT NULL,
	"refreshing" timestamp (3) with time zone
);
--> statement-breakpoint
ALTER TABLE "auth_session"."sessions" ADD CONSTRAINT "sessions_account_user_account_id_fk" FOREIGN KEY ("account") REFERENCES "identity"."user_account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "session_sid" ON "auth_session"."sessions" USING btree ("issuer","sid");--> statement-breakpoint
CREATE INDEX "session_user" ON "auth_session"."sessions" USING btree ("issuer","subject");