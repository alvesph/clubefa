---
name: mobile-development
description: "Implementar ou revisar o app único Expo/React Native do ClubeFã, navegação do torcedor, temas, reações e votação mobile."
---

# mobile-development

Leia docs/architecture/overview.md, docs/design/design-system.md, docs/product/home-feed.md e spec relevante. App único com contexto de clube vindo de fluxo validado; nunca criar app por clube. Reutilize tokens e UI nativa; evite estilos avulsos, DOM ou dependência nativa sem justificativa. Teste safe areas, fontes escaláveis, leitor de tela, navegação, conectividade/erro/retry e troca de clube (limpar queries escopadas). Voto final apenas app conforme domínio, backend autoriza e protege abuso. Não afirmar que User-Agent garante voto mobile. Verifique checks e dispositivos/emuladores disponíveis.

Ao trabalhar em navegação mobile ou Memorial, consultar docs/design/mobile-shell.md e docs/product/memorial.md. Preservar shell, busca única, viewer acessível e classificação/proveniência/autorizações; não duplicar componentes, dados ou registros.

Ao trabalhar no Elenco, ler docs/product/squad.md e docs/architecture/people-affiliations.md. Preservar lista vertical e shell, identidade estável, vínculo temporal por clube/equipe, governança e testes cross-tenant; perfil avançado/estatísticas são futuros.

Para Eventos, ler docs/product/campaigns.md e docs/architecture/campaign-engine.md. Quatro abas fixas + Eventos apenas por campanha visível (ADR 0006). Usar templates controlados, autorização e fases no servidor; submissão web, finalistas admin, voto final app. Não inventar tipos/regras, SDKs ou permissões; testar estado 4/5, expiração e isolamento.

Instrumentar apenas eventos de navegação/exposição permitidos em docs/architecture/product-analytics.md; ações de domínio são autoridade backend. Analytics privado é web, não acrescentar aba ao app do torcedor.

ADR 0008: leia docs/product/explore.md e docs/design/mobile-shell.md; dois contextos, uma BottomNavigation por vez, atalho Meu clube opcional e retorno com estado. Não repetir título de aba óbvio e não adicionar Seguir ao clube. Reusar cards.

Central da partida (futuro): ler docs/product/match-analysis.md e ADR 0009. Detalhe contextual sem nova aba, fonte única, atraso honesto e campo renderizado a partir de dados com seleção de atleta/lista acessível; sem PNG como mapa, sem API direta do app.

ADR 0010: app nativo posterior à validação web; compartilhar tokens/contratos e comportamentos, não DOM. Respeitar safe areas/escala/toque/movimento reduzido, microinterações discretas; voto final continua app-only.

## ADRs 0011/0012
Usar módulos compilados, tokens/contratos e registro local; ignorar capability desconhecida, fallback para cliente antigo sem download de código. Ler docs/architecture/modular-platform.md e docs/engineering/versioning-and-rollback.md; compatibilidade API e IDs de build das lojas.

## ADRs 0013–0015
Na fase nativa, respeitar estados transversais, offline sem duplicar ações irreversíveis, contrato versionado e telemetria opt-in sem PII, sem SDK/stack antecipado. Ler docs/design/transversal-states.md e docs/architecture/observability.md.
