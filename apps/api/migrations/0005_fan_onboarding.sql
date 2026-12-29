CREATE TABLE "identity"."fan_handle" (
	"handle" text PRIMARY KEY NOT NULL,
	"account_id" uuid,
	CONSTRAINT "fan_handle_account" UNIQUE("account_id"),
	CONSTRAINT "fan_handle_format" CHECK ("identity"."fan_handle"."handle" COLLATE "C" ~ '^[a-z0-9_]{3,24}$'),
	CONSTRAINT "fan_handle_reserved" CHECK ("identity"."fan_handle"."handle" NOT IN ('admin','api','auth','login','logout','signup','register','clubefa','www','app','assets','static','explorar','jogos','perfil','meu_clube','suporte','support','oficial','official','root','cadastro','legal','privacidade','staff','moderador'))
);
--> statement-breakpoint
CREATE TABLE "identity"."fan_choice" (
	"account_id" uuid PRIMARY KEY NOT NULL,
	"entry_id" uuid
);
--> statement-breakpoint
ALTER TABLE "identity"."fan_choice" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "identity"."fan_handle" ADD CONSTRAINT "fan_handle_account_id_user_account_id_fk" FOREIGN KEY ("account_id") REFERENCES "identity"."user_account"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "identity"."fan_choice" ADD CONSTRAINT "fan_choice_account_id_user_account_id_fk" FOREIGN KEY ("account_id") REFERENCES "identity"."user_account"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "identity"."fan_choice" ADD CONSTRAINT "fan_choice_entry_id_registry_entry_id_fk" FOREIGN KEY ("entry_id") REFERENCES "clubs"."registry_entry"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE FUNCTION auth_session.enroll(iss text, sub text, candidate text, display text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE
  account uuid;
  normalized text := lower(candidate COLLATE "C");
BEGIN
  IF iss IS DISTINCT FROM 'https://id.localhost:8443/realms/clubefa'
     OR sub IS NULL OR sub COLLATE "C" !~ '^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$'
     OR candidate IS NULL OR candidate COLLATE "C" !~ '^[a-zA-Z0-9_]{3,24}$'
     OR display IS NULL OR length(display)>80 OR display ~ '[[:cntrl:]]' THEN
    RAISE EXCEPTION 'invalid enrollment';
  END IF;
  PERFORM pg_advisory_xact_lock(40300501,hashtext(sub));
  SELECT user_id INTO account FROM identity.external_identity WHERE issuer=iss AND subject=sub;
  IF FOUND THEN
    IF NOT EXISTS (SELECT FROM identity.fan_handle h JOIN identity.user_account u ON u.id=h.account_id
       JOIN identity.external_identity e ON e.user_id=u.id
       WHERE u.id=account AND u.status='active' AND h.handle=normalized
       AND e.issuer=iss AND e.subject=sub AND e.verified_at IS NOT NULL) THEN
      RAISE EXCEPTION 'identity conflict';
    END IF;
    RETURN account;
  END IF;
  INSERT INTO identity.user_account(display_name) VALUES(display) RETURNING id INTO account;
  INSERT INTO identity.fan_handle(handle,account_id) VALUES(normalized,account);
  INSERT INTO identity.external_identity(user_id,issuer,subject,verified_at) VALUES(account,iss,sub,now());
  RETURN account;
END $$;
--> statement-breakpoint
REVOKE ALL ON FUNCTION auth_session.enroll(text,text,text,text) FROM PUBLIC;
--> statement-breakpoint
CREATE VIEW identity.onboarding_catalog WITH (security_barrier=true) AS
SELECT id,name FROM clubs.registry_entry WHERE state='cataloged';
--> statement-breakpoint
ALTER TABLE identity.fan_choice FORCE ROW LEVEL SECURITY;
--> statement-breakpoint
CREATE POLICY own_choice ON identity.fan_choice TO clubefa_runtime
USING (account_id::text=current_setting('clubefa.legal_actor',true) AND coalesce(current_setting('clubefa.tenant',true),'')='')
WITH CHECK (account_id::text=current_setting('clubefa.legal_actor',true) AND coalesce(current_setting('clubefa.tenant',true),'')=''
  AND (entry_id IS NULL OR EXISTS (SELECT FROM identity.onboarding_catalog WHERE id=entry_id)));
