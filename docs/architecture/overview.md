# Arquitetura — proposta inicial

## Stack alinhada
TypeScript; Next.js + React para web, React Native + Expo para app, NestJS para API. Não fixar versões sem verificar compatibilidade na fase de scaffold. Um aplicativo móvel para todos os clubes, e um backend multi-tenant.

## Topologia proposta para revisão
```
apps/
  web/       # público, admin, mídia e editor de camisa
  mobile/    # experiência do torcedor e votação final
  api/       # NestJS, regras de negócio e autorização
packages/
  tokens/    # tokens semânticos, independentes de framework
  contracts/ # schemas/DTOs compartilhados, validação em runtime
  ui-web/    # componentes web documentados
  ui-native/ # componentes equivalentes nativos
  config/    # configuração compartilhada de lint/TS quando útil
docs/
.agents/skills/
```
Scaffold existente usa npm workspaces e lockfile (ADR 0017); pnpm era candidato histórico; não criar segunda infraestrutura de build sem necessidade. Compartilhar tokens, contratos e lógica pura; não tentar reutilizar DOM no React Native. API como monólito modular inicial, com interfaces claras, não microserviços adiantados. REST versionada/OpenAPI é proposta. Postgres relacional compartilhado com tenant_id e defesa em profundidade é proposta; ORM, autenticação, armazenamento, provedores, hosting e pagamentos pendentes.

## Limites de domínio
Identity (usuário global, autenticação), Clubs (tenant, identidade e membros de equipe), FanMembership (apoio declarado, associação), UserPreferences (interesses/acompanhamento privado), Feed (postagens, reações, comentários, moderação), Agenda (partidas, resultados, competição, eventos do clube e projeção de calendário), Memorial, Campaigns (editor/submissão/finalistas/votos), Billing (entitlements), Media, Audit. Domínios são fronteiras lógicas, não serviços separados. Módulos dependem de contratos, não tabelas internas uns dos outros arbitrariamente.

## Contratos e dados
- API é fonte de verdade; clientes nunca substituem autorização.
- DTOs validados, erros previsíveis com código estável, mensagem pt-BR na UI, IDs opacos e timestamps UTC; exibição em timezone do clube/usuário conforme contexto. Paginação por cursor proposta para mural.
- Conteúdo de clubes público quando publicado; rascunhos e dados de associação privados. URLs canônicas por slug; slug não é mecanismo de autenticação.
- Reações e vínculos únicos por usuário/escopo; transações ou estratégia concorrente documentada. Sem métricas duplicadas.
- App-only final vote: controlar canal e direito de voto no servidor; uma API chamada de mobile não é prova de integridade. Definir proteção contra clientes modificados e abuso na fase da campanha. Se houver exigência forte de exclusividade, avaliar mecanismos de atestação e limitações antes de prometer.

## Agenda e integração externa
MVP manual e persistido, depois adaptadores de fornecedores com IDs estáveis, normalização, deduplicação, revisão e controle de overrides. Clientes consultam somente API ClubeFã. Ver [integrações esportivas](sports-integrations.md).

## Evolução
Começar com ambientes dev/test e piloto; simplificar deploy e custo. Adicionar filas/cache somente com caso medido, não por hábito. Cada escolha relevante recebe ADR com alternativas, impacto, segurança e plano de reversão.

## Memorial
Domínio Memorial mantém registros tipados, relações autorizadas no tenant e precisão/ fonte de data histórica. Coleções Memórias são projeção curada de registros publicados; não duplicar acervo. Relacionar estrelas e conquistas publicadas conforme configuração explícita. Modelo definitivo/armazenamento de mídia pendentes; ver docs/product/memorial.md.

## Elenco e identidade esportiva
Domínio de pessoas/vínculos distingue Person, Club, Squad, ClubAffiliation e UserAccount; governança de identidade global e autorização escopada ao próprio clube. Preparar trajetória e vínculo com Memorial, sem construir conta social ou provedor de estatísticas antecipadamente. Ver docs/architecture/people-affiliations.md.

## Eventos e campanhas
Domínio Campanhas com catálogo de templates versionado e controlado pela plataforma, instâncias por tenant, fases e participações tipadas; API de capabilities/visibilidade alimenta a quinta aba condicional. Agenda projeta datas, não duplica fonte. MVP concurso de uniformes web-submissão/admin-seleção/app-voto final, sem decisão de fornecedor ou código remoto. Ver docs/architecture/campaign-engine.md.

## Analytics e administração delegada
Analytics como domínio lógico modular de ingestão, catálogo de métricas e leitura agregada; operação global separada dos Insights por tenant. Worker periódico e banco relacional candidato, sem infraestrutura adicional antecipada. Identity/Clubs gerencia convites e atribuições locais de staff; autorização no backend, moderação distinta de edição e acesso de leitura. Ver [Product Analytics](product-analytics.md) e [papéis](../product/roles.md).

## Explorar e Jogos globais
Projeções de Feed/Agenda/Campaigns/Clubs de conteúdo público, não domínios de autoria ou permissão global. ClubSupport distinto de UserInterest/MatchFollow/ClubMembership; ScorePrediction gratuito por partida canônica. Monólito modular, reutilizar dados/contratos, sem portal de notícias, ML ou nova infraestrutura agora. Ver [arquitetura](explore-and-predictions.md).

## Evolução de dados esportivos
ADR 0009: MVP Agenda manual sem API, modelo de identidade/proveniência preparado; após base, ingestão central por partida/lote para placar quase em tempo real se cobertura/custo/licença aprovados. Análise interativa pós-jogo como read model opcional posterior de dados de escalação, eventos, estatísticas e resumos espaciais, distinta de Product Analytics. Sem provider, GPU, streaming ou código adiantado. Ver [dados de partidas](match-data-and-analysis.md).

## Web-first e monetização (ADR 0010)
Scaffold inicial web/API/DB/catálogo Storybook em Docker Compose local na branch de código. Componentes native depois; tokens/contratos compartilhados, sem DOM. Planos por tenant e catálogo de entitlements no backend, separados do RBAC, anúncios/patrocínios por escopo e publicação controlada. Sem cobrança/adtech, implantação externa ou serviço extra agora. Ver [dev local](../engineering/local-development.md) e [entitlements](entitlements-and-sponsorship.md).

## Identidade, modularidade e releases (ADRs 0011/0012)
Identity e Clubs separam catálogo canônico, solicitações de inclusão/gestão e tenant ativo; ver [verificação](identity-and-club-verification.md). Monólito modular e feature modules web/native com dependências conhecidas, registro estático, composição shell e capabilities globais/tenant; integração via contratos e propriedade de dados, nenhum plugin remoto. Ver [plataforma modular](modular-platform.md). Release train simples, SemVer e contratos/schema separados, artefatos imutáveis e compatibilidade de rollback web/API/mobile conforme [política](../engineering/versioning-and-rollback.md).

## Infraestrutura, OTel e API-first (ADRs 0013/0014/0015)
MVP self-hosted em Compose e monólito modular, DB local recomendado e mídia em volume privado, portas/adaptadores e configuração validada; nenhum serviço gerenciado, stack central ou gateway no MVP. Evolução por necessidade medida. [Infraestrutura](infrastructure.md), [config](configuration.md), [storage](storage-and-persistence.md).
OTel desde scaffold, backend/Next.js server e browser seletivo, exportação off por padrão, logs estruturados/health independentes. [Observabilidade](observability.md). API própria versionada, OpenAPI proposta; futura API comercial com fachada/contrato separado, datasets autorizados, quotas/metering e kill switch, sem endpoints comerciais no MVP. [API comercial](public-api.md).

Modelo conceitual da fase 3: [dados](../data-model/foundation.md), [contratos](../contracts/api-conventions.md), [permissões](../security/permission-matrix.md). Decisões de mecanismos ainda pendentes.

## ADR 0018 — stack P03 aprovada
NestJS permanece, Keycloak self-hosted é serviço de identidade separado (não microserviço de negócio), Drizzle e migrações SQL versionadas, RLS em tabelas privadas tenant + RBAC servidor. PostgreSQL existente com banco lógico separado para Keycloak e credenciais independentes. Ver ADR 0018 e tarefas; decisões históricas de ORM/auth como candidato ficam superadas nessa direção. Nenhum serviço gerenciado ou novo backend.
