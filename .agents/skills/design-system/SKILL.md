---
name: design-system
description: "Aplicar o Design System do ClubeFã em tokens, composição, layout, componentes, tema light/Dracula e revisão visual."
---

# design-system

Leia docs/design/design-system.md e docs/design/tokens.proposed.json antes de alterar UI; para Home leia docs/product/home-feed.md. Inspecione catálogo existente. Use tokens semânticos e componentes documentados; se não existir, proponha componente/variante antes de criar tela. Não adicione cores, espaçamentos, sombras, fontes, ícones ou backgrounds arbitrários. Garanta mesma hierarquia light/dark, identidade em detalhes parametrizados, estados acessíveis e responsivos. Preserve punho aprovado, cartões só em avaliação, gate de sócio contextual. Entregue contrato de componente, exemplos e verificação visual em ambos os temas; não declarar contraste sem medir.

Para Agenda, ler docs/product/agenda.md e composições de calendário no Design System; reusar MatchCard da Home, manter SyncStatus e origem de integração exclusivamente na administração.

Ao trabalhar em navegação mobile ou Memorial, consultar docs/design/mobile-shell.md e docs/product/memorial.md. Preservar shell, busca única, viewer acessível e classificação/proveniência/autorizações; não duplicar componentes, dados ou registros.

Ao trabalhar no Elenco, ler docs/product/squad.md e docs/architecture/people-affiliations.md. Preservar lista vertical e shell, identidade estável, vínculo temporal por clube/equipe, governança e testes cross-tenant; perfil avançado/estatísticas são futuros.

Para Eventos, ler docs/product/campaigns.md e docs/architecture/campaign-engine.md. Quatro abas fixas + Eventos apenas por campanha visível (ADR 0006). Usar templates controlados, autorização e fases no servidor; submissão web, finalistas admin, voto final app. Não inventar tipos/regras, SDKs ou permissões; testar estado 4/5, expiração e isolamento.

Para Analytics e Equipe/Acessos, leia docs/product/analytics.md, docs/product/roles.md e catálogo de analytics no Design System. Unidades, definição, períodos, estados e alternativa acessível de gráficos; separar operação global e clube sem inventar componentes ou tokens.

Explorar/Jogos: leia docs/product/explore.md, shell ADR 0008 e catálogo; título de aba não repetido, duas variantes de navegação mutuamente exclusivas, interesses e Acompanhar distintos de Torcer, palpites gratuitos e acessíveis.

Para análise esportiva futura, leia docs/product/match-analysis.md e catálogo de Central da partida. Componentes interativos orientados a dados, unidade/legenda/alternativa acessível, ausência distinta de zero, formação vs heatmap de eventos/tracking. Sem desenho estático substituindo interação.

ADR 0010: leia docs/design/foundations-and-motion.md e tokens.proposed.json. Baseline Inter/Lucide, estados/breakpoints, motion discreto agitar punho só em ação, reduzido acessível, variações Light/Dracula em stories, anúncios rotulados compactos. Validar contraste/licença e não inventar ativos.

## ADRs 0011/0012
Compor módulos com shell/slots/tokens existentes, sem lacunas nos estados desativados e sem menu redundante; cadastro curto, busca e status acessíveis. Ler docs/product/onboarding-and-club-registry.md e docs/architecture/modular-platform.md.

## ADRs 0013–0015
Especificação consolidada; ler docs/design/transversal-states.md. Stories estados e a11y/contraste/assets/licenças reais obrigatórios no scaffold, sem inventar estilos.
