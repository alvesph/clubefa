# ClubeFã

Plataforma de engajamento para clubes de futebol, com foco inicial em clubes de menor porte. Um ecossistema multi-tenant, não um conjunto de aplicativos separados.

## Antes de implementar
- [AGENTS.md](AGENTS.md): regras obrigatórias para agentes e colaboradores.
- [Visão e escopo](docs/product/vision.md)
- [Central da partida e análise pós-jogo](docs/product/match-analysis.md)
- [Explorar, Jogos e Meu clube](docs/product/explore.md)
- [Home e Mural](docs/product/home-feed.md)
- [Agenda — torcedor e administração](docs/product/agenda.md)
- [Memorial e Memórias](docs/product/memorial.md)
- [Elenco e perfis esportivos](docs/product/squad.md)
- [Eventos e campanhas](docs/product/campaigns.md)
- [Insights do clube e Operação ClubeFã](docs/product/analytics.md)
- [Papéis e permissões](docs/product/roles.md)
- [Fundações e microinterações](docs/design/foundations-and-motion.md)
- [Monetização Free/Premium e parcerias](docs/product/monetization.md)
- [Design System](docs/design/design-system.md)
- [Navegação mobile](docs/design/mobile-shell.md)
- [Referências visuais](assets/references/README.md)
- [Arquitetura](docs/architecture/overview.md)
- [Dados de partidas e análise](docs/architecture/match-data-and-analysis.md)
- [ADR 0009 — Placares e análise pós-jogo](docs/adr/0009-match-freshness-and-post-match-analysis.md)
- [Integrações esportivas](docs/architecture/sports-integrations.md)
- [Pessoas e vínculos esportivos](docs/architecture/people-affiliations.md)
- [Motor de campanhas](docs/architecture/campaign-engine.md)
- [Explorar e palpites — arquitetura](docs/architecture/explore-and-predictions.md)
- [ADR 0008 — Navegação global e interesses](docs/adr/0008-global-explore-and-match-interests.md)
- [Product Analytics](docs/architecture/product-analytics.md)
- [ADR 0007 — Analytics e delegação](docs/adr/0007-analytics-and-staff-access.md)
- [Dados e segurança](docs/architecture/data-security.md)
- [Entitlements e patrocínios](docs/architecture/entitlements-and-sponsorship.md)
- [Desenvolvimento local web-first](docs/engineering/local-development.md)
- [ADR 0010 — DS, web-first e monetização](docs/adr/0010-design-system-web-first-and-monetization.md)
- [Qualidade e entrega](docs/engineering/quality.md)
- [Estratégia de branches](docs/engineering/branch-workflow.md)
- [Operação e observabilidade](docs/engineering/operations.md)
- [Decisões e pendências](docs/adr/0001-foundation.md)
- [Roadmap de implementação](docs/roadmap/implementation.md)

As skills do projeto estão em `.agents/skills/`; cada uma referencia a documentação relevante. Não são skills pessoais instaladas na conta.

**Branch canônica:** docs/ai (não mesclar em main).

**Estado:** fundação documental e scaffold existente em PR #4; gate 2 pendente. Consultar README do código para comandos locais, sem executáveis nesta branch. Repositório público: jamais versionar credenciais, dados reais de torcedores ou materiais de terceiros sem autorização.

## Cadastro, arquitetura modular e releases
- [Cadastro e catálogo de clubes](docs/product/onboarding-and-club-registry.md)
- [Identidade e verificação institucional](docs/architecture/identity-and-club-verification.md)
- [Plataforma modular: API, web e app](docs/architecture/modular-platform.md)
- [Versionamento e rollback](docs/engineering/versioning-and-rollback.md)
- [ADR 0011 — Cadastro e catálogo verificado](docs/adr/0011-onboarding-and-verified-club-registry.md)
- [ADR 0012 — Modularidade e releases](docs/adr/0012-modular-platform-and-release-policy.md)

## Infraestrutura e encerramento da especificação visual
- [Estados transversais do Design System](docs/design/transversal-states.md)
- [Infraestrutura em dois estágios](docs/architecture/infrastructure.md)
- [Configuração e variáveis](docs/architecture/configuration.md)
- [Persistência e armazenamento](docs/architecture/storage-and-persistence.md)
- [OpenTelemetry-first](docs/architecture/observability.md)
- [API comercial futura](docs/architecture/public-api.md)
- [Backup e recuperação](docs/engineering/backup-and-recovery.md)
- [Estratégia de testes](docs/engineering/testing-strategy.md)
- [ADR 0013 — Infraestrutura](docs/adr/0013-infrastructure-strategy.md)
- [ADR 0014 — OpenTelemetry](docs/adr/0014-opentelemetry-first.md)
- [ADR 0015 — API comercial](docs/adr/0015-public-api-strategy.md)

Especificação de produto e Design System consolidada: implementação/validação dos componentes no scaffold. Nenhuma infraestrutura ou aplicação executável nesta branch; nenhuma API comercial criada.

## Estádios e jornada do torcedor
- [Produto](docs/product/venues-and-fan-journey.md)
- [Arquitetura](docs/architecture/venues-and-fan-journey.md)
- [ADR 0016](docs/adr/0016-venues-and-fan-journey.md)

PH autorizou iniciar fase 2 (scaffold web-first em Docker Compose). Perfil de estádio e FanJourney são pós-MVP, local canônico previsto na Agenda.

- [Política proposta de direitos de marcas, escudos e imagens](docs/product/media-rights-and-catalog.md): catálogo com placeholder até licença verificável; revisão jurídica antes do piloto.

## Retomar no Codex
- [Estado atual](PROJECT_STATUS.md) · [Glossário](GLOSSARY.md) · [Handoff](docs/engineering/codex-handoff.md)
- [Backlog de tarefas](docs/tasks/README.md) · [ADR 0017](docs/adr/0017-scaffold-baseline-and-codex-handoff.md)
- [Modelo conceitual](docs/data-model/foundation.md) · [Contratos](docs/contracts/api-conventions.md)
- [Matriz de permissões](docs/security/permission-matrix.md) · [Modelo de ameaças](docs/security/threat-model.md) · [Privacidade/retenção](docs/security/privacy-and-retention.md)
Primeira tarefa: P02-001, na branch de código existente. A fase 3 não foi liberada.
