# Roadmap por fases

A ordem é proposta; nenhuma fase de código iniciada. Abrir uma tarefa/PR por fatia vertical, não gerar aplicativo completo de uma vez. Gate de aceite entre fases.

| Fase | Entrega | Gate de aceite |
|---|---|---|
| 0 — Produto e docs | AGENTS, skills, ADR, aprovação de escopo e referência Home | PH revisa documentos; pendências explícitas |
| 1 — Design System | Baseline visual, estados, motion, fontes/ícones e responsividade aprovados; catálogo Storybook a implementar na fundação web | licença de assets e validação real de contraste/teclado/movimento/reflow; sem valores avulsos |
| 2 — Scaffold web-first | Monorepo e web/API/packages mínimos, DB candidato, Docker Compose local e Storybook, gerenciador/libs/versões explicitamente aprovados, CI mínimo a definir, limites de módulos e build ID | build/run/health/testes reais; setup local e stories Light/Dracula, sem integrações externas |
| 3 — Tenancy/auth | Cadastro curto, catálogo canônico, inclusão e solicitação de gestão verificada, MFA staff/operação, clube/usuário/papéis, convites/revogação, autorização, configuração de marca | teste cross-tenant, fixture dois clubes, sessão, duplicidade/claim, acesso pendente, MFA/recuperação, convites, escalada e revogação |
| 4 — Home/Mural | Instrumentação inicial de eventos versionados; Shell global/contextual e Explorar inicial de conteúdo público; Header, próximo jogo via mock/contrato, conteúdo oficial, avaliações, permissões de comentários, contadores | UI aprovada, reações idempotentes, membro certo, estados completos |
| 5 — Agenda | Conceito aprovado; listagem/calendário, cadastro e gestão manual, partidas/resultados, base para fontes externas | contrato, CRUD e autorização; integração Home e Jogos global; identidade canônica, acompanhamentos e palpites gratuitos após regras validadas; sem API externa no MVP; identidade/proveniência e freshness preparados |
| 6 — Memorial/Elenco/Torcida | Memorial/Memórias e Elenco com conceito aprovado; vínculos esportivos estáveis; Torcida pendente; destaque de sócios consentido | histórico com fonte, conteúdo autorizado, visibilidade, viewer acessível, lista vertical e isolamento de vínculos |
| 7 — Eventos/Uniformes | Motor de campanhas por template único, aba condicional, editor 2D/submissão web, seleção clube, voto final mobile e resultado | 4/5 destinos por tenant, regras/antifraude aprovadas, arquivos moderados, fases/links consistentes |
| 8 — Admin/analytics/billing evolutivo | Equipe/acessos, moderação, Insights Free/Premium por clube e Operação global, agregação simples, associação, parcerias/patrocínios e cobrança conforme gates | permissões e métricas auditadas, retenção/coortes, cross-tenant, custos e integração revisados |
| 9 — Piloto | Dados validados, telemetria, runbook, backup/restore, QA e aceite do clube | readiness e rollback, privacidade revisada |
| 10 — Evolução prioritária de placares | Após base, validar fornecedor e cobertura real para placares/eventos oportunos, ingestão compartilhada e alertas opt-in | ADR de licença/custo/cobertura/SLO, reconciliação e resiliência; sem compromisso de integração agora |
| 11 — Análise pós-jogo | Posterior: escalações/estatísticas, camada tática interativa, seleção de atleta e métricas disponíveis; tracking e premium somente se viáveis | dados e direitos validados, qualidade, desempenho e acessibilidade; sem PNG ou tracking ao vivo, sem contratar antecipadamente |

Admin/autorização mínima e onboarding precisam existir antes de publicar itens reais; fase 8 é evolução, não adiamento de controle. O cronograma pode evoluir: conceito da Agenda já aprovado e documentado, sem construir os fluxos pendentes antes de revisão.

## Próxima tarefa sugerida
Fase 1: consolidar docs/AI, validar referência Home e ativo do punho; baseline de fundamentos/motion, responsividade e monetização aceitos (ADR 0010). Aprovar escolhas técnicas pendentes e abrir PR de scaffold web-first em feat/web-foundation a partir de main, Docker Compose e Storybook. Só então testar componentes/estados/temas e iniciar fatias web. Não iniciar código até pedido/aceite.

Instrumentação mínima acompanha as fatias desde a Home; dashboards podem evoluir quando houver dados, sem adiar autorização, convite/revogação, privacidade ou retenção para fase 8.

ADR 0009: prioridade absoluta de construir aspectos básicos primeiro. Avaliar oportunidade de placar quase em tempo real como requisito competitivo antes da expansão pública, sem travar o piloto manual; sequência das fases 10/11 poderá ser refinada com evidência. Análise técnica pós-jogo fica no fim do roadmap, contratos conceituais apenas; nenhuma API esportiva, GPU, pipeline de vídeo ou fornecedor no MVP.

Web-first: React Native/Expo após validação web (ordem/fatias a aprovar); voto final popular continua app-only, sem habilitar votação real na web. Hosting/preview remoto e cobrança/adtech ficam para decisões posteriores. Free/Premium e parcerias são desenho de capacidade comercial, não lançamento de pagamentos/anúncios reais.

## Gates transversais (ADRs 0011/0012)
Cada fatia: registro/contratos, dependências, autorização e capability global/tenant quando pertinente, funcionamento habilitado/desabilitado, UI fallback, teste cross-tenant e migração compatível. Versão/build ID no scaffold, release manifesto e rollback/restore exercitados antes do piloto, política mobile antes das lojas; sem pipeline ou hosting avançados antecipados. Futuro não priorizado: consulados, afiliados, times amadores (peladas/partidas/elenco) e outras modalidades, mediante revisão de identidade, verificação e UX. Ver [cadastro](../product/onboarding-and-club-registry.md), [modularidade](../architecture/modular-platform.md) e [releases](../engineering/versioning-and-rollback.md).
