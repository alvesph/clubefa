---
name: tenant-security
description: "Revisar isolamento multi-tenant, autorização, autenticação, privacidade, dados de sócios, uploads e moderação."
---

# tenant-security

Leia docs/architecture/data-security.md e docs/product/roles.md. Trace ator, tenant, ação, objeto e fronteira: API, DB, cache, storage, job, logs, export. Exija validação servidor-side e negar por padrão. Teste tenant cruzado, slug/id adulterado, ausência/expiração de membership, staff de outro clube, arquivo cruzado. Não publicar @ sem preferência/consentimento, nem misturar premium e associação. Verifique minimização, rate limits, segredos, PII em logs e trilha auditável. Bloqueie entrega diante de vazamento ou bypass. Nunca alegar conformidade legal sem avaliação.

Ao trabalhar em navegação mobile ou Memorial, consultar docs/design/mobile-shell.md e docs/product/memorial.md. Preservar shell, busca única, viewer acessível e classificação/proveniência/autorizações; não duplicar componentes, dados ou registros.

Ao trabalhar no Elenco, ler docs/product/squad.md e docs/architecture/people-affiliations.md. Preservar lista vertical e shell, identidade estável, vínculo temporal por clube/equipe, governança e testes cross-tenant; perfil avançado/estatísticas são futuros.

Para Eventos, ler docs/product/campaigns.md e docs/architecture/campaign-engine.md. Quatro abas fixas + Eventos apenas por campanha visível (ADR 0006). Usar templates controlados, autorização e fases no servidor; submissão web, finalistas admin, voto final app. Não inventar tipos/regras, SDKs ou permissões; testar estado 4/5, expiração e isolamento.

Validar delegação por tenant, convites/expiração, revogação, menor privilégio, acesso direto e separação de operação global. Moderador não herda Insights. Revisar ingestão, cache/rollup, export e PII conforme docs/product/roles.md e docs/architecture/product-analytics.md.

Explorar global não é superadmin: validar visibilidade e tenant do objeto, preferências/palpites privados, cache por usuário, notificação opt-in, cutoff e eventos minimizados conforme docs/architecture/explore-and-predictions.md.

ADR 0009: validar fonte/direitos, publicação, match/equipe/atleta, cache/autorização/entitlement, sem raw tracking/PII de atletas ou segredo no app. Nenhum provedor externo no MVP.

ADR 0010: validar RBAC + entitlement e tenant mesmo em Premium, relatórios agregados, downgrade/revogação, slots patrocinados escopados, URLs/mídia autorizadas, privacidade, sem PII/trackers externos. Segurança/moderação não premium.

## ADRs 0011/0012
Ver docs/architecture/identity-and-club-verification.md e docs/architecture/modular-platform.md: MFA staff/operação, aprovação de club claim e titularidade atômica, evidência privada, anti-impersonação, catálogo único. Flags não substituem autorização; testes negativos e revogação de capability/caches.

## ADRs 0013–0015
Ler docs/architecture/configuration.md, storage-and-persistence.md, observability.md e public-api.md (todos em docs/architecture). Segredos/redaction, storage privado, backup/restore e menor privilégio; API comercial futura escopos, autorização de objeto, limites, licença, sem PII.

Para fase 3, ler docs/security/permission-matrix.md, docs/security/threat-model.md, docs/security/privacy-and-retention.md, docs/data-model/foundation.md e P03-000. Nenhuma escolha de RLS/ORM/auth por conta própria.
