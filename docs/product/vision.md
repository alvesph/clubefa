# Produto — visão, escopo e canais

## Decisões já alinhadas
- SaaS multi-tenant self-service de engajamento para clubes de futebol; piloto planejado: Porto Velho EC, sem pressupor parceria formal já firmada.
- Clube administra seu espaço no ecossistema; torcedor acompanha interações/comunicação e encontra informações oficiais. Não criar rede social aberta de posts de torcedores no MVP.
- Web responsiva para clube/admin/operação de mídia, área pública e criação/submissão de uniformes. Um app mobile único com seleção/acompanhamento de clubes.
- Editor de uniforme 2D parametrizado (cores permitidas, gola, manga, listras, estampas e posição de símbolos); usuário pode enviar material produzido externamente, sem IA geradora interna. Clube seleciona finalistas; votação popular apenas no app.
- Monetização híbrida como direção: cobrança de recursos premium e patrocínios/publicidade. Iniciar desenho de cobrança sem fixar planos, valores, provedores ou aquisição automática de sócio-torcedor. Receita do clube e da plataforma distintas.

## Módulos e status
| Módulo | Objetivo | Status |
|---|---|---|
| Fundação | Identidade, tenant, autenticação, permissões, Design System | prioridade inicial |
| Explorar / Jogos | Descoberta global de conteúdo público, jogos, interesses e palpites gratuitos; atalho Meu clube | direção aprovada; [Explorar](explore.md) |
| Início | Perfil do clube, contadores, próximo jogo, mural | conceito visual aprovado |
| Agenda | Calendário/lista, partidas, placares, eventos próprios e gestão manual; integração externa futura | conceito visual e direção aprovados; ver [Agenda](agenda.md) |
| Central da partida / Análise | Placar oportuno, eventos, escalação e análise tática interativa pós-jogo | futuro após base; MVP manual sem API; [Central da partida](match-analysis.md) |
| Memorial | Conquistas, Acervo, Ídolos, História e Memórias imersivas | conceito aprovado; ver [Memorial](memorial.md) |
| Elenco | Jogadores, comissão técnica, equipe de apoio e perfis/vínculos | direção visual aprovada; ver [Elenco](squad.md) |
| Eventos/Concursos | Aba condicional de campanhas, catálogo de modelos, editor/submissão/votação | direção aprovada; primeiro concurso de uniformes, detalhes pendentes; ver [Eventos](campaigns.md) |
| Torcida/Sócios | Identidade de torcida, associação, reconhecimento | conceito; privacidade e benefícios pendentes |
| Administração | Gestão de conteúdo, equipe e acessos, moderação delegada | direção aprovada; [papéis](roles.md) |
| Insights do clube | Engajamento e crescimento agregado por tenant | conceito aprovado; [Analytics](analytics.md) |
| Operação ClubeFã | Uso global, jornada, retenção e saúde técnica em ambiente privado | conceito aprovado; [Analytics](analytics.md) |
| Cobrança | Planos/entitlements do clube/plataforma | proposta; decisão antes de implementação |

## Métricas de produto propostas
Acompanhamentos distintos de torcida declarada, conversão a sócio (sócios ativos entre torcedores), engajamento por tipo de post, retorno de usuários, ativação de clubes, campanhas concluídas. Não confundir público total do clube fora da plataforma com usuários cadastrados.

## Fora do escopo imediato
Portal jornalístico independente, rede social irrestrita, chat direto, marketplace, apostas (palpites gratuitos sem dinheiro são distintos), geração interna de arte por IA, apps personalizados por clube, scraping de resultados ou contratação de serviços sem aprovação. Não implementar módulos pendentes por antecipação.

O diferencial frente a serviços de placar é a experiência integrada de clube, torcida, acompanhamento, palpites gratuitos e análise esportiva pós-jogo quando disponível. Freshness de placar é prioridade de evolução após a base, não promessa de tempo real no MVP; sem aquisição de dados ou tracking agora (ADR 0009).

## Web-first e receita (ADR 0010)
Construir web responsiva primeiro, validar Design System/fluxos e dados fictícios em Compose local, depois app nativo único. Monetização Free/Premium do perfil de clube, Insights básicos Free e capacidades avançadas Premium; anúncios nativos e parcerias diretas discretas, sem preços, percentuais, pagamentos ou integração de adtech nesta fase. Ver [monetização](monetization.md).

## Identidade e expansão futura (ADR 0011)
Catálogo inicial curado e solicitação de inclusão/gestão verificada; perfil oficial único por clube e cadastro curto do torcedor. Consulados/afiliados, times amadores inclusive de consulados (peladas, partidas, elenco, agenda e comunidade) e outras modalidades são futuro, sem confundir com oficialidade de clube ou implementar no MVP. Ver [cadastro](onboarding-and-club-registry.md).
Todos os módulos de produto seguem [arquitetura modular](../architecture/modular-platform.md), ativação controlada por disponibilidade, tenant, entitlement e autorização, com UX coerente.

## API comercial futura
Direção aceita, não escopo MVP: disponibilizar datasets próprios/autorizados por API comercial separada da API que serve web/app. Sandbox/Starter/Pro/Enterprise como hipóteses, sem preços, quotas ou direitos de terceiros presumidos. Ver [API-first](../architecture/public-api.md).

## Estádios e trajetória pessoal (ADR 0016)
Agenda MVP prepara identidade de estádio. Venues completo e FanJourney pós-MVP: catálogo/gestão verificada, visitas e presença autodeclaradas, histórico pessoal e contadores, sem nova tab. [Especificação](venues-and-fan-journey.md).

## Diretriz aprovada — Football First, Multi-Sport Ready (24/12/2026)
ClubeFã é uma plataforma de relacionamento, organização, engajamento e monetização esportiva. Futebol profissional de menor porte permanece o foco do MVP, não o limite do produto. Uma identidade global poderá participar de múltiplas organizações, com papéis contextualizados. Clubes poderão manter múltiplas modalidades e equipes masculinas, femininas, mistas ou abertas, conforme regras esportivas, categorias etárias e níveis independentes. Não presumir equipe masculina padrão; oferecer paridade funcional e visual. Times amadores e grupos recreativos terão futuramente gestão de participantes, encontros recorrentes, presença, lista de espera, divisão de despesas e organização de eventos. Consulados exigem vínculo aprovado por representante autorizado do clube oficial, revogável e auditado; verificação da identidade, vínculo e direitos de marca são independentes. Nenhum vínculo concede acesso privado ao clube. Monetização futura via central configurável, sem valores ou planos antecipados. Ver [modelo fundamental](../data-model/foundation.md) e [roadmap](../roadmap/implementation.md).

## Marca e internacionalização — aprovado por PH em 24/12/2026
Portuguese First, Internationalization Ready: MVP pt-BR e en-US, preferência por conta e catálogos compartilhados; espanhol e tradução automática são evolução. Brasil permanece mercado inicial, sem operação internacional antecipada. ClubeFã é nome provisório até pesquisa INPI e validação jurídica; identidade multiesportiva definitiva depende dessa validação. Preservar DS, web-first, app único e escopo esportivo já aprovado. Ver [especificação](brand-and-internationalization.md).
