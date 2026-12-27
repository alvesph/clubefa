export const legalReadiness=`
SELECT has_schema_privilege('legal_privacy','USAGE')
AND NOT has_schema_privilege('legal_privacy','CREATE')
AND NOT EXISTS (
 SELECT FROM (VALUES ('document'),('document_release'),('document_requirement'),('document_text'),
 ('consent_purpose_version'),('acceptance_event'),('consent_event')) v(rel)
 WHERE NOT EXISTS (
   SELECT FROM pg_class c WHERE c.oid=to_regclass('legal_privacy.'||rel)
   AND c.relkind='r' AND has_table_privilege(c.oid,'SELECT')
   AND NOT has_table_privilege(c.oid,'UPDATE,DELETE,TRUNCATE')
   AND NOT has_column_privilege(c.oid,1::smallint,'INSERT')
   AND CASE WHEN rel IN ('acceptance_event','consent_event') THEN
     c.relrowsecurity AND c.relforcerowsecurity AND has_column_privilege(c.oid,'action','INSERT')
     AND EXISTS (SELECT FROM pg_policy WHERE polrelid=c.oid AND polqual IS NOT NULL AND polwithcheck IS NOT NULL)
   ELSE NOT has_any_column_privilege(c.oid,'INSERT') END
 ))`;
