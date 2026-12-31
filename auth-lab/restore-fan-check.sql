-- The copy remains offline and inaccessible to applications throughout recovery.
BEGIN;
SET LOCAL plpgsql.check_asserts=on;
DO $$
BEGIN
  ASSERT current_database()='copy_lab';
  ASSERT (SELECT count(*)=2 FROM identity.user_account);
  ASSERT (SELECT count(*)=2 FROM identity.external_identity);
  ASSERT (SELECT count(*)=3 AND count(revoked)=1 AND count(sealed)=2 FROM auth_session.sessions);
  ASSERT EXISTS(SELECT FROM auth_session.sessions WHERE hash='revoked' AND persistent AND revoked IS NOT NULL AND sealed IS NULL);
  ASSERT EXISTS(SELECT FROM auth_session.sessions WHERE persistent AND revoked IS NULL);
  ASSERT EXISTS(SELECT FROM auth_session.pending);
END $$;
UPDATE auth_session.sessions SET sealed=NULL,revoked=now() WHERE revoked IS NULL;
DELETE FROM auth_session.pending;
UPDATE legal_privacy.consent_purpose_version SET active=false WHERE active;
COMMIT;

BEGIN;
SET LOCAL plpgsql.check_asserts=on;
DO $$
BEGIN
  ASSERT NOT EXISTS(SELECT FROM auth_session.sessions WHERE revoked IS NULL OR sealed IS NOT NULL);
  ASSERT NOT EXISTS(SELECT FROM auth_session.pending);
  ASSERT NOT EXISTS(SELECT FROM legal_privacy.consent_purpose_version WHERE active);
  ASSERT (SELECT count(*)=2 FROM identity.fan_handle);
  ASSERT EXISTS(SELECT FROM identity.fan_handle WHERE handle='retired_fan' AND account_id IS NULL);
  ASSERT EXISTS(SELECT FROM identity.fan_handle WHERE handle='fan_solar' AND account_id='ba9b1da4-ff85-46e5-950e-33dca367a410');
  ASSERT NOT EXISTS(SELECT FROM legal_privacy.document_text WHERE hash<>encode(sha256(convert_to(content,'UTF8')),'hex'));
  ASSERT (SELECT count(*)=3 AND bool_and(relrowsecurity AND relforcerowsecurity)
    FROM pg_class WHERE oid IN ('identity.fan_choice'::regclass,'legal_privacy.acceptance_event'::regclass,'legal_privacy.consent_event'::regclass));
  ASSERT (SELECT NOT relrowsecurity AND NOT relforcerowsecurity FROM pg_class WHERE oid='identity.fan_handle'::regclass);
END $$;
SET LOCAL ROLE clubefa_migrator;
DO $$
DECLARE candidate text;
BEGIN
  ASSERT NOT EXISTS(SELECT FROM identity.fan_choice);
  FOREACH candidate IN ARRAY ARRAY['fan_solar','retired_fan'] LOOP
    BEGIN
      INSERT INTO identity.fan_handle(handle) VALUES(candidate);
      RAISE EXCEPTION 'handle reused';
    EXCEPTION WHEN unique_violation THEN NULL;
    END;
  END LOOP;
  BEGIN
    INSERT INTO identity.fan_handle(handle) VALUES('admin');
    RAISE EXCEPTION 'institutional reservation lost';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
END $$;

SET LOCAL ROLE clubefa_bff;
DO $$
BEGIN
  ASSERT has_function_privilege('auth_session.enroll(text,text,text,text)','EXECUTE');
  ASSERT NOT EXISTS(SELECT FROM auth_session.sessions WHERE revoked IS NULL OR sealed IS NOT NULL);
  ASSERT NOT has_schema_privilege('identity','USAGE');
END $$;

SET LOCAL ROLE clubefa_runtime;
DO $$
DECLARE
  a constant text := 'ba9b1da4-ff85-46e5-950e-33dca367a410';
  b constant text := 'ba9b1da4-ff85-46e5-950e-33dca367a412';
BEGIN
  ASSERT NOT has_schema_privilege('clubs','USAGE,CREATE');
  ASSERT NOT has_schema_privilege('auth_session','USAGE,CREATE');
  ASSERT NOT has_any_column_privilege('identity.fan_handle','SELECT,INSERT,UPDATE,REFERENCES');
  ASSERT NOT has_table_privilege('identity.fan_handle','DELETE,TRUNCATE,TRIGGER,MAINTAIN');
  ASSERT has_table_privilege('identity.fan_choice','SELECT') AND has_table_privilege('identity.fan_choice','INSERT');
  ASSERT NOT has_any_column_privilege('identity.fan_choice','UPDATE,REFERENCES');
  ASSERT NOT has_table_privilege('identity.fan_choice','DELETE,TRUNCATE,TRIGGER,MAINTAIN');
  ASSERT NOT EXISTS(SELECT FROM identity.fan_choice);
  PERFORM set_config('clubefa.legal_actor',a,true);
  ASSERT (SELECT count(*)=1 FROM identity.fan_choice f JOIN identity.onboarding_catalog c ON c.id=f.entry_id
    WHERE f.account_id=a::uuid AND c.name='Clube Solar Fictício');
  ASSERT (SELECT count(*)=2 AND count(DISTINCT action)=2 FROM legal_privacy.acceptance_event);
  ASSERT (SELECT array_agg(action ORDER BY sequence)=ARRAY['grant','revoke'] FROM legal_privacy.consent_event);
  BEGIN
    INSERT INTO identity.fan_choice(account_id) VALUES(b::uuid);
    RAISE EXCEPTION 'cross-account insert';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  PERFORM set_config('clubefa.tenant',gen_random_uuid()::text,true);
  ASSERT NOT EXISTS(SELECT FROM identity.fan_choice);
  ASSERT NOT EXISTS(SELECT FROM legal_privacy.acceptance_event);
  ASSERT NOT EXISTS(SELECT FROM legal_privacy.consent_event);
  PERFORM set_config('clubefa.legal_actor',b,true);
  BEGIN
    INSERT INTO identity.fan_choice(account_id) VALUES(b::uuid);
    RAISE EXCEPTION 'tenant-scoped insert';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  PERFORM set_config('clubefa.tenant','',true);
  ASSERT NOT EXISTS(SELECT FROM identity.fan_choice);
  ASSERT NOT EXISTS(SELECT FROM legal_privacy.acceptance_event);
  ASSERT NOT EXISTS(SELECT FROM legal_privacy.consent_event);
  INSERT INTO identity.fan_choice(account_id) VALUES(b::uuid);
  ASSERT (SELECT count(*)=1 AND bool_and(account_id=b::uuid AND entry_id IS NULL) FROM identity.fan_choice);
END $$;
ROLLBACK;
