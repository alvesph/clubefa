---
name: web-development
description: "Implementar ou revisar aplicações web Next.js/React do ClubeFã, admin, operador de mídia e editor de camisas responsivo."
---

# web-development

Leia AGENTS.md, docs/architecture/overview.md, docs/design/design-system.md e spec do módulo. Respeite limites de server/client, autenticação e dados privados; não confiar na UI para autorização. Use componentes web aprovados e contratos validados, navegação por teclado, renderização responsiva, estados vazios/erro/loading. Editor/submissão web não abre votação final no web. Preserve bloqueio de tenant e rastreie chamadas ao backend. Verifique build/lint/types/test, quando disponíveis, e descreva estado de cada check.

Para Eventos, ler docs/product/campaigns.md e docs/architecture/campaign-engine.md. Quatro abas fixas + Eventos apenas por campanha visível (ADR 0006). Usar templates controlados, autorização e fases no servidor; submissão web, finalistas admin, voto final app. Não inventar tipos/regras, SDKs ou permissões; testar estado 4/5, expiração e isolamento.

Para Insights, Operação e Equipe/Acessos, ler docs/product/analytics.md e docs/product/roles.md. Separar shells/rotas privadas, UI responsiva de métricas e convite/revogação; autorização sempre no backend.

Web-first ADR 0010: Storybook como catálogo antes das telas; Compose local apenas branch de código, validar breakpoints, temas, motion, estados e fixtures de dois clubes. Ler docs/engineering/local-development.md e fundamentos.

## ADRs 0011/0012
Organizar features por módulo e compor shell/slots a partir de registro tipado; lazy load por rota, sem fetch de recurso desativado, fallback deep-link seguro, teste responsivo. Ler docs/architecture/modular-platform.md, docs/engineering/versioning-and-rollback.md.

## ADRs 0013–0015
Estados transversais e stories, erros e Web Vitals seletivos, OTel server separado do browser; não expor segredo em build/runtime client. Ler docs/design/transversal-states.md, docs/architecture/configuration.md, docs/architecture/observability.md.
