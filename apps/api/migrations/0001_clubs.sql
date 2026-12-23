CREATE SCHEMA "clubs";
--> statement-breakpoint
CREATE TABLE "clubs"."club_branding" (
	"club_id" uuid PRIMARY KEY NOT NULL,
	"placeholder" text DEFAULT 'neutral' NOT NULL,
	"updated_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "branding_neutral" CHECK ("clubs"."club_branding"."placeholder" = 'neutral')
);
--> statement-breakpoint
CREATE TABLE "clubs"."registry_entry" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"canonical_key" text NOT NULL,
	"name" text NOT NULL,
	"aliases" text[] DEFAULT '{}'::text[] NOT NULL,
	"city" text NOT NULL,
	"region" text NOT NULL,
	"country" text NOT NULL,
	"sport" text NOT NULL,
	"source_ref" text NOT NULL,
	"source_reviewed_at" timestamp (3) with time zone,
	"state" text DEFAULT 'cataloged' NOT NULL,
	"created_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "registry_key_unique" UNIQUE("canonical_key"),
	CONSTRAINT "registry_state" CHECK ("clubs"."registry_entry"."state" IN ('cataloged','retired')),
	CONSTRAINT "registry_key" CHECK ("clubs"."registry_entry"."canonical_key" ~ '^[^[:space:]]+$'),
	CONSTRAINT "registry_aliases" CHECK (coalesce(array_ndims("clubs"."registry_entry"."aliases"),1) = 1 AND array_position("clubs"."registry_entry"."aliases", NULL) IS NULL),
	CONSTRAINT "registry_present_name" CHECK ("clubs"."registry_entry"."name" ~ '[^[:space:]]'),
	CONSTRAINT "registry_present_city" CHECK ("clubs"."registry_entry"."city" ~ '[^[:space:]]'),
	CONSTRAINT "registry_present_region" CHECK ("clubs"."registry_entry"."region" ~ '[^[:space:]]'),
	CONSTRAINT "registry_present_country" CHECK ("clubs"."registry_entry"."country" ~ '[^[:space:]]'),
	CONSTRAINT "registry_present_sport" CHECK ("clubs"."registry_entry"."sport" ~ '[^[:space:]]'),
	CONSTRAINT "registry_present_source_ref" CHECK ("clubs"."registry_entry"."source_ref" ~ '[^[:space:]]')
);
--> statement-breakpoint
CREATE TABLE "clubs"."club" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"registry_entry_id" uuid NOT NULL,
	"slug_normalized" text NOT NULL,
	"status" text DEFAULT 'provisioned' NOT NULL,
	"verified_at" timestamp (3) with time zone,
	"created_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp (3) with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "club_registry_unique" UNIQUE("registry_entry_id"),
	CONSTRAINT "club_slug_unique" UNIQUE("slug_normalized"),
	CONSTRAINT "club_status" CHECK ("clubs"."club"."status" IN ('provisioned','active','suspended')),
	CONSTRAINT "club_verification" CHECK ("clubs"."club"."status" <> 'active' OR "clubs"."club"."verified_at" IS NOT NULL),
	CONSTRAINT "club_slug_format" CHECK (length("clubs"."club"."slug_normalized") BETWEEN 3 AND 63 AND
    "clubs"."club"."slug_normalized" COLLATE "C" ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
	CONSTRAINT "club_slug_reserved" CHECK ("clubs"."club"."slug_normalized" NOT IN
    ('admin','api','auth','login','logout','signup','register','clubefa','www','app',
     'assets','static','explorar','jogos','perfil','meu-clube'))
);
--> statement-breakpoint
ALTER TABLE "clubs"."club_branding" ADD CONSTRAINT "club_branding_club_id_club_id_fk" FOREIGN KEY ("club_id") REFERENCES "clubs"."club"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "clubs"."club" ADD CONSTRAINT "club_registry_entry_id_registry_entry_id_fk" FOREIGN KEY ("registry_entry_id") REFERENCES "clubs"."registry_entry"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
-- Retire/suspend instead of deleting and releasing canonical identities or slugs.
CREATE FUNCTION clubs.guard_identity() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    RAISE EXCEPTION 'preserve club history' USING ERRCODE = '23514';
  END IF;
  IF NEW.id IS DISTINCT FROM OLD.id OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'immutable club identity' USING ERRCODE = '23514';
  END IF;
  IF TG_TABLE_NAME = 'registry_entry' THEN
    IF NEW.canonical_key IS DISTINCT FROM OLD.canonical_key THEN
      RAISE EXCEPTION 'immutable canonical key' USING ERRCODE = '23514';
    END IF;
  ELSE
    IF NEW.registry_entry_id IS DISTINCT FROM OLD.registry_entry_id OR NEW.slug_normalized IS DISTINCT FROM OLD.slug_normalized THEN
      RAISE EXCEPTION 'reserved club binding' USING ERRCODE = '23514';
    END IF;
  END IF;
  NEW.updated_at := statement_timestamp();
  RETURN NEW;
END;
$$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION clubs.guard_identity() FROM PUBLIC;
--> statement-breakpoint
CREATE TRIGGER registry_guard BEFORE UPDATE OR DELETE ON clubs.registry_entry
FOR EACH ROW EXECUTE FUNCTION clubs.guard_identity();
--> statement-breakpoint
CREATE TRIGGER club_guard BEFORE UPDATE OR DELETE ON clubs.club
FOR EACH ROW EXECUTE FUNCTION clubs.guard_identity();
