// Validate the catalog without granting the API access to club data.
export const clubsReadiness = `
SELECT NOT has_schema_privilege('clubs','USAGE')
AND NOT has_schema_privilege('clubs','CREATE')
AND NOT EXISTS (
  SELECT FROM (VALUES
    ('registry_entry','id','uuid'), ('registry_entry','canonical_key','text'),
    ('registry_entry','name','text'), ('registry_entry','aliases','text[]'),
    ('registry_entry','city','text'), ('registry_entry','region','text'),
    ('registry_entry','country','text'), ('registry_entry','sport','text'),
    ('registry_entry','source_ref','text'), ('registry_entry','state','text'),
    ('registry_entry','source_reviewed_at','timestamptz'),
    ('club','id','uuid'), ('club','registry_entry_id','uuid'),
    ('club','slug_normalized','text'), ('club','status','text'), ('club','verified_at','timestamptz'),
    ('club_branding','club_id','uuid'), ('club_branding','placeholder','text')
  ) AS required(rel,col,kind)
  WHERE NOT EXISTS (
    SELECT FROM pg_class c JOIN pg_attribute a ON a.attrelid=c.oid
    WHERE c.relnamespace='clubs'::regnamespace AND c.relname=required.rel AND c.relkind='r'
      AND a.attname=required.col AND a.atttypid=required.kind::regtype AND NOT a.attisdropped
      AND a.attnotnull = (required.col NOT IN ('verified_at','source_reviewed_at'))
  )
)
AND NOT EXISTS (
  SELECT FROM (VALUES
    ('registry_entry','registry_key_unique'), ('registry_entry','registry_state'),
    ('club','club_registry_unique'), ('club','club_slug_unique'), ('club','club_slug_format'),
    ('club','club_slug_reserved'), ('club','club_status'), ('club','club_verification'),
    ('club','club_registry_entry_id_registry_entry_id_fk'),
    ('club_branding','club_branding_club_id_club_id_fk'), ('club_branding','branding_neutral')
  ) AS required(rel,key)
  WHERE NOT EXISTS (
    SELECT FROM pg_constraint k JOIN pg_class c ON c.oid=k.conrelid
    WHERE c.relnamespace='clubs'::regnamespace AND c.relname=required.rel
      AND k.conname=required.key AND k.convalidated
  )
)
AND (SELECT count(*) FROM pg_trigger t JOIN pg_class c ON c.oid=t.tgrelid
     WHERE c.relnamespace='clubs'::regnamespace AND t.tgenabled IN ('O','A')
       AND (c.relname,t.tgname) IN (('club','club_guard'),('registry_entry','registry_guard'))) = 2
AS ready`;
