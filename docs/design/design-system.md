# Design System — primeira entrega obrigatória

## Direção aprovada
Produto clean e profissional, identidade de cada clube sem banner grande ou fundo decorativo. Marca ClubeFã permanece global; identidade do clube é escudo, estrelas, cores/detalhes, nome e geografia. Mesma estrutura em light/dark, sem layouts específicos por tenant. Dark inspirado estritamente no tema Dracula das IDEs (não estética gótica). Visual de referência: mockup “ClubeFã: treino e avaliação da arbitragem” aprovado em 22/12/2026; a imagem ainda não foi versionada neste repo.

## Tokens
A fonte de propostas de tokens está em tokens.proposed.json. Antes de qualquer implementação, validar contraste, tipografia, densidade e estados, depois promover a tokens compartilhados versionados. Sem valores hex, px, font weights avulsos em componentes de produto; declare extensões no catálogo com justificativa. Valores de cores em crest/imagem oficial são ativos, não tokens. Cores do clube entram apenas por tokens semânticos de identidade com fallback acessível. Separar primary da plataforma, brand do clube, estado funcional e cartões. Não trocar semântica de amarelo/vermelho entre temas.

## Primitivos e componentes iniciais
- Primitivos: Text, Heading, Icon, Button, IconButton, Surface/Card, Divider, Avatar, Badge, Input, Dialog/Sheet, Tabs, Skeleton, EmptyState, ErrorState.
- Composição: AppBar, ClubHeader, ClubCrest, ChampionshipStars, ClubStats, ClubNav, MatchCard, PostCard, OfficialPost, EvaluationPost, ReactionBar, MembershipGate, MemberPreview.
- Cada componente documenta props e contratos, estados (default/focus/pressed/disabled/loading/selected/error, quando aplicável), variantes aprovadas, acessibilidade, exemplos light/dark e comportamento responsivo.
- ClubCrest aceita imagem oficial, alt e estrelas (lista de cor/conquista opcional, quantidade derivada, posição superior/inferior proposta; não desenhar estrelas internas ou inventar novas conquistas). Se imagem oficial já tem estrelas, desativar renderização dinâmica. Tamanho/distribuição definidos pelo componente; clube não injeta SVG/CSS arbitrário.
- Reação Torcer: usar o primeiro punho fechado aprovado no mockup, sem redesenhar/inventar equivalente. Criar ou obter asset vetorial autorizado e revisar antes da implementação; usar placeholder claramente marcado só em docs/protótipo. Cartões: forma retangular simples inclinada, sem emojis ou polegares.
- Reações selecionadas: além de cor, estado visível (preenchimento/contorno) e rótulo acessível. Votos, contadores e botões não dependem só da cor.

## Layout visual
Espaço neutro, tipografia sem serifa, identidade centralizada quando adequada ao viewport, sem grandes cabeçalhos sólidos. Mockup dark aprovado usa identidade lado a lado em viewport largo; mobile prioriza legibilidade e pode empilhar. Alinhar títulos/conteúdo à esquerda, não centralizar tudo. Logo no AppBar, separadores sutis, pouca sombra e nenhum gradiente pesado. Próximo jogo seguido imediatamente do mural. Ações de compartilhamento/comentário como ícones + contadores; restrição sócio após toque. Não adicionar imagem de background, texto redundante ou badges de bloqueio.

## Acessibilidade
Meta WCAG 2.2 AA, contraste de texto normal >=4.5:1, texto grande >=3:1, contraste de controles/indicadores >=3:1 quando pertinente. Verificar foco visível e navegação teclado web, leitor de tela nativo, escala de fonte, redução de movimento e alvos de toque confortáveis (44–48 unidades como objetivo). Não usar apenas cor para transmitir significado. Localizar labels e formatos pt-BR. Revisar tamanhos compactos e telas grandes, temas e identidades contrastantes, conteúdo longo, vazio/erro/loading. Não afirmar conformidade antes de testar.
