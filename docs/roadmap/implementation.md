# Roadmap por fases

A ordem é proposta; nenhuma fase de código iniciada. Abrir uma tarefa/PR por fatia vertical, não gerar aplicativo completo de uma vez. Gate de aceite entre fases.

| Fase | Entrega | Gate de aceite |
|---|---|---|
| 0 — Produto e docs | AGENTS, skills, ADR, aprovação de escopo e referência Home | PH revisa documentos; pendências explícitas |
| 1 — Design System | Tokens aprovados, ícones/brand assets, catálogo de primitives e compositions, exemplos light/dark | contraste, responsividade, acessibilidade, UI sem valores avulsos |
| 2 — Scaffold | Monorepo e apps/packages mínimos, gerenciador/libs/versões explicitamente aprovados, CI | build e testes mínimos reais; README de setup |
| 3 — Tenancy/auth | Modelo de clubes/usuário/papéis locais, convites e revogação, autorização, seleção de clube, configuração de marca | teste cross-tenant, fixture dois clubes, sessão, convites, escalada e revogação |
| 4 — Home/Mural | Instrumentação inicial de eventos versionados; Shell global/contextual e Explorar inicial de conteúdo público; Header, próximo jogo via mock/contrato, conteúdo oficial, avaliações, permissões de comentários, contadores | UI aprovada, reações idempotentes, membro certo, estados completos |
| 5 — Agenda | Conceito aprovado; listagem/calendário, cadastro e gestão manual, partidas/resultados, base para fontes externas | contrato, CRUD e autorização; integração Home e Jogos global; identidade canônica, acompanhamentos e palpites gratuitos após regras validadas; sem API externa no MVP; identidade/proveniência e freshness preparados |
| 6 — Memorial/Elenco/Torcida | Memorial/Memórias e Elenco com conceito aprovado; vínculos esportivos estáveis; Torcida pendente; destaque de sócios consentido | histórico com fonte, conteúdo autorizado, visibilidade, viewer acessível, lista vertical e isolamento de vínculos |
| 7 — Eventos/Uniformes | Motor de campanhas por template único, aba condicional, editor 2D/submissão web, seleção clube, voto final mobile e resultado | 4/5 destinos por tenant, regras/antifraude aprovadas, arquivos moderados, fases/links consistentes |
| 8 — Admin/analytics/billing evolutivo | Equipe/acessos, moderação, Insights por clube e Operação global, agregação simples, associação, planos/cobrança conforme decisões | permissões e métricas auditadas, retenção/coortes, cross-tenant, custos e integração revisados |
| 9 — Piloto | Dados validados, telemetria, runbook, backup/restore, QA e aceite do clube | readiness e rollback, privacidade revisada |
| 10 — Evolução prioritária de placares | Após base, validar fornecedor e cobertura real para placares/eventos oportunos, ingestão compartilhada e alertas opt-in | ADR de licença/custo/cobertura/SLO, reconciliação e resiliência; sem compromisso de integração agora |
| 11 — Análise pós-jogo | Posterior: escalações/estatísticas, camada tática interativa, seleção de atleta e métricas disponíveis; tracking e premium somente se viáveis | dados e direitos validados, qualidade, desempenho e acessibilidade; sem PNG ou tracking ao vivo, sem contratar antecipadamente |

Admin/autorização mínima e onboarding precisam existir antes de publicar itens reais; fase 8 é evolução, não adiamento de controle. O cronograma pode evoluir: conceito da Agenda já aprovado e documentado, sem construir os fluxos pendentes antes de revisão.

## Próxima tarefa sugerida
Fase 1: especificar catálogo de tokens/componentes e estados, validar referência Home e ícone do punho, incorporar AppShell e componentes de Agenda, Memorial, Memórias, Elenco, Eventos, Analytics, Equipe/Acessos, Explorar e Jogos globais aprovados, com estados e contratos, sem implementar tela. Depois aprovar stack de scaffold. Não iniciar código até pedido/aceite.

Instrumentação mínima acompanha as fatias desde a Home; dashboards podem evoluir quando houver dados, sem adiar autorização, convite/revogação, privacidade ou retenção para fase 8.

ADR 0009: prioridade absoluta de construir aspectos básicos primeiro. Avaliar oportunidade de placar quase em tempo real como requisito competitivo antes da expansão pública, sem travar o piloto manual; sequência das fases 10/11 poderá ser refinada com evidência. Análise técnica pós-jogo fica no fim do roadmap, contratos conceituais apenas; nenhuma API esportiva, GPU, pipeline de vídeo ou fornecedor no MVP.
