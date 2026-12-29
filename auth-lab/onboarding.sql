BEGIN;
GRANT EXECUTE ON FUNCTION auth_session.enroll(text,text,text,text) TO clubefa_bff;
GRANT SELECT ON identity.onboarding_catalog TO clubefa_runtime;
GRANT SELECT,INSERT ON identity.fan_choice TO clubefa_runtime;
INSERT INTO clubs.registry_entry(canonical_key,name,city,region,country,sport,source_ref)
VALUES ('lab-solar','Clube Solar Fictício','Vila Solar','XX','BR','football','synthetic'),
       ('lab-lunar','Clube Lunar Fictício','Vila Lunar','XX','BR','football','synthetic')
ON CONFLICT (canonical_key) DO NOTHING;
COMMIT;
