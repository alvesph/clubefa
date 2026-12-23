CREATE SCHEMA "identity";
--> statement-breakpoint
CREATE TABLE "identity"."external_identity" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"issuer" text NOT NULL,
	"subject" text NOT NULL,
	"verified_at" timestamp (3) with time zone,
	"created_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "external_identity_key" UNIQUE("issuer","subject"),
	CONSTRAINT "identity_issuer_present" CHECK ("identity"."external_identity"."issuer" ~ '[^[:space:]]'),
	CONSTRAINT "identity_subject_present" CHECK ("identity"."external_identity"."subject" ~ '[^[:space:]]')
);
--> statement-breakpoint
CREATE TABLE "identity"."user_account" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"display_name" text NOT NULL,
	"contact_email" text,
	"status" text DEFAULT 'active' NOT NULL,
	"created_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "account_name_present" CHECK ("identity"."user_account"."display_name" ~ '[^[:space:]]'),
	CONSTRAINT "account_email_present" CHECK ("identity"."user_account"."contact_email" IS NULL OR "identity"."user_account"."contact_email" ~ '[^[:space:]]'),
	CONSTRAINT "account_status_valid" CHECK ("identity"."user_account"."status" IN ('active', 'suspended', 'deletion_requested'))
);
--> statement-breakpoint
ALTER TABLE "identity"."external_identity" ADD CONSTRAINT "external_identity_user_id_user_account_id_fk" FOREIGN KEY ("user_id") REFERENCES "identity"."user_account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "external_identity_user_idx" ON "identity"."external_identity" USING btree ("user_id");
--> statement-breakpoint
CREATE FUNCTION identity.guard_record() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.id IS DISTINCT FROM OLD.id OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'immutable identity metadata' USING ERRCODE = '23514';
  END IF;
  NEW.updated_at := statement_timestamp();
  RETURN NEW;
END;
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION identity.guard_record() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER account_metadata BEFORE UPDATE ON identity.user_account
FOR EACH ROW EXECUTE FUNCTION identity.guard_record();
--> statement-breakpoint
CREATE TRIGGER external_metadata BEFORE UPDATE ON identity.external_identity
FOR EACH ROW EXECUTE FUNCTION identity.guard_record();
--> statement-breakpoint
GRANT USAGE ON SCHEMA identity TO clubefa_runtime;
--> statement-breakpoint
GRANT SELECT (id, display_name, status, created_at, updated_at)
  ON identity.user_account TO clubefa_runtime;
--> statement-breakpoint
GRANT SELECT (user_id, issuer, subject)
  ON identity.external_identity TO clubefa_runtime;
