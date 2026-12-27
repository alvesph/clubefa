# Design System — fundações, estados e microinterações
Status: baseline de 22/12/2026 preservado em contratos, Inter, Lucide, catálogo, responsividade e microinterações; direção cromática Retro Sports Editorial aprovada em 25/12 e priorizada por PH em 27/12/2026. Valores e contratos abaixo são baseline de implementação, sujeitos à verificação de contraste, licenças e ajuste após testes. Não são componentes executáveis já implementados. Fonte numérica em tokens.proposed.json; uma única fonte compartilhada de tokens executáveis quando houver código.

## Identidade e tokens
Clean, sem gradiente pesado ou fundo decorativo; identidade do clube em escudo, estrelas autorizadas e acentos acessíveis. Tema Light e Dracula mantêm a mesma composição; a paleta base aprovada não muda arbitrariamente por módulo. Cor de clube somente por token validado com fallback da plataforma e contraste. Cores semânticas de erro/sucesso/aviso distintas dos cartões do futebol. Contraste mínimo WCAG AA como meta (texto normal 4,5:1, texto grande e controles relevantes 3:1), verificar combinações reais, limites e estados. Cores de borda decorativa podem ser sutis, mas usar outline acessível para controles/foco; não confiar somente em cor.
- Inter com fallback sans de sistema, regular 400/medium 500/semibold 600/bold 700; verificar licença antes de empacotar fonte, sem depender de CDN em runtime. Tamanhos 12/16/20/24/32 e line-height em tokens; web preferir rem e zoom, native respeitar escala.
- Lucide para ícones lineares, 16/20/24, espessura consistente; não misturar famílias. Ativos próprios de punho, cartões e estrelas (validar vetores/licenças antes de código), não substituir punho por emoji/polegar. Escudo de clube como mídia autorizada, não ícone arbitrário. IconButton tem nome acessível, tooltip quando útil, alvo >=44 no toque, estado selecionado por forma/texto e cor. Mapa de ícones semânticos: Início house, Explorar compass, Agenda/Jogos calendar-days, Meu clube shield/escudo, Memorial trophy, Elenco users, Eventos ticket, Acompanhar bell (alerta tem estado claramente distinto), Palpite target, Estatísticas chart-no-axes-combined, Perfil user-round, Configurações settings, Busca search, Comentários message-circle, Compartilhar share-2, Mais ações ellipsis, Voltar arrow-left. Referências de nome devem ser validadas contra biblioteca instalada.
- Spacing 4/8/12/16/24/32/48, radius 6/12/16/pill, sem sombras decorativas. Alturas de botão compact 32 (desktop denso), regular 40 e grande 48; alvos de toque >=44 (inclusive ícones/controle compacto via padding/hit area). Não reduzir tipografia para caber.

## Botões e padrões de ação
| Variante | Uso |
|---|---|
| Primary | Ação principal da tela/seção, accent/onAccent, rótulo direto |
| Secondary | Alternativa/cancelar, borda e texto contrastantes |
| Ghost | Ação contextual leve, link/detalhe sem competição visual |
| Destructive | Ação destrutiva explícita, token de tema, confirmar quando irreversível |
| IconButton | Ações já conhecidas, nome acessível, não adicionar texto redundante em telas compactas |
| ToggleButton | Estado ligado/desligado (ex. Torcer, Acompanhar), sem depender da cor |

Estados: default, hover (web onde suportado), focus-visible, pressed (feedback discreto), selected/active, disabled (motivo quando necessário), loading (preservar dimensões/rótulo, impedir duplicação), success/error contextual. Confirmação após sucesso do servidor, UI otimista apenas quando reversível e reconciliada; on error restaurar estado, mostrar mensagem e oferecer retry. Não deslocar layout, mostrar spam de toasts, confundir loading com sucesso ou aplicar animação que não corresponde a mudança. Comportamento sem hover em toque; foco teclado e leitor de tela testados.

## Motion — microinterações
Motion funcional e curto: feedback 120ms, transição 180ms, reação Torcer 240ms candidatos; reduzir a zero ou feedback estático se preferência de movimento reduzido. Sem autoplay de interface, bounce infinito/confete/brilhos, parallax, efeitos sonoros/hápticos obrigatórios.
- Torcer (punho em publicação): no gesto de ativação, leve agitar do ícone (0° → -6° → +6° → 0°, uma vez); sem mexer na posição do card, contador, layout ou outros ícones. Estado pressionado imediado sutil; confirmação selecionada/contador apenas conforme resposta ou atualização otimista reconciliável. Ao retirar, feedback simples sem nova celebração; retry não dispara animação duplicada. No CTA Torcer pelo clube, variante de mesma família apenas no ato de declarar apoio, não em visita ou atualização automática. Não confundir vínculos.
- Cartões amarelo/vermelho: leve realce/pressão e contorno/preenchimento de seleção; não animar como punição, agressão ou comemoração. Exclusivos de post de avaliação.
- Acompanhar/alerta, salvar, abas e filtros: mudança de estado estática imediata/discreta, transição de cor/indicador sem deslocar conteúdo, ícone e rótulo coerentes. Respeitar ação independente de notificação.
- Sheet/dialog: curta entrada/saída, foco/restauração, fechamento seguro; sem bloquear navegação com animações. Skeleton baixo impacto sem animação incessante; reduzir movimento quando configurado. Testar preferência do SO/navegador e configuração app quando houver.
- Não transformar cada clique em animação; evitar motion concorrente. Usar propriedades de transformação/opacidade quando apropriado, impacto medido e sem dependência de biblioteca pesada. Valores baseline podem ajustar por evidência/feedback, sem inventar variantes por tela.

## Formulários, cards, abas e feedback
| Componente | Contrato base |
|---|---|
| TextField / TextArea | label visível, valor, hint, required, erro associado, disabled/read-only, evitar placeholder como label |
| Select / Checkbox / Radio / Switch | escolha acessível, estado e valor explícitos, teclado e toque; switch para mudança on/off, checkbox seleção |
| SearchOverlay | única lupa contextual, escopo, resultados autorizados, limpar/e estados de busca |
| Tabs / SegmentedControl | seleção semântica visível e rótulo curto; não substituir navegação principal por abas internas redundantes |
| Surface / Card / ListItem | espaçamento consistente, hierarquia, foco e ação única clara; não transformar toda superfície em botão se houver ações independentes |
| Dialog / Drawer / Sheet | título só se funcional, ações principal/secundária, foco, escape/voltar, confirmação e scroll |
| Skeleton / EmptyState / ErrorState / InlineNotice | ausência distinta de zero/erro, motivo e CTA útil; não usar filler ou falso status |
| Tooltip / Toast | complementar, não esconder informação necessária, mensagens curtas, evitar duplicação e auto-dispensar erro importante |
| Table / Pagination / FilterBar | cabeçalhos semânticos, estados/ordenação/filtro, responsividade/scroll controlado, preservar contexto |
| MediaCard / Avatar / ClubCrest | proporção estável, alt, fallback, mídia licenciada; sem crop enganoso |
| SponsorBanner / SponsoredCard / PartnerOffer | rótulo comercial explícito, mídia autorizada, CTA único, sem interromper interação, ver monetização |

## Responsividade web-first
Breakpoints baseline de viewport web: compact até 639px, medium 640–1023px, wide 1024–1439px, extraWide >=1440px. CSS responsivo e composição por conteúdo, não só largura; sem equivalência rígida px/dp native. Testar 320, 390, 768, 1024, 1440 e 1920, zoom 200%, textos longos, teclado, leitor de tela, landscape e ambos os temas. Aplicar alvos acessíveis e safe areas.
- Compact: coluna única, AppShell global ou clube (uma barra inferior), modais/sheets e formulários simples; painéis admin no mobile com navegação compacta/drawer, não forçar barra pública.
- Medium: uma ou duas colunas quando cards têm espaço, navegação adaptativa, sem duplicar menus.
- Wide/extraWide: web público usa navegação lateral/horizontal conforme contexto, conteúdo central com max-width por composição e coluna auxiliar somente informação útil; admin sidebar, tabelas, filtros e detalhe. Não esticar cards de mídia desnecessariamente. Sem bottom navigation mobile simultânea com sidebar. Header completo do clube só Home/perfil, internas compactas e sem títulos repetidos. Web e nativo compartilham tokens/semântica/contratos e comportamentos; componentes separados. App nativo posterior valida safe area, teclado, gestos e acessibilidade própria.

## Catálogo interativo e gate
Storybook para web é laboratório inicial; stories por primitive/composição, estados/temas, largura, dois clubes fictícios e exceções de conteúdo/dados. Storybook e código real na branch de implementação; docs/ai contém apenas especificações, referências e critérios. Medir contraste (incluindo selected/disabled/foco, bordas de controle), responsividade e reduzir movimento; testes de interação por teclado/toque, rollback de estado e regressão visual quando infraestrutura existir. Revisar licença e vetores do punho/logo, tipografia e ícones, não inventar assets oficiais. A etapa de especificação está aceita; fechamento de produção depende de testes no ambiente real, não de uma imagem. Alterações futuras por versão/ADR quando necessário, não por cópia de CSS.

### Conferência preliminar de tokens (histórica — paleta de 22/12)
Contraste calculado sobre cores sólidas base: primary/onAccent ~7,30:1 Light e ~5,90:1 Dracula; destructive/onDestructive ~5,47:1 e ~4,53:1. Borda decorativa tem contraste menor e não serve como única delimitação de input; controlBorder e focus separados. Foreground semântico de erro/sucesso ajustado por tema sem mudar paleta base. Isso não substitui validação dos componentes, sobreposições, estados e temas em Storybook.

[Prancha conceitual Light/Dracula](../../assets/references/design-system-light-dracula.png): referência visual ilustrativa; não substituir a marca/punho aprovado, nem cores/estados normativos. Quadros da animação são demonstração estática; comportamento real será validado no Storybook.

## Fechamento de estados
Ver [estados transversais](transversal-states.md): erros locais, estado parcial/offline/stale, confirmação, sessão expirada, acesso/entitlement, verificação oficial, ausência distinta de zero e estados de notificação. Catálogo e teste real no scaffold, sem alterar paletas ou motion aprovados.

## Evolução visual aprovada — Retro Sports Editorial (25/12/2026)
PH aprovou a direção inspirada em papel de leitura digital, revistas e almanaques esportivos, a partir da referência Loop Habit Tracking App. Light — Paper: marfim, areia, grafite e azul vintage; Dark — Dracula Vintage: base Dracula, texto marfim e azul dessaturado. Couro/bronze como acentos editoriais candidatos. A nova direção cromática prevalece sobre a paleta anterior; os valores candidatos estão em tokens.proposed.json e não são tokens executáveis ainda.
Preservar Inter, Lucide, espaçamento, radius, motion, contratos, navegação, identidade global, cores autorizadas dos clubes e semântica funcional/cartões. Personalidade por hierarquia editorial, espaço, superfícies e separadores sutis; sem textura de papel obrigatória, gradientes, fundos decorativos, mascote copiado ou estética caricatural. Memorial remete a almanaque, Agenda a calendário impresso, Mural a jornal esportivo, login acolhedor; troféus e medalhas com apresentação clássica sem inventar ativos ou conquistas. Tipografia editorial por hierarquia Inter; nova família somente após revisão. Aplicável a outras modalidades e ao admin com densidade adequada.
Migração incremental via tokens compartilhados, sem CSS avulso ou fork por tenant. Validar contraste WCAG 2.2 AA, estados, foco, controles, cores de clube, temas, 320/390/768/1024/1440/1920, zoom 200%, teclado e leitor de tela; revisar stories e telas reais antes de promover tokens. Contrastes registrados para a paleta anterior são históricos, não evidência da nova. Sem alteração de arquitetura, autenticação, permissões ou gates. Referência externa não versionada sem licença verificável.

## Identidade contextual e carregamento esportivo (25/12/2026)
Direção solicitada por PH: carregamento com ações esportivas contextualizadas e linha superior com cor predominante do clube. Contratos candidatos: SportLoadingIndicator selecionado por modalidade e contexto (futebol bola girando, basquete bola quicando, vôlei bola sobre rede, tênis raquete/bola; Memorial troféu, Agenda calendário); fallback esportivo neutro. Ilustrações vetoriais próprias/autorizadas, traços editoriais, sem dependência pesada, sem duração artificial ou progresso fictício. Skeleton continua padrão de carregamento parcial; indicador contextual para espera de tela/fluxo quando necessário, status acessível e alternativa estática para reduced motion; preservar estados erro/offline/retry e evitar animações concorrentes.
ClubIdentityStrip: faixa superior discreta (3–5 px candidato, token compartilhado após revisão), cor institucional primária validada da configuração do clube, não inferida exclusivamente do escudo. Fallback semântico da plataforma se ausente/inadequada; validar visibilidade em Light/Dracula e não usar cor como único identificador. Presente no contexto de clube (Home e internas com header compacto), não em Explorar, perfil global ou fluxos imersivos que ocultam shell. Não alterar safe area, navegação, layout por tenant ou cores funcionais. Sem novo tema por clube. Testar troca de contexto, clubes multicoloridos, cores claras/escuras, ausência de cor e ambos temas. Valores e animações finais sujeitos a revisão visual e Storybook.

### Refinamento do loading solicitado por PH
Ícones esportivos pequenos, minimalistas, vetoriais e monocromáticos (24–32 px candidatos), sem ilustração grande ou mascote dominante. Linha fina (2–3 px de espessura, 80–120 px de largura candidatos), com segmento indeterminado quando não houver progresso mensurável. Usar o mesmo token institucional validado de ClubIdentityStrip para a linha no contexto do clube; fallback accent do tema em contexto global ou cor inadequada. Ícone neutro conforme foreground do tema. Movimento discreto, alternativa estática acessível, sem atraso artificial. Validar visibilidade do segmento contra trilho em ambos temas, troca de contexto e reduced motion. Dimensões finais sujeitas à revisão Storybook.
