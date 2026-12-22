---
name: mobile-development
description: "Implementar ou revisar o app único Expo/React Native do ClubeFã, navegação do torcedor, temas, reações e votação mobile."
---

# mobile-development

Leia docs/architecture/overview.md, docs/design/design-system.md, docs/product/home-feed.md e spec relevante. App único com contexto de clube vindo de fluxo validado; nunca criar app por clube. Reutilize tokens e UI nativa; evite estilos avulsos, DOM ou dependência nativa sem justificativa. Teste safe areas, fontes escaláveis, leitor de tela, navegação, conectividade/erro/retry e troca de clube (limpar queries escopadas). Voto final apenas app conforme domínio, backend autoriza e protege abuso. Não afirmar que User-Agent garante voto mobile. Verifique checks e dispositivos/emuladores disponíveis.

Ao trabalhar em navegação mobile ou Memorial, consultar docs/design/mobile-shell.md e docs/product/memorial.md. Preservar shell, busca única, viewer acessível e classificação/proveniência/autorizações; não duplicar componentes, dados ou registros.

Ao trabalhar no Elenco, ler docs/product/squad.md e docs/architecture/people-affiliations.md. Preservar lista vertical e shell, identidade estável, vínculo temporal por clube/equipe, governança e testes cross-tenant; perfil avançado/estatísticas são futuros.
