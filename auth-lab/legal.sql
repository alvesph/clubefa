-- Synthetic content for a new disposable lab only. Never publish in a real environment.
BEGIN;
SET LOCAL search_path=legal_privacy,pg_catalog;
SELECT NOT EXISTS(SELECT FROM document) AS empty_catalog \gset
\if :empty_catalog
INSERT INTO document(key) VALUES ('terms'),('privacy_notice');
INSERT INTO document_release(document_id,revision,materiality) SELECT id,1,'material' FROM document;
INSERT INTO document_text(release_id,locale,content)
SELECT r.id,v.locale,v.content FROM (VALUES
 ('terms','pt-BR','Simulação · Use apenas a conta fictícia fornecida. Não envie dados pessoais. Você pode sair a qualquer momento. O aceite não concede acesso a clubes nem conclui um cadastro.'),
 ('terms','en-US','Simulation · Use only the supplied fictional account. Do not enter personal data. You can sign out at any time. Acceptance does not complete registration or grant club access.'),
 ('privacy_notice','pt-BR','Simulação · O laboratório usa um identificador fictício para registrar a versão lida, sua escolha e a data. O histórico fica no banco local de teste. Não há envio para parceiros. Consulte a orientação de direitos para saber como simular uma solicitação.'),
 ('privacy_notice','en-US','Simulation · The lab uses a fictional identifier to record the version read, your choice and the date. History stays in the local test database. No partner receives it. See rights guidance to simulate a request.')
) v(key,locale,content) JOIN document d USING(key) JOIN document_release r ON r.document_id=d.id;
INSERT INTO document_requirement SELECT document_id,id,id FROM document_release;
INSERT INTO consent_purpose_version(purpose_key,revision,label_pt,label_en,description_pt,description_en,active)
VALUES ('demo_updates',1,'Novidades simuladas','Simulated updates','Apenas uma preferência de teste. Nenhuma mensagem será enviada.','Test preference only. No messages will be sent.',true);
\endif
COMMIT;
