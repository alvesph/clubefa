CREATE SCHEMA "legal_privacy";
--> statement-breakpoint
CREATE TABLE "legal_privacy"."acceptance_event" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"account_id" uuid NOT NULL,
	"action" text NOT NULL,
	"idempotency_key" uuid NOT NULL,
	"occurred_at" timestamp with time zone DEFAULT clock_timestamp() NOT NULL,
	"document_text_id" uuid NOT NULL,
	CONSTRAINT "acceptance_once" UNIQUE("account_id","document_text_id"),
	CONSTRAINT "acceptance_request" UNIQUE("account_id","idempotency_key"),
	CONSTRAINT "acceptance_action" CHECK ("legal_privacy"."acceptance_event"."action" IN ('terms_accepted','notice_acknowledged'))
);
--> statement-breakpoint
ALTER TABLE "legal_privacy"."acceptance_event" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "legal_privacy"."consent_event" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"account_id" uuid NOT NULL,
	"action" text NOT NULL,
	"idempotency_key" uuid NOT NULL,
	"occurred_at" timestamp with time zone DEFAULT clock_timestamp() NOT NULL,
	"purpose_version_id" uuid NOT NULL,
	"sequence" bigint GENERATED ALWAYS AS IDENTITY (sequence name "legal_privacy"."consent_event_sequence_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	CONSTRAINT "consent_event_sequence_unique" UNIQUE("sequence"),
	CONSTRAINT "consent_request" UNIQUE("account_id","idempotency_key"),
	CONSTRAINT "consent_action" CHECK ("legal_privacy"."consent_event"."action" IN ('grant','revoke'))
);
--> statement-breakpoint
ALTER TABLE "legal_privacy"."consent_event" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE TABLE "legal_privacy"."document" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" text NOT NULL,
	"scope" text DEFAULT 'global' NOT NULL,
	CONSTRAINT "document_key_unique" UNIQUE("key"),
	CONSTRAINT "global_document" CHECK ("legal_privacy"."document"."scope"='global' AND "legal_privacy"."document"."key" IN ('terms','privacy_notice'))
);
--> statement-breakpoint
CREATE TABLE "legal_privacy"."consent_purpose_version" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"purpose_key" text NOT NULL,
	"revision" integer NOT NULL,
	"label_pt" text NOT NULL,
	"label_en" text NOT NULL,
	"description_pt" text NOT NULL,
	"description_en" text NOT NULL,
	"active" boolean DEFAULT false NOT NULL,
	CONSTRAINT "purpose_revision" UNIQUE("purpose_key","revision"),
	CONSTRAINT "positive_revision" CHECK ("legal_privacy"."consent_purpose_version"."revision">0)
);
--> statement-breakpoint
CREATE TABLE "legal_privacy"."document_release" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"document_id" uuid NOT NULL,
	"revision" integer NOT NULL,
	"materiality" text NOT NULL,
	"status" text DEFAULT 'published' NOT NULL,
	"published_at" timestamp with time zone DEFAULT now() NOT NULL,
	"effective_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "document_revision" UNIQUE("document_id","revision"),
	CONSTRAINT "document_release_pair" UNIQUE("document_id","id"),
	CONSTRAINT "published_only" CHECK ("legal_privacy"."document_release"."status"='published' AND "legal_privacy"."document_release"."revision">0 AND "legal_privacy"."document_release"."materiality" IN ('material','editorial') AND "legal_privacy"."document_release"."effective_at">="legal_privacy"."document_release"."published_at")
);
--> statement-breakpoint
CREATE TABLE "legal_privacy"."document_requirement" (
	"document_id" uuid PRIMARY KEY NOT NULL,
	"current_id" uuid NOT NULL,
	"minimum_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "legal_privacy"."document_text" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"release_id" uuid NOT NULL,
	"locale" text NOT NULL,
	"content" text NOT NULL,
	"hash" text NOT NULL,
	CONSTRAINT "release_locale" UNIQUE("release_id","locale"),
	CONSTRAINT "plain_document" CHECK ("legal_privacy"."document_text"."locale" IN ('pt-BR','en-US') AND length(trim("legal_privacy"."document_text"."content"))>0 AND "legal_privacy"."document_text"."content" NOT LIKE '%<%')
);
--> statement-breakpoint
ALTER TABLE "legal_privacy"."acceptance_event" ADD CONSTRAINT "acceptance_event_account_id_user_account_id_fk" FOREIGN KEY ("account_id") REFERENCES "identity"."user_account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "legal_privacy"."acceptance_event" ADD CONSTRAINT "acceptance_event_document_text_id_document_text_id_fk" FOREIGN KEY ("document_text_id") REFERENCES "legal_privacy"."document_text"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "legal_privacy"."consent_event" ADD CONSTRAINT "consent_event_account_id_user_account_id_fk" FOREIGN KEY ("account_id") REFERENCES "identity"."user_account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "legal_privacy"."consent_event" ADD CONSTRAINT "consent_event_purpose_version_id_consent_purpose_version_id_fk" FOREIGN KEY ("purpose_version_id") REFERENCES "legal_privacy"."consent_purpose_version"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "legal_privacy"."document_release" ADD CONSTRAINT "document_release_document_id_document_id_fk" FOREIGN KEY ("document_id") REFERENCES "legal_privacy"."document"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "legal_privacy"."document_requirement" ADD CONSTRAINT "document_requirement_document_id_document_id_fk" FOREIGN KEY ("document_id") REFERENCES "legal_privacy"."document"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "legal_privacy"."document_requirement" ADD CONSTRAINT "requirement_current_id" FOREIGN KEY ("document_id","current_id") REFERENCES "legal_privacy"."document_release"("document_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "legal_privacy"."document_requirement" ADD CONSTRAINT "requirement_minimum_id" FOREIGN KEY ("document_id","minimum_id") REFERENCES "legal_privacy"."document_release"("document_id","id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "legal_privacy"."document_text" ADD CONSTRAINT "document_text_release_id_document_release_id_fk" FOREIGN KEY ("release_id") REFERENCES "legal_privacy"."document_release"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
-- Only the owner publishes. Readers hold the shared lock through the dependent operation.
CREATE FUNCTION legal_privacy.publish_guard() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE current_revision integer; minimum_revision integer;
BEGIN
  PERFORM pg_advisory_xact_lock(40300401);
  IF TG_TABLE_NAME='document_requirement' THEN
    SELECT r.revision INTO current_revision FROM legal_privacy.document_release r
      JOIN legal_privacy.document_text t ON t.release_id=r.id AND t.locale='pt-BR'
      WHERE r.id=NEW.current_id AND r.document_id=NEW.document_id AND r.effective_at<=now();
    SELECT revision INTO minimum_revision FROM legal_privacy.document_release WHERE id=NEW.minimum_id;
    IF current_revision IS NULL OR minimum_revision IS NULL OR minimum_revision>current_revision
       OR EXISTS (SELECT FROM legal_privacy.document_release WHERE document_id=NEW.document_id
         AND revision BETWEEN minimum_revision+1 AND current_revision AND materiality='material')
       OR (TG_OP='UPDATE' AND (OLD.document_id<>NEW.document_id OR
         current_revision < (SELECT revision FROM legal_privacy.document_release WHERE id=OLD.current_id) OR
         minimum_revision < (SELECT revision FROM legal_privacy.document_release WHERE id=OLD.minimum_id)))
    THEN RAISE EXCEPTION 'invalid_requirement'; END IF;
  ELSIF TG_TABLE_NAME='consent_purpose_version' THEN
    IF TG_OP='UPDATE' AND (NOT OLD.active OR NEW.active OR
        (to_jsonb(OLD)-'active')<>(to_jsonb(NEW)-'active')) THEN
      RAISE EXCEPTION 'immutable_purpose';
    END IF;
    IF NEW.active AND EXISTS(SELECT FROM legal_privacy.consent_purpose_version
       WHERE purpose_key=NEW.purpose_key AND revision>=NEW.revision)
    THEN RAISE EXCEPTION 'stale_purpose'; END IF;
  ELSE
    IF EXISTS (SELECT FROM legal_privacy.document_requirement q
      JOIN legal_privacy.document_release r ON r.id=q.current_id
      JOIN legal_privacy.document_release v ON v.document_id=q.document_id
      WHERE v.id=NEW.release_id AND v.revision<=r.revision)
    THEN RAISE EXCEPTION 'published_variants_frozen'; END IF;
    NEW.hash=encode(sha256(convert_to(NEW.content,'UTF8')),'hex');
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER publish_requirement BEFORE INSERT OR UPDATE ON legal_privacy.document_requirement
  FOR EACH ROW EXECUTE FUNCTION legal_privacy.publish_guard();
CREATE TRIGGER publish_text BEFORE INSERT ON legal_privacy.document_text
  FOR EACH ROW EXECUTE FUNCTION legal_privacy.publish_guard();
CREATE TRIGGER publish_purpose BEFORE INSERT OR UPDATE ON legal_privacy.consent_purpose_version
  FOR EACH ROW EXECUTE FUNCTION legal_privacy.publish_guard();
CREATE UNIQUE INDEX active_purpose ON legal_privacy.consent_purpose_version(purpose_key) WHERE active;
--> statement-breakpoint
CREATE FUNCTION legal_privacy.immutable() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'immutable_legal_record'; END $$;
DO $$
DECLARE rel text;
BEGIN
  FOREACH rel IN ARRAY ARRAY['document','document_release','document_text','acceptance_event','consent_event',
                             'document_requirement','consent_purpose_version'] LOOP
    EXECUTE format('CREATE TRIGGER preserve BEFORE DELETE OR TRUNCATE %s ON legal_privacy.%I
      FOR EACH STATEMENT EXECUTE FUNCTION legal_privacy.immutable()',
      CASE WHEN rel IN ('document_requirement','consent_purpose_version') THEN '' ELSE 'OR UPDATE' END,rel);
  END LOOP;
END $$;
--> statement-breakpoint
REVOKE ALL ON SCHEMA legal_privacy FROM PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA legal_privacy FROM PUBLIC;
GRANT USAGE ON SCHEMA legal_privacy TO clubefa_runtime;
GRANT SELECT ON ALL TABLES IN SCHEMA legal_privacy TO clubefa_runtime;
GRANT INSERT (account_id,action,document_text_id,idempotency_key) ON legal_privacy.acceptance_event TO clubefa_runtime;
GRANT INSERT (account_id,action,purpose_version_id,idempotency_key) ON legal_privacy.consent_event TO clubefa_runtime;
ALTER TABLE legal_privacy.acceptance_event FORCE ROW LEVEL SECURITY;
ALTER TABLE legal_privacy.consent_event FORCE ROW LEVEL SECURITY;
CREATE POLICY own_acceptance ON legal_privacy.acceptance_event TO clubefa_runtime
 USING (account_id::text=current_setting('clubefa.legal_actor',true) AND coalesce(current_setting('clubefa.tenant',true),'')='')
 WITH CHECK (account_id::text=current_setting('clubefa.legal_actor',true) AND coalesce(current_setting('clubefa.tenant',true),'')=''
   AND EXISTS (SELECT FROM legal_privacy.document_requirement q JOIN legal_privacy.document d ON d.id=q.document_id
     JOIN legal_privacy.document_text t ON t.release_id=q.current_id WHERE t.id=document_text_id
     AND action=CASE d.key WHEN 'terms' THEN 'terms_accepted' ELSE 'notice_acknowledged' END));
CREATE POLICY own_consent ON legal_privacy.consent_event TO clubefa_runtime
 USING (account_id::text=current_setting('clubefa.legal_actor',true) AND coalesce(current_setting('clubefa.tenant',true),'')='')
 WITH CHECK (account_id::text=current_setting('clubefa.legal_actor',true) AND coalesce(current_setting('clubefa.tenant',true),'')=''
   AND EXISTS (SELECT FROM legal_privacy.consent_purpose_version p WHERE p.id=purpose_version_id AND p.active));
