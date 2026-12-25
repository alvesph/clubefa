BEGIN;
GRANT USAGE ON SCHEMA auth_session TO clubefa_bff;
GRANT SELECT,INSERT,DELETE ON auth_session.pending,auth_session.replay TO clubefa_bff;
GRANT SELECT,INSERT,DELETE,UPDATE(hits,expires) ON auth_session.limits TO clubefa_bff;
GRANT SELECT,INSERT,UPDATE(touched,sealed,refreshing,revoked,version) ON auth_session.sessions TO clubefa_bff;
INSERT INTO identity.user_account(id,display_name)
VALUES ('ba9b1da4-ff85-46e5-950e-33dca367a410','Torcedor de teste') ON CONFLICT DO NOTHING;
INSERT INTO identity.external_identity(user_id,issuer,subject,verified_at)
VALUES ('ba9b1da4-ff85-46e5-950e-33dca367a410','https://id.localhost:8443/realms/clubefa','ba9b1da4-ff85-46e5-950e-33dca367a411',now()) ON CONFLICT DO NOTHING;
COMMIT;
BEGIN;
INSERT INTO identity.user_account(id,display_name)
VALUES ('ba9b1da4-ff85-46e5-950e-33dca367a412','Teste de fator') ON CONFLICT DO NOTHING;
INSERT INTO identity.external_identity(user_id,issuer,subject,verified_at)
VALUES ('ba9b1da4-ff85-46e5-950e-33dca367a412','https://id.localhost:8443/realms/clubefa','ba9b1da4-ff85-46e5-950e-33dca367a413',now()) ON CONFLICT DO NOTHING;
COMMIT;
