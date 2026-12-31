-- Only the fresh, portless lab created by restore-fan.sh.
BEGIN;
SET LOCAL ROLE clubefa_migrator;
INSERT INTO identity.fan_handle(handle,account_id) VALUES
 ('fan_solar','ba9b1da4-ff85-46e5-950e-33dca367a410');
INSERT INTO identity.user_account(display_name) VALUES ('Reserva sintética') RETURNING id AS deleted_id \gset
INSERT INTO identity.fan_handle(handle,account_id) VALUES ('retired_fan',:'deleted_id');
DELETE FROM identity.user_account WHERE id=:'deleted_id';

SET LOCAL ROLE clubefa_runtime;
SET LOCAL clubefa.legal_actor='ba9b1da4-ff85-46e5-950e-33dca367a410';
INSERT INTO legal_privacy.acceptance_event(account_id,action,document_text_id,idempotency_key)
SELECT current_setting('clubefa.legal_actor')::uuid,
  CASE d.key WHEN 'terms' THEN 'terms_accepted' ELSE 'notice_acknowledged' END,t.id,gen_random_uuid()
FROM legal_privacy.document_requirement q JOIN legal_privacy.document d ON q.document_id=d.id
JOIN legal_privacy.document_text t ON t.release_id=q.current_id WHERE t.locale='pt-BR';
INSERT INTO legal_privacy.consent_event(account_id,action,purpose_version_id,idempotency_key)
SELECT current_setting('clubefa.legal_actor')::uuid,action,id,gen_random_uuid()
FROM legal_privacy.consent_purpose_version CROSS JOIN (VALUES ('grant'),('revoke')) AS events(action)
WHERE active ORDER BY action;
INSERT INTO identity.fan_choice(account_id,entry_id)
SELECT current_setting('clubefa.legal_actor')::uuid,id FROM identity.onboarding_catalog WHERE name='Clube Solar Fictício';

RESET ROLE;
INSERT INTO auth_session.sessions(hash,account,issuer,subject,sid,sealed,revoked,persistent)
SELECT mode,user_id,issuer,subject,mode,CASE WHEN mode<>'revoked' THEN 'synthetic' END,
  CASE WHEN mode='revoked' THEN now() END,mode<>'common'
FROM identity.external_identity CROSS JOIN (VALUES ('common'),('persistent'),('revoked')) AS modes(mode)
WHERE user_id='ba9b1da4-ff85-46e5-950e-33dca367a410';
INSERT INTO auth_session.pending VALUES ('fixture','synthetic',now()+interval '5 minutes');
COMMIT;
