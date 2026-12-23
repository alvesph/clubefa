// Inspect metadata only. The runtime has no access to the migration journal.
export const identityReadiness = `
WITH required(rel, col, kind, mandatory, readable) AS (VALUES
  ('user_account','id','uuid',true,true),
  ('user_account','display_name','text',true,true),
  ('user_account','contact_email','text',false,false),
  ('user_account','status','text',true,true),
  ('user_account','created_at','timestamp(3) with time zone',true,true),
  ('user_account','updated_at','timestamp(3) with time zone',true,true),
  ('external_identity','id','uuid',true,false),
  ('external_identity','user_id','uuid',true,true),
  ('external_identity','issuer','text',true,true),
  ('external_identity','subject','text',true,true),
  ('external_identity','verified_at','timestamp(3) with time zone',false,false),
  ('external_identity','created_at','timestamp(3) with time zone',true,false),
  ('external_identity','updated_at','timestamp(3) with time zone',true,false)
)
SELECT has_schema_privilege('identity','USAGE')
AND NOT EXISTS (
  SELECT FROM required r WHERE NOT EXISTS (
    SELECT FROM pg_attribute a JOIN pg_class c ON c.oid = a.attrelid
    WHERE c.oid = to_regclass('identity.' || r.rel) AND c.relkind = 'r'
      AND a.attname = r.col AND NOT a.attisdropped
      AND format_type(a.atttypid,a.atttypmod) = r.kind
      AND a.attnotnull = r.mandatory
      AND has_column_privilege(c.oid,a.attnum,'SELECT') = r.readable
  )
)
AND NOT EXISTS (
  SELECT FROM (VALUES
    ('user_account','PRIMARY KEY (id)'),
    ('external_identity','PRIMARY KEY (id)'),
    ('external_identity','UNIQUE (issuer, subject)'),
    ('external_identity','FOREIGN KEY (user_id) REFERENCES identity.user_account(id)')
  ) AS keys(rel, definition)
  WHERE NOT EXISTS (
    SELECT FROM pg_constraint k WHERE k.conrelid = to_regclass('identity.' || keys.rel)
      AND k.convalidated AND pg_get_constraintdef(k.oid) = keys.definition
  )
)
AND EXISTS (
  SELECT FROM pg_constraint WHERE conrelid = 'identity.user_account'::regclass
    AND conname = 'account_status_valid' AND contype = 'c' AND convalidated
)
AND NOT EXISTS (
  SELECT FROM (VALUES ('user_account','account_metadata'),('external_identity','external_metadata')) AS guards(rel, name)
  WHERE NOT EXISTS (
    SELECT FROM pg_trigger WHERE tgrelid = to_regclass('identity.' || guards.rel)
      AND tgname = guards.name AND tgenabled IN ('O','A')
      AND tgfoid = 'identity.guard_record()'::regprocedure
  )
) AS ready`;
