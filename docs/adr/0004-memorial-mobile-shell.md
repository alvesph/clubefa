# ADR 0004 — Memorial e shell mobile
Data: 2026-12-22. Status: direção visual e produto aceitos por PH; detalhes de implementação pendentes.

## Decisões
Memorial com Conquistas, Acervo, Ídolos e História; registros históricos interligados, distinção entre conquista e objeto, fontes/precisão de data, publicação autorizada. Memórias é experiência imersiva por imagem/vídeo, curada, com navegação vertical acessível, detalhe, sem likes nem cópia de redes sociais. Estrelas associáveis a conquistas por decisão explícita do clube.

AppShell mobile padrão: perfil completo exclusivamente na Home, compacto nas principais telas internas, BottomNavigation persistente (originalmente cinco destinos fixos; regra substituída por quatro fixos + Eventos condicional, ADR 0006), ImmersiveLayout sem nav/global header para Memórias e fluxos focados. Uma única busca contextual via lupa do header, com opção de escopo amplo. Adequar Home e Agenda ao padrão. Web responsiva não recebe automaticamente shell mobile.

## Consequências
Conteúdo de novos módulos varia, estrutura permanece uniforme; exige catálogo de componentes, rotas, safe areas, estados e acessibilidade. Registros, estrelas e relações exigem isolamento, curadoria, proveniência e mídia autorizada; evitar contagem duplicada. Mockups fictícios não são fatos históricos.

## Pendências
Tokens finais, mecanismo de busca/catálogo e permissões de salvamento/publicação, formatos e limites de mídia, ordenação/curadoria de Memórias, política de remoção e vínculos de estrelas arquivados, critérios de consentimento/direitos de imagem. Sem código ainda.

Referências: [shell mobile](../design/mobile-shell.md), [Memorial](../product/memorial.md), [Design System](../design/design-system.md).
