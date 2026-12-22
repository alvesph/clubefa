# Agenda — experiência do torcedor e gestão do clube

Status: conceito visual e direção de produto aprovados por PH em 22/12/2026. Referência: mockup "Agenda do clube em dois painéis", tema Dracula; números, datas, adversários e resultados são fictícios. A referência visual ainda não foi versionada. Regras operacionais abaixo marcadas como propostas precisam ser refinadas antes de implementar.

## Objetivo
Centralizar partidas, resultados e acontecimentos do clube em uma linha do tempo e calendário. Funcionar mesmo para clubes sem cobertura em APIs; começar com cadastro manual, preparar a evolução para importação externa. Não confundir Agenda (quando acontece) com Eventos (participar de campanhas, concursos, votações etc.). Campanhas podem aparecer na Agenda por suas datas, com uma ligação à experiência de participação; não duplicar sua fonte de verdade.

## Visão do torcedor (web e app)
- Mobile: CompactClubHeader (sem contadores, CTAs nem escudo/estrelas grandes) e BottomNavigation persistente com Agenda ativa; uma lupa contextual no topo, sem busca duplicada. Web usa navegação responsiva apropriada; ver docs/design/mobile-shell.md. Sem banner.
- Filtros Todos | Jogos | Eventos; calendário mensal ou lista, navegação por mês e faixa semanal com marcação de dias. Seleção de data e filtro funcionam em conjunto; definir comportamento de seleção e navegação nos detalhes antes de implementar.
- Próximos: MatchCard com mandante/visitante, escudos, competição, hora, local, status quando necessário; EventCard com título, categoria, data/hora e local. Ordenar por início, com desempate estável; partida em andamento em destaque sem exigir placar ao vivo no MVP.
- Resultados anteriores: MatchScoreCard, placar e status Encerrado. Não mostrar 0–0 quando resultado desconhecido. Adiado/cancelado não aparece como encerrado; datas indefinidas explicitamente indicadas.
- Detalhe do item, ação de lembrete individual (proposta: opt-in para um item e notificações de mudança/cancelamento), sem exigir associação para ver conteúdo público. Não exibir controles de sincronização, origem manual/API ou informação de operação; exibir aviso discreto se resultado/status estiver desatualizado quando pertinente.
- Data/hora no fuso do evento/clube, com indicação se diferente do dispositivo. Sem data/horário fabricado. Home “Próximo jogo” reutiliza MatchCard e consulta a mesma fonte da Agenda.
- Estados: carregando, vazio por período/filtro, erro, sem conexão com dados anteriores identificados, partida sem horário, horário alterado, evento cancelado, placar indisponível.

## Visão do operador/administrador (web)
- Listagem por período/filtro, data, evento, origem Manual/API, status de publicação, menu de ações. Botão Novo evento abre formulário responsivo (drawer em desktop, página/sheet em mobile).
- Formulário dinâmico por tipo; salvar rascunho ou publicar, mediante autorização. Categorias propostas: jogo, lançamento, encontro, evento, treino aberto, campanha. Campos comuns: título, início/fim opcional, fuso, local (presencial/online/a definir), descrição, categoria, link opcional. Partida: mandante/visitante, competição, rodada opcional, estádio, placar opcional, status esportivo; não aceitar placar negativo ou associar o mesmo time aos dois lados. Sem campos desnecessários no tipo.
- Fluxo inicial proposto: criar rascunho > revisar > publicar > editar/cancelar/arquivar; cancelamento ou mudança deve preservar histórico e atualizar visões e lembretes consistentes. Publicação pode depender de permissão distinta de edição.
- Quando integração habilitada: indicar última sincronização bem-sucedida, origem, ação Sincronizar (respeitar limites), revisão de conflitos/duplicatas. Não exibir botão ativo sem provedor configurado. Dados importados podem exigir revisão antes de publicar; modo de publicação automática por fonte e clube é pendente.
- Permissões (proposta): operador de mídia cria/edita dentro do próprio tenant, publicação/cancelamento e gestão da fonte exigem capacidade específica concedida pelo administrador. Nunca aceitar autorização só na UI.

## Estados e contratos conceituais
Separar publicação (DRAFT, PUBLISHED, ARCHIVED; REVIEW_REQUIRED como sinal/estado editorial a definir) de estado do acontecimento (SCHEDULED, IN_PROGRESS, FINISHED, POSTPONED, CANCELLED). “Revisar” é situação operacional, não estado esportivo. Jogos e eventos podem ter dados especializados com uma projeção comum para calendário. MANUAL / EXTERNAL descreve proveniência, não permissão. Detalhes técnicos: [integrações esportivas](../architecture/sports-integrations.md).

## Aceite
1. Mesmo clube e período exibem dados publicados consistentes na Home, lista e calendário. Troca de filtro/data não mistura tenants.
2. Partida futura, em andamento, encerrada, adiada e cancelada são diferenciáveis por texto e não só por cor.
3. CRUD manual funciona sem integração; público não vê rascunho, conflitos administrativos ou segredos.
4. Um operador de outro clube não pode editar, publicar, cancelar ou sincronizar objetos do tenant; permissões verificadas no backend.
5. Quando integração existir: repetir importação não duplica; alteração de data afeta o item existente; falha mantém último dado conhecido; correção manual não é apagada silenciosamente. Verificar condições de corrida e permissão de revisão.
6. Calendário/lista, formulário por tipo, loading, vazio e erro acessíveis, light/Dracula e responsivos.
7. Não confundir evento de calendário com campanha/votação; link respeita regras web/app previamente acordadas.

## Pendências
Escolher fornecedor/cobertura/licença e custo; regras de prioridade por campo, auto-publicação, frequência de sincronização, política de notificações, fuso de apresentação, fonte de adversários e competição, categorias finais e UX de detalhes. Não contratar API ou implementar integração ao vivo antes de aprovar.

## Campanhas
Datas públicas de campanhas participativas são projeção do domínio Campanhas (mesma fonte e links de fase/resultado). Um treino, jogo ou evento de calendário nunca ativa Eventos; aba condicional somente com campanha publicada e visível. Após arquivo, links históricos publicados podem continuar acessíveis. Ver [Campanhas](campaigns.md).

## Jogos globais (ADR 0008)
Aba Jogos consolida partidas/resultados publicados de todos os clubes, usa mesma fonte da Agenda, permite destacar partidas acompanhadas e interesses de jogos por clube sem declarar torcida. Acompanhar não é notificação automática nem Torcer. Reusar MatchCard/ScoreCard; garantir identidade canônica confirmada de jogo entre clubes, nunca deduplicar por nome/data apenas. Palpites gratuitos separados do resultado oficial, conforme [Explorar](explore.md), sem apostar. Sem fornecedor ou placar ao vivo antecipado.

## Central da partida e evolução de placar (ADR 0009)
Detalhe de jogo reutilizado na Agenda, Jogos, Explorar e Home. No MVP dados manuais, sem API. Após base priorizar placares quase em tempo real com atualização e cobertura honestas, sem promessa até validar fornecedor. Análise interativa pós-jogo futura, não nova aba inferior; seleção de atleta, mapa renderizado de dados, estatísticas disponíveis, sem PNG estático. Ver [Central da partida](match-analysis.md).

## Estádios (ADR 0016)
Na fase Agenda, prever Venue ID canônico opcional, fallback textual/local a definir e nome histórico, sem exigir perfil ou gestão do estádio. Vínculos multi-clube não concedem edição. Perfil completo de estádio e FanJourney após MVP. Ver [estádios e trajetória](venues-and-fan-journey.md).
