# AppShell mobile — navegação e contexto

Status: padrão aprovado por PH em 22/12/2026, substitui a navegação horizontal superior do conceito antigo da Home/Agenda (mobile somente). Web usa navegação responsiva lateral ou horizontal conforme contexto; não impor barra inferior de app em desktop administrativo. Tema light/Dracula e tokens semânticos continuam iguais.

## Contrato estrutural
| Superfície | Cabeçalho | Navegação inferior |
|---|---|---|
| Ambiente global (Explorar, Jogos, Perfil) | AppBar de marca, busca única e ações globais permitidas; sem escudo/identidade de clube obrigatórios | 4 destinos globais |
| Home/perfil público do clube | AppBar global com marca, uma lupa, notificações e perfil conforme fluxo; ClubProfileHeader completo com escudo/estrelas, nome/@/local, contadores e CTAs | persistente |
| Agenda, Memorial, Elenco, Eventos | CompactClubHeader: escudo pequeno, nome do clube ativo, troca de clube contextual, uma lupa, perfil conforme fluxo | persistente |
| Detalhe/experiência imersiva | cabeçalho contextual mínimo (voltar, título, progresso quando necessário); não repetir contexto completo | oculta quando imersivo ou fluxo que exige foco |
| Autenticação/fluxo independente | cabeçalho próprio do fluxo | oculta |

AppShell resolve contexto global ou clube (ADR 0008) e fornece top bar, área de conteúdo com safe areas e bottom nav; conteúdo não desenha shell próprio. No mobile, não duplicar menu de módulos no header. ClubProfileHeader é exclusivo da Home/perfil, não replicar contadores, estrelas grandes ou CTAs nas páginas internas. Preservar logo da plataforma no AppBar global; identidade no compacto por clube; acesso à troca de clube e perfil consistente. Não inventar menu novo sem aprovação.

## BottomNavigation — contexto do clube
Quatro destinos permanentes, mesma ordem: Início (house), Agenda (calendar-days), Memorial (trophy), Elenco (users). Eventos (ticket) é quinto condicional, apenas quando o backend informar ao menos uma campanha participativa publicada/visível no clube ativo (ADR 0006; ver docs/product/campaigns.md). Evento genérico da Agenda não ativa. Ícones de família consistente com rótulos curtos; altura compacta, distribuição uniforme, foco/pressed/selected/disabled conforme tokens; ativo com destaque suave (ícone/texto e fundo sutil), não botões grandes. Alvos de toque confortáveis, safe area inferior, fonte escalável, contraste e rótulo acessível de item selecionado; sem depender apenas de cor. Persistir nas telas principais, não nas experiências imersivas, autenticação ou outros fluxos focados aprovados. Ajustar teclado e scroll para não cobrir conteúdo/ações. Ao sair do detalhe, restaurar contexto/tab/filtro/posição quando possível. Navegação entre clubes limpa contexto/cache escopado; não mostrar dados do clube anterior.

A barra distribui quatro ou cinco itens uniformemente, sem espaço vazio/placeholder, mesmo tamanho de toque e destaque. Mudança do conjunto por tenant/publicação, retorno ao app ou refresh; manter seleção/foco válido, não interromper ação em andamento e usar fallback seguro se aba desaparecer. Capabilities do backend são autoridade de visibilidade; não substituem autorização da ação. Link publicado de campanha encerrada permanece consultável sem exigir aba ativa.

## Busca
Uma única entrada de busca no topo das telas principais. Não duplicar campo “Buscar no Memorial” (ou similar). SearchOverlay reutilizável abre contexto inicial (módulo/clube atual), opção de ampliar a toda plataforma, estados loading/vazio/erro; resultados autorizados e publicados respeitando escopo. No modo Memórias a barra de busca fica oculta. Backend deve aplicar permissões e não indexar dados privados em busca pública. Critérios e escopo de busca global a detalhar; não implementar busca global antecipada.

## Componentes
AppShell, ClubProfileHeader (composição do ClubHeader existente), CompactClubHeader, BottomNavigation, ImmersiveLayout e SearchOverlay; manter uma família de componentes, tokens e padrões. Exemplos em light/dark, viewport estreito/largo representativo, fluxo normal/imersivo, safe areas, escala, teclado/leitor de tela, textos longos e troca de tenant. Padrão definitivo de composição; medidas/tokens numéricos são candidatos até validação. Os mockups são ilustrativos, não dados reais.

## Referência visual
[Home, Agenda e Memorial — shell revisado](../../assets/references/mobile-shell-home-agenda-memorial.png). As três telas ilustram a mesma estrutura; a quinta aba mostrada nesses mockups anteriores é condicional conforme ADR 0006. [Referência revisada de campanhas e 4/5 destinos](../../assets/references/events-campaign-navigation.png). Reusar MatchCard em variantes compactas documentadas; não copiar os dados exibidos. Ver [observações de referência](../../assets/references/README.md).

## Navegação global (ADR 0008)
Explorar (compass), Jogos (calendar-days), Meu clube (shield ou escudo oficial principal com fallback), Perfil (user-round), nessa ordem. Meu clube é atalho para Home contextual, não segundo menu dentro do clube. Sem torcida principal, seleção voluntária; não criar torcida na visita. Global não carrega identidade de clube fictícia. Ao entrar por deep link/atalho/card, substituir barra global pela contextual de 4/5 destinos; nunca renderizar duas simultâneas. Voltar explícito no cabeçalho e comportamento nativo retornam origem (ou Explorar quando não houver origem), estado/filtro/scroll e foco válidos. Ao trocar clube ou sair da conta invalidar estado privado e cache pertinente. Preservar ImmersiveLayout e busca única. Não repetir visualmente título da aba já identificada (ex. Explorar); manter título semântico acessível e cabeçalho de detalhes quando necessário. Explorar começa com conteúdo/filtros, não título ornamental. Ver [Explorar](../product/explore.md).

## Detalhe da partida (evolução futura)
Central da partida abre em rota de detalhe com Voltar contextual, preserva origem Agenda/Jogos/Explorar/Home e não introduz aba inferior nova. Segmentos internos de Resumo/Escalação/Estatísticas/Análise candidatos quando dados disponíveis; campo interativo e painel de jogador pós-jogo, não PNG. Ver docs/product/match-analysis.md; ADR 0009 não altera as barras aprovadas.

## Web-first e responsividade (ADR 0010)
Manter semântica aprovada de contextos, app nativo posterior. Web compact reusa padrão contextual de navegação inferior nas superfícies públicas; desktop web usa sidebar/horizontal adequada sem duplicar barras. Admin web com drawer/sidebar responsivo e sem barra pública; breakpoints e motion em docs/design/foundations-and-motion.md. Sem título redundante, nem spawn de animação ao trocar contexto.

## Composição por capability
ADR 0012: registro local de módulos, capabilities backend e compatibilidade do cliente determinam contribuições de UI. Quatro destinos contextuais normais quando disponíveis e Eventos condicional como definido; shell/core sempre acessível. Se módulo desligado, ocultar destino/widget, reorganizar sem lacunas, fallback de seleção/deep link seguro e retorno ao contexto. Não baixar código remoto nem conceder acesso por navegação. Rever variações de menu no Design System; sem layout inventado. [Arquitetura modular](../architecture/modular-platform.md).
