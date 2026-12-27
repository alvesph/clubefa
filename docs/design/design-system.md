# Design System — primeira entrega obrigatória

## Direção aprovada
Produto clean e profissional, identidade de cada clube sem banner grande ou fundo decorativo. Marca ClubeFã permanece global; identidade do clube é escudo, estrelas, cores/detalhes, nome e geografia. Mesma estrutura em light/dark, sem layouts específicos por tenant. Dark Dracula Vintage preserva a base Dracula sem estética gótica; Light Paper e acentos editoriais seguem a evolução designada abaixo. Visual de referência: mockup “ClubeFã: treino e avaliação da arbitragem” aprovado em 22/12/2026; a imagem ainda não foi versionada neste repo.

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
Espaço neutro, tipografia sem serifa, identidade centralizada quando adequada ao viewport, sem grandes cabeçalhos sólidos. Mockup dark aprovado usa identidade lado a lado em viewport largo; mobile prioriza legibilidade e pode empilhar. Alinhar títulos/conteúdo à esquerda, não centralizar tudo. No mobile, aplicar [AppShell e navegação](mobile-shell.md): ClubProfileHeader completo só na Home; CompactClubHeader nas internas, BottomNavigation persistente e ImmersiveLayout nas experiências imersivas. Isso substitui menu de módulos abaixo do escudo no mobile dos mockups anteriores. Uma única lupa contextual no topo. Web responsiva mantém navegação adequada. Logo no AppBar, separadores sutis, pouca sombra e nenhum gradiente pesado. Próximo jogo seguido imediatamente do mural. Ações de compartilhamento/comentário como ícones + contadores; restrição sócio após toque. Não adicionar imagem de background, texto redundante ou badges de bloqueio.

## Acessibilidade
Meta WCAG 2.2 AA, contraste de texto normal >=4.5:1, texto grande >=3:1, contraste de controles/indicadores >=3:1 quando pertinente. Verificar foco visível e navegação teclado web, leitor de tela nativo, escala de fonte, redução de movimento e alvos de toque confortáveis (44–48 unidades como objetivo). Não usar apenas cor para transmitir significado. Localizar labels e formatos pt-BR. Revisar tamanhos compactos e telas grandes, temas e identidades contrastantes, conteúdo longo, vazio/erro/loading. Não afirmar conformidade antes de testar.

## Agenda — composições aprovadas como direção visual
Consultar [Agenda](../product/agenda.md). Usar os mesmos componentes nos temas e preservar header/nav. Não replicar layout admin na área pública.

| Componente | Contrato conceitual e estados |
|---|---|
| CalendarStrip | período, data selecionada, indicadores de dias com itens, navegação, hoje, sem evento, foco; não depender só de pontos coloridos |
| CalendarView | mês, dias, seleção, quantidade/tipo acessível, navegação e timezone; alternativa de lista |
| MatchCard | competição, mandante/visitante, escudos, data/hora/local/status; sem hora definida, adiado/cancelado, loading/erro; compartilhado Home/Agenda |
| MatchScoreCard | equipes, status, placar opcional, data e competição; parcial/final/desconhecido explícito, nunca 0–0 inventado |
| EventCard | categoria, título, data/hora, local, status; compacta e expandível; link de detalhe |
| EventForm (admin) | discriminante por tipo, campos comuns/específicos, validação, rascunho/publicação, erro/dirty, permissões; drawer desktop e layout responsivo |
| EventStatus | texto e ícone quando útil; separar publicationStatus e sporting/eventStatus; não usar só cor |
| ReminderButton | ícone de sino e nome acessível; on/off, loading, disabled e erro; estado persistido após confirmação; fluxo de consentimento futuro |
| SyncStatus (admin) | fonte, última sincronização bem-sucedida, erro/revisão/andamento, ação quando habilitada; nunca na home pública |

Reutilizar primitives existentes e tokens propostos após validação; adicionar novos tokens só com revisão. CalendarStrip e filtros acessíveis a teclado, leitor de tela e toque; MatchCard/ScoreCard com descrição dos times e placar. Mockup aprovado “Agenda do clube em dois painéis” é ilustrativo; imagens e calendário não são dados reais. Ainda não foi versionado.

## Memorial — composições
Ler [Memorial](../product/memorial.md) e [Mobile shell](mobile-shell.md). Componentes da Agenda e Home continuam compartilhados.

| Componente | Contrato / estados |
|---|---|
| AchievementCard | conquista e categoria, data com precisão, mídia associada, vínculo para registro; sem dupla contagem |
| TrophyCard / ArtifactCard | objeto, fotografia/miniatura, data, categoria, alt, missing media; não confundir objeto e título |
| LegendCard | nome, função, período, retrato ou fallback, link histórico independente do elenco atual |
| HistoricalTimeline | marcos ordenados por data/precisão, estado data desconhecida explícito, alternativa acessível em lista |
| MemorialGallery | agrupamento, filtros, estados loading/vazio/erro, galerias responsivas sem conteúdo fictício |
| MemorialEntryForm | formulário dinâmico por tipo, fontes, relações, mídia, state draft/review/published, permissão e validação |
| MemoryPreviewCard / MemoryCollection | miniatura vertical, categoria/título, registro publicado e ordem curada, fallback visual |
| ImmersiveMemoryViewer / MemoryDetailPanel | gesto vertical e alternativa acessível, item atual/total, mídia preservando proporção, contexto, Voltar e Ver registro consistentes, ações salvar/compartilhar |
| ChampionshipStars | composição compartilhada; vínculo autorizado a conquista, sem geração automática ou duplicar estrelas integradas ao escudo |

Não inventar variante gótica, efeitos metálicos de interface, UI de redes sociais, busca duplicada ou tokens novos; ouro apenas em distinções/ativos de conquistas. Referência visual revisada: navegação persistente inferior e busca única; os cards de uniformes/ídolos não pertencem à lista de conquistas e “Ver registro” deve ter padrão consistente.

## Elenco — composição em lista vertical
Ler [Elenco](../product/squad.md). A lista vertical é padrão aprovado, não uma grade de fotos. Usar shell comum e um único cabeçalho compacto, tema e tokens existentes. Nome/posição/cargo têm prioridade; retratos de tamanho consistente, chevron somente se destino disponível, número opcional acessível, fallback e agrupamentos claros. Não duplicar barra de busca.

| Componente | Contrato conceitual |
|---|---|
| PersonListItem | retrato/fallback, nome, descrição, contexto e estado opcional de navegação; um por linha |
| PlayerListItem | variante com posição e número de camisa opcional, por vínculo/temporada |
| StaffListItem | variante com função/especialidade, sem número de camisa |
| SquadFilter | categoria/temporada/posição/função conforme seção, estados vazio/selecionado/reset |
| PersonProfile | perfil comum reutilizável, cabeçalho contextual Voltar e vínculo atual quando confirmado; sem conta presumida |
| CareerTimeline | vínculos históricos com datas/precisão, clube e função; dados verificáveis |
| PlayerStatistics | futuro, por fonte/partida/temporada, ausência explícita; não inventar números |

Reutilizar PersonProfile no Memorial quando identidade confirmada; LegendCard continua opção de apresentação histórica. Perfil avançado e estatísticas são preparação, não entrega de código.

## Eventos e campanhas
ADR 0006 substitui a regra de cinco destinos fixos: 4 permanentes, quinto Eventos condicional com campanha elegível. Usar [shell](mobile-shell.md) e [especificação](../product/campaigns.md). Visual idêntico em light/Dracula; nenhuma tela de eventos vazia permanente, nenhum layout arbitrário por clube.

| Componente | Contrato conceitual |
|---|---|
| DynamicNavigationItem | componente/composição de BottomNavigation, capacidade por tenant, estado selecionado, foco/4 e 5 destinos, fallback |
| CampaignCard | imagem autorizada, título, fase/status, período, CTA contextual único, lista se múltiplas campanhas |
| CampaignTimeline | etapas ordenadas e datas, estado atual/concluído/pendente/cancelado acessível, sem depender de cor |
| CampaignStatus | status editorial/fase explícitos, labels consistentes, sem badges redundantes |
| CampaignConfigurator | admin web: catálogo controlado, formulário validado por tipo, prévia, rascunho/publicação/permissão |
| CampaignAction | CTA por fase/canal/capability: web submission, admin selection, mobile vote, resultado; loading/disabled/expired/error |

Reusar componentes base e tokens; detalhes do editor e votação serão especificados antes de implementar. Referência [campanha e navegação dinâmica](../../assets/references/events-campaign-navigation.png) é fictícia e não fixa datas/limites, critérios ou arte oficial.

## Analytics e equipe (web admin)
Ler [Analytics](../product/analytics.md) e [Papéis](../product/roles.md). Mesmo sistema light/Dracula; ambiente de operação identificado sem escudo de clube, sidebar responsiva, sem bottom nav mobile no desktop. Exibir somente módulos/ações autorizados; ocultar não é segurança. Sem gráficos 3D, gradientes, dashboards inflados ou estados positivos artificiais.
| Componente | Contrato conceitual |
|---|---|
| AnalyticsDashboardLayout | escopo e contexto explícitos, título, filtros, cards e grid responsivo; estado parcial/erro/vazio |
| MetricCard | metricId, rótulo/unidade, valor, período, delta, definição e última atualização; ausência distinta de zero; sem cor como único sinal |
| PeriodFilter | 7/30/90 dias, comparação com período equivalente, timezone e estado; preservar contexto |
| TrendChart | séries/unidade/legenda, escala honesta, dados acessíveis por tabela e tooltip teclado |
| BreakdownChart | valores/rótulos e dimensão consistente, ordenação por métrica; alternativa textual |
| FunnelChart | etapas de mesma jornada/coorte, contagens e denominador claros, alternativa textual |
| ContentPerformanceTable | título/módulo e métricas autorizadas, paginação/ordenação, estados vazio/erro |
| StaffAccessList | equipe, papel, status e ações permitidas; confirmação de revogação, sem dados sensíveis desnecessários |
| StaffInviteForm / RoleSummary | identificador privado, papel predefinido e resumo de permissões, validação/pendente/erro |
| ModerationQueue | itens denunciados/estados/motivos, ação contextual autorizada, confirmação e trilha de auditoria |

Usar tokens aprovados, não definir nova paleta de gráficos ad hoc; cartões de avaliação preservam semântica distinta de indicadores funcionais. Layouts de analytics são candidatos até validar responsividade, contraste e acessibilidade dos gráficos; sem gráficos nativos obrigatórios no app público.

## Explorar, Jogos e Meu clube — composição mobile
Ler [Explorar](../product/explore.md), [shell](mobile-shell.md) e ADR 0008. Não repetir visualmente título de aba já comunicado pela seleção (ex. Explorar), manter nome semântico e títulos funcionais. Barra global de 4 destinos ou barra de clube de 4/5, nunca as duas; reusar BottomNavigation e AppBar. Meu clube pode usar escudo oficial com fallback shield, alternativa acessível e seleção via cor + estado. Reusar PostCard, ReactionBar, MatchCard, MatchScoreCard, EventCard e ReminderButton; identidade de origem explícita no feed global.
| Componente | Contrato conceitual |
|---|---|
| ExploreFilter | filtro compacto e estados selecionados, reset/vazio, sem duplicar busca ou título |
| ContentInterestMenu | ações contextuais mostrar mais/menos, acompanhar jogos do clube, alertas opt-in; persistência/erro, validação da ação |
| MatchFollowButton | acompanhar/desacompanhar partida, estado selecionado/loading/error; distinto de ReminderButton/alerta e Torcer |
| MyClubShortcut | escudo/fallback, nome acessível, principal opcional e troca; sem forçar associação |
| ScorePredictionForm | dois números por equipe, labels/limites/validação servidor, confirmar, editável/fechado/apurado/cancelado, sem odds ou dinheiro |
| PredictionHistoryItem | partida, palpite próprio, resultado confirmado opcional e status, sem dados de terceiros |

Novos componentes/variantes são contratos propostos a validar. Tema light/Dracula, sem gradient/background decorativo, menus/labels mínimos, controles acessíveis. Títulos de detalhe realmente informativos continuam permitidos.

## Central da partida e análise pós-jogo (futuro)
Consultar [Central da partida](../product/match-analysis.md), ADR 0009. Sem nova aba inferior; abrir detalhe contextual com Voltar, título funcional/placar compacto, segmentos internos só quando dados disponíveis. Não usar PNG solto como mapa/escalação; visualização renderizada de dados, toque e lista alternativa selecionam jogador, painel atualiza métricas e mapa com mesmo contexto. Tema light/Dracula e paleta/legenda acessíveis, teclado/leitor de tela/contraste, escala e estado de dados. Não implementar nesta fase.
| Componente candidato | Contrato visual |
|---|---|
| MatchDetailHeader / ScoreFreshness | equipes, placar opcional, estado, última atualização/atraso, sem selo ao vivo enganoso |
| MatchTimeline | sequência de eventos publicados, correções, tempo/período, estados sem cobertura |
| LineupPitch | campo responsivo renderizado, posições nominais e titulares/reservas, seleção de atleta via mapa ou lista |
| TacticalPitch / SpatialLayer | dados estruturados agregados, tipo de dado, equipe/atleta/recorte, orientação/legenda/unidade/cobertura; heatmap eventos distinto de tracking |
| PlayerMatchDetail | painel contextual ao selecionar atleta, nome/posição/camisa, minutos/substituição, métricas e período disponíveis, sem perfil avançado obrigatório |
| MatchStatsComparison | métricas por equipe/atleta, unidades/denominador, tabela acessível, cobertura parcial |
| MatchAnalysisAvailability | ausência/atraso/parcial/processamento real/erro/versão atualizada; não mostrar dado ausente como zero |

Reusar MatchCard/MatchScoreCard, primitives, AppShell e tokens. Sem escalação inventada ou gráfico animado sem dados, sem biblioteca gráfica nova antes de validar desempenho e acessibilidade.

## Fundações, motion e responsividade (ADR 0010)
Baseline aceito: [fundações e microinterações](foundations-and-motion.md) e tokens.proposed.json. Inter/Lucide, variantes/estados, animação curta de agitar punho ao Torcer (uma vez, sem movimento quando preferido), feedback honesto, sem efeitos exagerados. Catálogo Storybook web antes das telas, breakpoints e regras específicas por superfície; ambos os temas e acessibilidade real obrigatórios. Publicidade nativa compacta rotulada, sem banners gigantes ou layout arbitrário; ver [monetização](../product/monetization.md). A spec não representa código ou contraste visual já testado.

## Cadastro e composição modular (ADRs 0011/0012)
Cadastro curto com Input/Button, busca de clube em lista de identidade canônica (nome/local, estado oficial quando verificado), ação contextual Solicitar inclusão/gestão, estado de análise privado, erro/pendência e retorno à ação original; reusar padrões/temas, sem coleta indevida. Ver [cadastro](../product/onboarding-and-club-registry.md).
Shell e slots de conteúdo/admin compostos por registro tipado de módulos compilados. Ocultar contribuição desabilitada, reflow sem lacuna, preservar navegação contextual e fallback de URL direta com mensagem acessível; loading, indisponível, sem permissão e upgrade são estados distintos. Nunca usar botão bloqueado redundante ou criar tema próprio de módulo. Ver [plataforma modular](../architecture/modular-platform.md).

## Fechamento documental
[Estados transversais](transversal-states.md) complementa fundamentos: loading/skeleton, vazio, erro parcial, offline/stale, toast, confirmação, sessão/forbidden/feature off/upgrade, verificação e feedback de notificações. Reusar componentes, não criar menus ou temas novos. Especificação visual aceita e consolidada, mas tokens executáveis, assets finais licenciados, contraste, responsividade e Storybook precisam de implementação e testes antes de liberação.

## Estádios e trajetória pessoal (futuro)
Venues e FanJourney reutilizam Card, Button/Toggle (Já estive aqui, Estive neste jogo, Assisti ao jogo), dados de origem e contadores distintos, estados acessíveis e galeria, sem nova aba inferior. Agenda MVP exibe local textual ou referência canônica, não exige tela nova. [Spec](../product/venues-and-fan-journey.md).

## Placeholder de identidade
Usar ícone neutro e nome textual quando escudo/fotografia oficial não tiver licença aprovada. Jamais desenhar imitação ou indicar selo oficial. Ver [direitos de mídia](../product/media-rights-and-catalog.md).

## Evolução visual aprovada — Retro Sports Editorial (25/12/2026)
PH aprovou a direção inspirada em papel de leitura digital, revistas e almanaques esportivos, a partir da referência Loop Habit Tracking App. Light — Paper: marfim, areia, grafite e azul vintage; Dark — Dracula Vintage: base Dracula, texto marfim e azul dessaturado. Couro/bronze como acentos editoriais candidatos. A nova direção cromática prevalece sobre a paleta anterior; os valores candidatos estão em tokens.proposed.json e não são tokens executáveis ainda.
Preservar Inter, Lucide, espaçamento, radius, motion, contratos, navegação, identidade global, cores autorizadas dos clubes e semântica funcional/cartões. Personalidade por hierarquia editorial, espaço, superfícies e separadores sutis; sem textura de papel obrigatória, gradientes, fundos decorativos, mascote copiado ou estética caricatural. Memorial remete a almanaque, Agenda a calendário impresso, Mural a jornal esportivo, login acolhedor; troféus e medalhas com apresentação clássica sem inventar ativos ou conquistas. Tipografia editorial por hierarquia Inter; nova família somente após revisão. Aplicável a outras modalidades e ao admin com densidade adequada.
Migração incremental via tokens compartilhados, sem CSS avulso ou fork por tenant. Validar contraste WCAG 2.2 AA, estados, foco, controles, cores de clube, temas, 320/390/768/1024/1440/1920, zoom 200%, teclado e leitor de tela; revisar stories e telas reais antes de promover tokens. Contrastes registrados para a paleta anterior são históricos, não evidência da nova. Sem alteração de arquitetura, autenticação, permissões ou gates. Referência externa não versionada sem licença verificável.

## Identidade contextual e carregamento esportivo (25/12/2026)
Direção solicitada por PH: carregamento com ações esportivas contextualizadas e linha superior com cor predominante do clube. Contratos candidatos: SportLoadingIndicator selecionado por modalidade e contexto (futebol bola girando, basquete bola quicando, vôlei bola sobre rede, tênis raquete/bola; Memorial troféu, Agenda calendário); fallback esportivo neutro. Ilustrações vetoriais próprias/autorizadas, traços editoriais, sem dependência pesada, sem duração artificial ou progresso fictício. Skeleton continua padrão de carregamento parcial; indicador contextual para espera de tela/fluxo quando necessário, status acessível e alternativa estática para reduced motion; preservar estados erro/offline/retry e evitar animações concorrentes.
ClubIdentityStrip: faixa superior discreta (3–5 px candidato, token compartilhado após revisão), cor institucional primária validada da configuração do clube, não inferida exclusivamente do escudo. Fallback semântico da plataforma se ausente/inadequada; validar visibilidade em Light/Dracula e não usar cor como único identificador. Presente no contexto de clube (Home e internas com header compacto), não em Explorar, perfil global ou fluxos imersivos que ocultam shell. Não alterar safe area, navegação, layout por tenant ou cores funcionais. Sem novo tema por clube. Testar troca de contexto, clubes multicoloridos, cores claras/escuras, ausência de cor e ambos temas. Valores e animações finais sujeitos a revisão visual e Storybook.

### Refinamento do loading solicitado por PH
Ícones esportivos pequenos, minimalistas, vetoriais e monocromáticos (24–32 px candidatos), sem ilustração grande ou mascote dominante. Linha fina (2–3 px de espessura, 80–120 px de largura candidatos), com segmento indeterminado quando não houver progresso mensurável. Usar o mesmo token institucional validado de ClubIdentityStrip para a linha no contexto do clube; fallback accent do tema em contexto global ou cor inadequada. Ícone neutro conforme foreground do tema. Movimento discreto, alternativa estática acessível, sem atraso artificial. Validar visibilidade do segmento contra trilho em ambos temas, troca de contexto e reduced motion. Dimensões finais sujeitas à revisão Storybook.

## Autenticação — revisão visual (referência PH, 25/12/2026)
Direção aprovada para documentação: adaptar a composição da referência Login & Sign Up UI/UX enviada por PH, sem copiar sua identidade visual. A referência apresenta dois cards independentes, ícone de identidade, títulos, campos com labels e ícones, CTA destacado, separador de login social e links recíprocos. Não reproduzir gradiente azul/rosa, sombras fortes, ícone genérico de usuário como marca ou cores externas. A imagem externa não será versionada sem autorização de uso verificável.

- Marca global ClubeFã, Inter/Lucide, tokens semânticos compartilhados validados, Light Paper/Dracula Vintage, Surface/Card, Input, Button e Divider. Hierarquia clara, espaçamento consistente e CTA principal único por tela. Texto acolhedor, curto e localizado; exemplos candidatos: “Bem-vindo de volta!” e “Faça parte da torcida!”.
- Login e cadastro em rotas/estados separados, não dois formulários simultâneos. Card centralizado no desktop, composição fluida no mobile, sem navegação de clube antes da autenticação. Sem fundo decorativo ou tema paralelo.
- Login: ação Entrar, com credenciais e MFA somente no fluxo Keycloak autorizado; recuperação e cadastro aparecem como ações funcionais apenas quando habilitados. Cadastro curto futuro: dados mínimos e credenciais no IdP conforme política vigente, depois etapas legais independentes; link para login. Preservar confirmação de e-mail, MFA, recuperação, logout e política de sessão existentes; não alterar regras de segurança nem papéis.
- Login social Google/Facebook aparece na referência, mas não constitui aprovação de integração. Não renderizar botões inoperantes; avaliar provedores separadamente com ADR, segurança e privacidade. Keycloak/OIDC e sessão server-side do ADR 0018 permanecem; adaptar a superfície de autenticação autorizada, sem capturar credenciais em novo formulário fora do fluxo aprovado.
- Estados: foco, preenchimento automático e password managers, erro acessível sem enumeração de contas, loading, indisponibilidade, verificação pendente e MFA conforme contratos vigentes. Não registrar senha, tokens ou PII em telemetria.
- Aceite futuro: revisar stories Light/Dracula, 320/390/768/1440 px, zoom 200%, teclado, leitor de tela, contraste WCAG 2.2 AA e regressões de login/cadastro/recuperação/MFA/logout/sessão conforme funcionalidades existentes. Sem novos tokens ou dependências sem revisão.

Classificação: refinamento visual autorizado para P03-004A, sem reabrir ou alterar critérios de segurança de P03-004. Esta especificação não autoriza código, merge ou deploy.

## Jornada de acesso e leitura legal — revisão de PH (27/12/2026)
Marca centralizada com presença clara, título funcional, um CTA principal por etapa, navegação de retorno e preferências automáticas de tema e idioma, com troca de idioma discreta. Login é distinto de cadastro e de configurações: links públicos de documentos/direitos podem ficar no rodapé sem misturar decisões com autenticação. Identidade técnica precede gravação dos eventos legais; após login normal não apresentar painel de aceite por rotina. Quando faltar evidência vigente, dirigir à etapa legal dedicada, sem acesso funcional até decisão válida; atualização material em conta existente segue fluxo de revisão separado. Não habilitar cadastro/recuperação real nesta tarefa.
- Na abertura do fluxo usar preferência explícita local/da conta, idioma suportado do navegador/sistema e fallback pt-BR, conforme [i18n](../product/brand-and-internationalization.md). Detectar primeiro, personalizar depois: antes do login/cadastro, idioma inicial conforme lista do navegador (pt-BR/en-US, fallback pt-BR) e aparência conforme prefers-color-scheme (Light Paper/Dracula Vintage, fallback Light Paper). Preferência manual existente prevalece; quando não houver override, seguir o sistema inclusive mudanças de tema. Não exibir seletor de tema, engrenagem ou seletor de idioma destacado no formulário. Manter apenas link discreto e acessível de troca de idioma no rodapé das superfícies públicas (incluindo Keycloak e leitura legal), sem bloquear o fluxo. Preservar continuidade, idioma HTML e variante legal efetivamente exibida; nenhuma mudança de política de autenticação. Preferências persistentes por conta (incluindo Seguir o sistema) ficam na fatia de perfil/i18n já planejada, sem nova tabela, menu autenticado ou dependência nesta tarefa.
- Termos, ciência do aviso e preferências opcionais em etapas distintas, nunca um checkbox genérico. Composição reutilizável de leitura com área rolável, texto alinhado à esquerda, versão/vigência/idioma, foco e rolagem acessíveis, sem forçar rolagem como prova de leitura. Ações visíveis com feedback da confirmação do servidor: mudança de estado/cor semântica, ícone e texto (aceito/ciente), nenhuma pré-seleção. Recusa dos termos mantém acesso a documentos, suporte e logout; consentimento opcional pode ser recusado sem bloqueio. Ações opcionais futuras em Configurações > Privacidade, com retirada simples.
- Não usar painel de laboratório como UX de produto; identificação sintética discreta e inequívoca. Demonstrar jornada usando conta fixture e estado isolado, sem formulário de cadastro efetivo nem coletar dados reais. Sem botões inoperantes, passos fictícios apresentados como funcionais ou alteração dos controles de autenticação.
- Gate de todo componente/tela: conformidade com tokens e jornada documentados, stories de estados, contraste, responsividade, teclado, foco visível, NVDA e zoom nativo 200/400%. Check funcional não substitui aceite UX de PH. A paleta da proposta é azul vintage, não a cor ilustrativa de protótipos de conversa. Validar valores antes de promover tokens compartilhados e testar regressões das superfícies afetadas.
