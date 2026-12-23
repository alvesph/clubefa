# Multi-tenancy, dados e segurança

## Modelo conceitual (não schema definitivo)
- User global; Club tenant; ClubStaffAssignment(userId, clubId, role/permissions); ClubSupport(userId, clubId, state); UserInterest; MatchFollow; ScorePrediction; ClubMembership(userId, clubId, status, validade, fonte).
- ClubBranding, ChampionshipStar e Achievement vinculados a clubId; star pode referenciar conquista autorizada.
- Post(clubId, type, status, authorId, content, mediaId, timestamps), Reaction(clubId, postId, userId, kind), Comment(clubId, postId, authorId, body, moderationStatus), Match/Competition, AuditEvent.
- Media, Campaign, Submission, Vote e Billing com escopo e regras definidas na fase correspondente. IDs e relações devem impedir referências cruzadas não autorizadas. Dados compartilhados globais só quando explicitamente modelados.

## Fronteiras
Resolver tenant por identidade/routing confiável e autorização efetiva. Validar usuário, tenant, ação e objeto antes de toda leitura privada/escrita. Aplicar políticas por tenant em consultas, joins, updates/deletes, cache keys, object storage, jobs, exportações, logs e índices. Proposta: constraints compostas e política de nível de linha quando apropriada ao banco escolhido; não considerar RLS substituto de autorização. Superadmin é exceção auditada, explícita, de menor privilégio. Não incluir PII em public DTOs.

## Invariantes e testes
- Unique support e membership por par usuário/clube conforme modelo de vigência; reação ativa única por post/usuário; idempotência com concorrência; contadores consistentes.
- Um staff de A nunca lê/edita rascunhos, arquivos, comentários privados ou membros de B alterando path/body/query. Validar vínculos e status atual no servidor.
- Comentários: membro ativo no clube específico, não apenas usuário autenticado; remover acesso após expiração/revogação. Moderadores usam permissões próprias, não associação implícita.
- Rate limits por identidade/ação/tenant, controles de abuso, validação/sanitização e limites de tamanho. Upload: tipos e tamanho allowlist, validar bytes, armazenamento privado/quarentena, servir com headers adequados; negar execução de conteúdo arbitrário. URLs assinadas quando necessário, nunca confiar em nome do objeto.
- Autenticação segura, expiração, revogação, CSRF conforme mecanismo de sessão web, CORS explícito, proteção de secretos, TLS, dependências verificadas. Evitar detalhes de PII e tokens em erros/logs.
- Planejar direitos de acesso/exclusão/retificação, consentimento da exibição pública de @, minimização/retenção, auditoria de ações e processo de incidentes. Avaliar requisitos LGPD específicos com responsável antes do piloto; não afirmar conformidade jurídica.
- Migration com estratégia de rollback/compatibilidade; backup e restore testados. Sem dados reais em fixtures ou repo público.

## Testes obrigatórios quando houver código
Cross-tenant em list/get/create/update/delete, associação errada/expirada, enum inválido, mídia de outro tenant, reação concorrente, autorização de moderador, vazamento em cache/export; positivos e negativos.

## Agenda
Permissões explícitas para criar, publicar, cancelar, revisar e sincronizar, com isolamento de tenant e IDs estáveis. Não permitir que importação/override de um clube altere dados privados de outro. Mapeamentos e referências compartilhadas só quando autorizados e modelados. Provedores são fronteira não confiável; validar payload, proteger credenciais e impedir SSRF. Ver docs/architecture/sports-integrations.md.

## Memorial e busca
Proteger estado de publicação em consulta, busca, mídia, compartilhamento, coleção, contadores e relações. Validar direitos/consentimento de imagens e dados pessoais, fonte/precisão, vínculos e tenancy (incluindo pessoa histórica e conquista/estrela). Salvos são privados; bloquear acesso a rascunhos/arquivados e cross-tenant. Não inventar fatos, dados ou direitos de uso.

## Pessoas e vínculos esportivos
Identidade compartilhada não implica edição global por staff. Escopar vínculos, imagens, atributos e publicação ao tenant; governar Person centralmente, evitar merge por homônimos e manter identidade esportiva separada de conta. Dados públicos mínimos/autorizados, atenção especial a menores e dados de saúde/PII, nenhum login ou permissão automática. Testar vínculos de clubes diferentes da mesma pessoa. Ver docs/architecture/people-affiliations.md.

## Campanhas
Servidor valida tenant, template/config permitido, publicação, fase/tempo, ação, canal e elegibilidade. Capability de nav não é autorização; impedir acesso direto cross-tenant, execução/config arbitrária, votos fora de janela ou a finalista inválido. Idempotência e integridade de apuração, antifraude e app-only a definir, sem confiar em header; mídia autorizada, votos privados conforme política, auditoria sem PII. Ver docs/architecture/campaign-engine.md.

## Equipe delegada e Analytics
ClubStaffAssignment representa capacidade local, não associação; ClubStaffInvitation é vínculo pendente com destinatário, papel, tenant, expiração e consumo único (token apenas hash armazenado); proprietário gerencia equipe, convites nunca transferem propriedade. Revogação efetiva, revalidar vínculo em toda operação privilegiada, audit trail e proteção contra escalada/último titular. Moderador não tem Insights por padrão, analista não escreve. Rotas globais separadas com MFA e privilégios internos explícitos; nenhuma herança do clube. Analytics minimizado, ingestão validada, agregados isolados, sem raw export do clube, testes de ID/filtros/cache/rollup e de adulteração/replay. Ver [papéis](../product/roles.md) e [product analytics](product-analytics.md).

## Explorar global e palpites
Leitura transversal limitada a DTOs públicos elegíveis; não desativar tenant filters de dados privados, autoria de cada objeto validada. Toda ação de clube usa tenant de origem (ex. sócio A não comenta B). Preferências, acompanhamento e palpites escopados ao usuário autenticado; cache segregado e sem lista individual para clubes. Palpite único por partida canônica e usuário, cutoff/status no servidor, resultados de fonte autorizada, transações e idempotência. Sem entidade financeira/aposta. Testar despublicação/URL direta, ID falsificado, cruzamento de tenant, alteração concorrente após início e revogação de alertas. Ver docs/architecture/explore-and-predictions.md.

## Central da partida e dados táticos
Validar relação canônica match/equipe/atleta/fonte, status, publicação, visibilidade, licença e entitlement futuro em backend; não expor tracking bruto, credenciais ou dados pessoais/saúde/treino privado de atletas. Cache/versionamento e invalidação de dados corrigidos, quotas e budget no worker de provedor, nunca acesso direto pelo app. MVP sem API. Ver docs/architecture/match-data-and-analysis.md e ADR 0009.

## Entitlements, relatórios e anúncios
Validar plano/entitlement além de ator, tenant e permissão de leitura/escrita, nunca confiar em plano informado pelo cliente ou conceder staff pelo Premium. Segurança/moderação não bloqueadas pelo plano; invalidar cache após downgrade/revogação. Relatórios apenas agregados autorizados, sem PII ou grupos identificáveis. Patrocínios com direitos, aprovação, escopo/tempo, mídia/URLs validadas, sem HTML/JS/trackers externos ou impersonação de conteúdo oficial; não conceder acesso ao anunciante. ADR 0010 e docs/architecture/entitlements-and-sponsorship.md.

## Cadastro oficial e ativação modular
ADR 0011: identidade global, catálogo canônico, inclusão e reivindicação com verificação institucional humana, MFA staff/operação, evidência privada e trilha de auditoria; negar privilégio pendente e impedir duplicatas concorrentes. Ver [identidade](identity-and-club-verification.md).
ADR 0012: validar capability instalada/compatível/habilitada, papel, escopo, entitlement e publicação na API, inclusive deep links/jobs; desativação revoga capacidade sem excluir dados e invalidar cache. Core de segurança obrigatório. Testar dependências e versões de clientes e rollback compatível com schema; ver [módulos](modular-platform.md).

## Infraestrutura e API-first (ADRs 0013/0014/0015)
Rede privada, TLS, menores privilégios, configuração/segredos por ambiente validados, volume privado, metadata/IDs estáveis e validação de upload, backup criptografado fora do host com restore. OTel redaction/allowlist, nenhuma PII ou token em telemetry, logs stdout limitados, health sem detalhes privados. API comercial futura com credencial própria/escopos, licença e objet/property authorization, limites/rate limit/quota, metering auditável e kill switch; proibida exposição de dados privados, analytics brutos ou dados sem direito de redistribuição. Ver docs/architecture/infrastructure.md, configuration.md, storage-and-persistence.md, observability.md e public-api.md.

## Venues/FanJourney
Identidade global de estádio e staff local independentes de clube; claim humano/MFA/privacidade, relação clube–estádio não autoriza editar identidade. Visita/presença autodeclaradas e privadas, contadores dedup, opt-in revogável, sem GPS obrigatório ou exposição individual em analytics. [ADR 0016](../adr/0016-venues-and-fan-journey.md).

Complemento: [ameaças](../security/threat-model.md), [matriz](../security/permission-matrix.md) e [privacidade/retenção](../security/privacy-and-retention.md). RLS/ORM/mecanismo de identidade dependem de ADR aprovado.

## ADR 0018 — defesa em profundidade aprovada
RBAC/policy no backend, escopo de repositório e RLS em tabelas privadas tenant. Contexto local à transação, conexões reutilizadas testadas, migrations sob role separada, runtime sem owner/superuser/BYPASSRLS. Keycloak autentica; não confiar em token antigo para permissão de clube ou revogação. Ver ADR 0018, P03-003 e P03-004.
