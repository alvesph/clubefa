---
name: backend-development
description: "Implementar ou revisar NestJS, módulos de domínio, contratos API, persistência, contadores, reações e comentários."
---

# backend-development

Leia docs/architecture/overview.md, docs/architecture/data-security.md, docs/product/roles.md e spec. Modele domínio antes de endpoint. Valide DTOs runtime, identifique tenant/ator no servidor, proteja ID de objetos, aplique invariantes e transações. Não permita reações incompatíveis com tipo de post; comentário exige status ativo no clube. Evite N+1, contadores duplicados e escrita sem idempotência. Documente contrato/erros/versionamento e migrations, escreva testes unitários e integração negativos. Não introduzir ORM/provedor sem decisão aprovada.

Para Agenda, leia docs/architecture/sports-integrations.md e docs/product/agenda.md. Implemente manual primeiro; normalize provedores no backend, preserve IDs e override, teste duplicatas, status separados e autorização de sincronização.

Ao trabalhar em navegação mobile ou Memorial, consultar docs/design/mobile-shell.md e docs/product/memorial.md. Preservar shell, busca única, viewer acessível e classificação/proveniência/autorizações; não duplicar componentes, dados ou registros.

Ao trabalhar no Elenco, ler docs/product/squad.md e docs/architecture/people-affiliations.md. Preservar lista vertical e shell, identidade estável, vínculo temporal por clube/equipe, governança e testes cross-tenant; perfil avançado/estatísticas são futuros.

Para Eventos, ler docs/product/campaigns.md e docs/architecture/campaign-engine.md. Quatro abas fixas + Eventos apenas por campanha visível (ADR 0006). Usar templates controlados, autorização e fases no servidor; submissão web, finalistas admin, voto final app. Não inventar tipos/regras, SDKs ou permissões; testar estado 4/5, expiração e isolamento.

Para analytics e staff, leia docs/architecture/product-analytics.md e docs/product/roles.md. Contratos/eventos allowlist versionados, autoridade backend para domínio, dedupe, rollups e distincts corretos, permissão local e global separadas, revogação; sem infraestrutura extra.

Leia docs/architecture/explore-and-predictions.md para Explorar/Jogos; projeção pública sem bypass de tenant, match canônico, ClubSupport/UserInterest/MatchFollow separados, ScorePrediction privado/idempotente com cutoff e apuração no backend.

ADR 0009: leia docs/architecture/match-data-and-analysis.md. MVP manual, sem API externa; futuro match canônico, provenance/freshness/capabilities, ingestão compartilhada, validação de identidade e versões; análise pós-jogo opcional por dataset, sem tracking/infra antecipados.

ADR 0010: entitlements por tenant e RBAC independentes, default Free conforme política, validação servidor-side de capacidades/limites, cache/downgrade/revogação; anúncios autorizados sem HTML/JS ou trackers. Ver docs/architecture/entitlements-and-sponsorship.md. Sem cobrança real antes do gate.

## ADRs 0011/0012
Respeitar limites NestJS, portas/contratos e propriedade de dados/migrations; consultar docs/architecture/modular-platform.md e docs/engineering/versioning-and-rollback.md. Ativação global/tenant no servidor, fail closed, sem circularidade ou acesso direto ao internals de outro módulo.

## ADRs 0013–0015
API-first com contrato runtime/OpenAPI, ports/adapters, config startup e OTel (off default), logs JSON sem PII; storage IDs/tenant e health. API comercial futura sem endpoints agora. Ler docs/architecture/configuration.md, observability.md, storage-and-persistence.md e public-api.md (todos em docs/architecture).

Para fase 3, ler docs/data-model/foundation.md, docs/contracts/api-conventions.md e docs/security/permission-matrix.md. Rotas são candidatas; seguir ADRs autorizados, ownership, migrations e testes negativos.
