# Modelo de dados fundamental — fase 3
Status: proposta lógica detalhada para revisão antes do código. Não é DDL ou migration; Drizzle escolhido no ADR 0018, implementation por fatia. Conservar decisões ADR 0011/0012, [identidade](../architecture/identity-and-club-verification.md) e [papéis](../product/roles.md). PostgreSQL 17 utilizado no scaffold; schema compartilhado com RBAC no servidor e RLS nas tabelas privadas tenant aprovados no ADR 0018.

## Fronteiras
```text
GLOBAL    UserAccount 1---N ExternalIdentity
          UserAccount 1---N Session (ou referência de IdP)
          ClubRegistryEntry 1---0..1 Club (tenant gerenciado)
          UserAccount 1---N ClubInclusionRequest / ClubOwnershipClaim
TENANT    Club 1---N ClubStaffAssignment N---1 UserAccount
          Club 1---N ClubStaffInvitation
          Club 1---0..1 ClubBranding
PRIVATE   Claim 1---N EvidenceReference (operação autorizada)
          AuditEvent (escopo global ou tenant explícito)
```
Contas não são tenants. ClubRegistryEntry global não recebe role por estar no catálogo; Club é criado/ativado por aprovação transacional da reivindicação. Slug é lookup público, jamais autorização. Staff por vínculo; operador de plataforma recebe capacidade interna explícita/auditada, fora da lista de papéis de clube. Não duplicar perfil por clube. 

## Dicionário de entidades (campos ilustrativos, nomes de código em inglês)
| Entidade / owner | Campos mínimos conceituais | Escopo/invariantes |
|---|---|---|
| UserAccount / Identity | id, displayName, handleNormalized, status, timestamps | global; handle global normalizado único (3–24 caracteres ASCII a–z, 0–9 e underscore; minúsculas; reservas institucionais, sem reutilização automática; alteração futura mediante política específica; [decisão P03-005](../engineering/p03-005-readiness-plan.md#7-decisões-de-implementação-aprovadas-por-ph--28122026)), contato privado; status active/suspended/deletion_requested candidatos; não expor e-mail |
| ExternalIdentity / Identity | id, userId, issuer, subject, verifiedAt | unique(issuer,subject); linking explícito, jamais por e-mail coincidente; não persistir token externo sem necessidade |
| Session / Identity | sessionId/ref, userId, authenticationLevel, expiresAt, revokedAt | sessão revogável, segredo não em plaintext no DB/log; Keycloak e sessão server-side; detalhes dependem P03-004; fatores MFA não são campos públicos |
| ClubRegistryEntry / Clubs | id, canonicalKey, name, aliases, city, region, country, sport, sourceRef, sourceReviewedAt, state | ID canônico estável; homônimos revisados por contexto, não unique(name) global; estado catalogado/retirado |
| Club / Clubs | id (= tenantId), registryEntryId, slugNormalized, status, verifiedAt, timestamps | unique(registryEntryId), slug único/reservado; aprovação vigente, suspensão retira operação/selo, sem criar outro tenant para mesmo clube |
| ClubInclusionRequest / Registry | id, requesterId, submitted facts, sourceRef, status, reviewedBy, reviewedAt, decisionCode | privada; inclusão aprovada cria/associa entrada canônica sem concessão de papel |
| ClubOwnershipClaim / Registry | id, requesterId, registryEntryId, status, evidenceRef(s), reviewerId, decisionCode, timestamps | privada; não gera acesso antes de aprovação; disputa/recuperação separadas, uma aprovação vigente e concorrência segura |
| EvidenceReference / Review | id, claimId, storageRef, category, status, createdAt, retentionClass | metadata privada, arquivo em storage restrito; URLs de curta duração autorizadas, sem evidência em logs |
| ClubStaffAssignment / Access | id, clubId, userId, roleTemplate, status, grantedBy, revokedAt, timestamps | unique(clubId,userId) conforme vigente; um papel por vínculo MVP, não role na conta; reativação controlada, histórico auditado; não remover último OWNER nem conceder por convite |
| ClubStaffInvitation / Access | id, clubId, targetIdentityRef, roleTemplate, tokenDigest, status, expiresAt, acceptedBy, createdBy | single-use, token hash, escopado e destinatário verificado, sem papel OWNER; expiração/cancelamento sem acesso |
| PlatformCapabilityAssignment / Operations | id, userId, capability, status, grantedBy, revokedAt | privilégio interno explícito, operação de grant não self-service, MFA e bootstrap restrito/auditável; sem superadmin de UI arbitrário |
| ClubBranding / Clubs | clubId, approvedAssetRef nullable, validatedAccent/config, updatedAt | apenas valores permitidos do DS, fallback neutro; referência de mídia exige licença |
| AuditEvent / Audit | id, actorRef, scopeType, clubId nullable, actionCode, targetRef, outcome, safeBeforeAfter, requestId, occurredAt | append-only lógico, dado mínimo, nenhum segredo/documento; acesso limitado; não usar logs técnicos como trilha |

## Estados e transições candidatas
- Inclusion/claim: pending -> needs_info -> pending -> approved/rejected; cancelamento pelo próprio dependente de política; revocation de approved por fluxo separado. Não apagar/recriar aprovação; guardar motivo seguro e trilha. Aprovação inclusão ≠ claim.
- Club: provisioned/active/suspended (nomes a fixar), perfil oficial somente ativo/verificação vigente. Transação sob lock/unique: revalidar elegibilidade/revisor, confirmar entrada canônica, criar/ativar Club + OWNER + decisão/audit; repetição idempotente; concorrência não cria dois titulares. MFA/conta verificada antes de acesso de staff; se faltar, manter sem acesso e documentar estado.
- Invitation: pending -> accepted/expired/cancelled; aceitar uma vez com destinatário autenticado/verificado e MFA conforme staff; revalidar proprietário e clube, vínculo atômico, revogação imediata. Rejeitar convite OWNER, alvo errado, autor revogado.
- Ownership transfer/recovery, alterações sensíveis de fatores e disputa: política distinta obrigatória antes de liberar a operação. Não construir atalhos administrativos inseguros nem converter exclusão de conta em transferência tácita.

## Limites de persistência
IDs opacos imutáveis, timestamps UTC, transações e constraints no banco, relações privadas com FK e índice por tenant; relação entre entidades tenant usa chave/constraint que impeça clubId de outro tenant (candidata composta). Não confiar só em filtro ORM; aplicar RLS conforme ADR 0018 e testes de pool/runtime role. Dados globais/scope único não recebem tenant artificial; leitura pública é projeção allowlist publicada, não ignore tenant de registros privados. Migrations por módulo revisadas, expand/backfill/contract, DB role runtime sem owner/superuser/migration; não implementar schema genérico para módulos futuros. Fixtures determinísticas fictícias de dois clubes, um usuário staff em ambos com papéis distintos, revisor interno separado, usuário fã e visitante; sem evidência ou e-mail real.
 
## Fora da fase
ClubSupport, Membership, UserInterest, MatchFollow, ScorePrediction, Person, Venue e FanJourney permanecem conceitos no [glossário](../../GLOSSARY.md) e specs por fase, não tabelas ou APIs novas agora. Não resolver cobrança, torcida, eventos ou integrações externas nesta modelagem. Schema por tarefa; ORM Drizzle aprovado. Políticas de idade/retention/exclusão permanecem gates de privacidade.

## Invariantes de evolução aprovadas — 24/12/2026
Football First, Multi-Sport Ready, Multi-Team Ready e inclusão por design. O tenant representa a organização, não uma modalidade, gênero ou equipe. O modelo atual Club permanece válido para o MVP; não duplicar tenants por equipe. Antes de novas entidades esportivas, revisar ClubRegistryEntry.sport para não limitar a identidade canônica a uma modalidade. Prever conceitualmente Organization -> Sport/Discipline -> Team, com categoria esportiva de gênero (masculina, feminina, mista, aberta conforme modalidade), faixa etária e nível independentes; não inferir identidade de gênero pessoal nem assumir masculino como padrão. Elenco, agenda, partidas, campanhas e analytics podem referenciar equipe; permissões de equipe não ampliam acesso ao tenant. Uma conta global, múltiplos vínculos contextualizados. Futuro: organizações amadoras, grupos recreativos e consulados; vínculo institucional separado, com solicitante, clube autorizador, revisor habilitado, escopo, estado, vigência e auditoria; aprovação/revogação não transfere acesso nem direitos de marca. Não criar tabelas genéricas, migrations ou APIs futuras agora. Validar contratos e isolamento antes das fatias dependentes; nomes físicos e taxonomias finais sujeitos a revisão.

## Preferências de internacionalização — 24/12/2026
Preferência de locale global por UserAccount (campo lógico preferredLocale, opcional; localização física a validar na fatia), allowlist inicial pt-BR/en-US, fallback pt-BR. Não duplicar contas por idioma ou tenant; país, moeda e fuso independentes. Não alterar IDs, timestamps UTC, códigos de erro, enums, RBAC ou contratos de billing por tradução. Preferência de visitante local, sem nova entidade obrigatória. Migração compatível e testes de persistência/isolamento antes de código; preservar ciclo de vida e privacidade existentes. Ver [especificação](../product/brand-and-internationalization.md).
