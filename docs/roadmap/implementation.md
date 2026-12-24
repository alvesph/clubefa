# Roadmap por fases

A ordem é aprovada como direção, com gates. PH autorizou iniciar fase 2 em 22/12/2026; rastrear execução no PR de código. Abrir uma tarefa/PR por fatia vertical, não gerar aplicativo completo de uma vez. Gate de aceite entre fases.

| Fase | Entrega | Gate de aceite |
|---|---|---|
| 0 — Produto e docs | AGENTS, skills, ADR, aprovação de escopo e referência Home | PH revisa documentos; pendências explícitas |
| 1 — Design System | Baseline visual, estados, motion, fontes/ícones e responsividade aprovados; catálogo Storybook a implementar na fundação web | licença de assets e validação real de contraste/teclado/movimento/reflow; sem valores avulsos |
| 2 — Scaffold web-first | Monorepo e web/API/packages mínimos, DB candidato, Docker Compose local e Storybook, gerenciador/libs/versões explicitamente aprovados, CI mínimo a definir, limites de módulos e build ID | build/run/health/testes reais, config validada, instrumentação OTel testada local com exportação off por padrão; setup/stories Light/Dracula e estados, sem integrações externas |
| 3 — Tenancy/auth | Cadastro curto, catálogo canônico, inclusão e solicitação de gestão verificada, MFA staff/operação, clube/usuário/papéis, convites/revogação, autorização, configuração de marca | teste cross-tenant, fixture dois clubes, sessão, duplicidade/claim, acesso pendente, MFA/recuperação, convites, escalada e revogação |
| 3B — Billing Foundation | Central de Monetização, RBAC financeiro, catálogo de features/planos, políticas comerciais, assinaturas, entitlements, comissões/incentivos, auditoria e adapter simulado | Gate 3 concluído; testes de isolamento, autorização comercial, idempotência, transições de assinatura e OTel sem dados sensíveis; aceite PH antes da fase 4 |
| 4 — Home/Mural | Instrumentação inicial de eventos versionados; Shell global/contextual e Explorar inicial de conteúdo público; Header, próximo jogo via mock/contrato, conteúdo oficial, avaliações, permissões de comentários, contadores | UI aprovada, reações idempotentes, membro certo, estados completos |
| 5 — Agenda | Conceito aprovado; listagem/calendário, cadastro e gestão manual, partidas/resultados, local canônico de estádio opcional com fallback textual, base para fontes externas | contrato, CRUD e autorização; integração Home e Jogos global; identidade canônica, acompanhamentos e palpites gratuitos após regras validadas; sem API externa no MVP; identidade/proveniência e freshness preparados |
| 6 — Memorial/Elenco/Torcida | Memorial/Memórias e Elenco com conceito aprovado; vínculos esportivos estáveis; Torcida pendente; destaque de sócios consentido | histórico com fonte, conteúdo autorizado, visibilidade, viewer acessível, lista vertical e isolamento de vínculos |
| 7 — Eventos/Uniformes | Motor de campanhas por template único, aba condicional, editor 2D/submissão web, seleção clube, voto final mobile e resultado | 4/5 destinos por tenant, regras/antifraude aprovadas, arquivos moderados, fases/links consistentes |
| 8 — Admin/analytics/billing evolutivo | Equipe/acessos, moderação, Insights Free/Premium por clube e Operação global, agregação simples, módulo ST com painel básico, parcerias/patrocínios, Agitar em fatia própria e cobrança conforme gates | permissões e métricas auditadas, retenção/coortes, cross-tenant, custos e integração revisados |
| 9 — Piloto | Dados validados, telemetria, runbook, backup/restore, QA e aceite do clube | readiness/rollback, restore off-host testado, TLS/hardening/RPO/RTO e privacidade revisados |
| 10 — Evolução prioritária de placares | Após base, validar fornecedor e cobertura real para placares/eventos oportunos, ingestão compartilhada e alertas opt-in | ADR de licença/custo/cobertura/SLO, reconciliação e resiliência; sem compromisso de integração agora |
| 11 — Análise pós-jogo | Posterior: escalações/estatísticas, camada tática interativa, seleção de atleta e métricas disponíveis; tracking e premium somente se viáveis | dados e direitos validados, qualidade, desempenho e acessibilidade; sem PNG ou tracking ao vivo, sem contratar antecipadamente |
| 12 — Venues e FanJourney (pós-MVP) | Perfil e gestão verificada de estádios, associações, visitas/presença/assistiu e trajetória pessoal privada; map/conquistas posteriores | dados/licenças, claim, privacidade, dedup, fallback e UX revisados; sem nova aba |

Admin/autorização mínima e onboarding precisam existir antes de publicar itens reais; fase 8 é evolução, não adiamento de controle. O cronograma pode evoluir: conceito da Agenda já aprovado e documentado, sem construir os fluxos pendentes antes de revisão.

## Próxima tarefa sugerida
Fase 1: especificação do Design System consolidada e aceita, incluindo estados transversais. Validação real de referência Home, punho/logo autorizado, contraste, acessibilidade, motion e responsividade permanece no scaffold. PH aprovou prosseguir para scaffold web-first em feat/web-foundation a partir de main, Docker Compose e Storybook. Vincular SHA documental aprovado no PR de código; consolidação da branch docs/ai sem mesclar em main e merge somente quando autorizado. Selecionar e validar escolhas técnicas do scaffold, declarar pendências. Só então testar componentes/estados/temas e iniciar fatias web. Aceite para fase 2 concedido; não iniciar fase 3 antes do gate.

Instrumentação mínima acompanha as fatias desde a Home; dashboards podem evoluir quando houver dados, sem adiar autorização, convite/revogação, privacidade ou retenção para fase 8.

ADR 0009: prioridade absoluta de construir aspectos básicos primeiro. Avaliar oportunidade de placar quase em tempo real como requisito competitivo antes da expansão pública, sem travar o piloto manual; sequência das fases 10/11 poderá ser refinada com evidência. Análise técnica pós-jogo fica no fim do roadmap, contratos conceituais apenas; nenhuma API esportiva, GPU, pipeline de vídeo ou fornecedor no MVP.

Web-first: React Native/Expo após validação web (ordem/fatias a aprovar); voto final popular continua app-only, sem habilitar votação real na web. Hosting/preview remoto e cobrança/adtech ficam para decisões posteriores. Free/Premium e parcerias têm fundação comercial implementada na fase 3B, sem lançamento de pagamentos/anúncios reais.

## Gates transversais (ADRs 0011/0012)
Cada fatia: registro/contratos, dependências, autorização e capability global/tenant quando pertinente, funcionamento habilitado/desabilitado, UI fallback, teste cross-tenant e migração compatível. Versão/build ID no scaffold, release manifesto e rollback/restore exercitados antes do piloto, política mobile antes das lojas; sem pipeline ou hosting avançados antecipados. Futuro não priorizado: consulados, afiliados, times amadores (peladas/partidas/elenco) e outras modalidades, mediante revisão de identidade, verificação e UX. Ver [cadastro](../product/onboarding-and-club-registry.md), [modularidade](../architecture/modular-platform.md) e [releases](../engineering/versioning-and-rollback.md).

## Infraestrutura e API-first (ADRs 0013–0015)
MVP Compose self-hosted sem componentes gerenciados, storage local com adapter e variáveis validadas; segurança, health/logs/OTel preparado desde scaffold, sem stack de observabilidade. Ativação posterior conforme métricas, custos e ADR; backup/restore e hardening antes de piloto. API própria com contratos versionados e futura API comercial separada, desligada/não implementada até fase de licenças, dados e monetização. Ver [infraestrutura](../architecture/infrastructure.md), [observabilidade](../architecture/observability.md), [API comercial](../architecture/public-api.md), [testes](../engineering/testing-strategy.md) e [estados transversais](../design/transversal-states.md).


ADR 0016: estádio independente, referência canônica opcional na Agenda fase 5; perfil/gestão Venues e FanJourney após MVP, sem integração externa ou nova aba. [Spec](../product/venues-and-fan-journey.md).

## Checkpoint de execução (ADR 0017)
Fase 2 já tem scaffold em PR #4 draft; reaproveitar, não criar outro. Ver [estado](../../PROJECT_STATUS.md), [handoff](../engineering/codex-handoff.md) e [tarefas](../tasks/README.md). P02-001 e P02-002 precedem gate 2; P03-000 registra decisões necessárias, fase 3 bloqueada até aceite de PH. ChatGPT apenas documentação; Codex VS Code código/testes. Não há merge autorizado.

## Complemento fase 3 aprovado por PH — 24/12/2026
P03-004 explicita confirmação de e-mail/SMTP local, recuperação, MFA opcional torcedor e obrigatório staff/operação/admin, gerenciamento e revogação de sessões. P03-009 incorpora fatia de ciclo de vida da conta, direitos, desativação/exclusão, anonimização e preservação de analytics anônimos; P03-010 exige evidências integradas antes da fase 3B. Preservar IDs existentes e ordem das demais tarefas. Sem dados reais antes de revisão jurídica de retenção, bases legais e menores; sem warehouse ou serviços pagos antecipados. Ver [privacidade](../security/privacy-and-retention.md).

## Billing Foundation — aprovado por PH em 24/12/2026

Preservar IDs das fases existentes; inserir fase 3B após gate 3 e antes da Home. Não interromper tarefas P03 em andamento. Planejar fatias e aprovar contratos antes da execução.

- Catálogo versionado de planos e benefícios, sem preços hardcoded; plano gratuito padrão; assinaturas de clubes e torcedores independentes. Patrocínios/publicidade como frente comercial separada, sem adtech antecipada.
- Entitlements no backend separados de RBAC/Keycloak e feature flags; autorização exige identidade, tenant, papel e direito comercial aplicáveis. Default deny para recursos premium; UI apenas reflete decisão do backend.
- Monólito modular: billing, assinaturas, catálogo, medição de uso e auditoria; interface de provedor com implementação simulada, sem transações reais. Histórico de estados e operações idempotentes; valores monetários em unidades mínimas e moeda explícita.
- Isolamento de tenant, minimização de dados, retenção legal e anonimização de analytics conforme política de privacidade; não armazenar dados de cartão. OTel sem PII, segredos ou dados financeiros sensíveis.
- Gate 3B: testes de plano gratuito, upgrade/downgrade/cancelamento simulados, isolamento, negação de acesso premium, revogação, duplicidade, auditoria, migração, rollback, CI e Compose local; aceite PH. Toda fatia posterior declara entitlements e fallback quando aplicável.
- Fase 8: evolução administrativa e comercial; integração real antes de lançamento comercial, mediante gate específico: escolha do gateway, PIX/cartão via provedor, webhooks autenticados e idempotentes, conciliação, estornos, cancelamento, inadimplência, revisão jurídica/fiscal e regras das lojas mobile. Cupons e cobrança por consumo ficam para evolução. Preços, benefícios específicos e fornecedor permanecem pendentes de aprovação.

## Ampliação da fase 3B — aprovada por PH em 24/12/2026
Sequência planejada, bloqueada até gate 3 e aceite explícito de cada fatia:
 
| ID | Entrega | Aceite |
|---|---|---|
| P03B-001 | Governança e RBAC financeiro | leitura/criação/edição/aprovação/publicação separadas, MFA, auditoria, negação e isolamento |
| P03B-002 | Catálogo de features e planos | identificadores estáveis, gratuito padrão, entitlements e fallback |
| P03B-003 | Motor de políticas comerciais | preços/comissões/vigência/exceções configuráveis, versionamento e precedência testados |
| P03B-004 | Central de Monetização global | UI conforme Design System, rascunho/aprovação/publicação, histórico e autorização backend |
| P03B-005 | Comissões e incentivos | split e piso simulados, metas e faixas configuráveis, antifraude, testes de limites e receita |
| P03B-006 | Billing e adapter simulado | assinaturas, operações idempotentes, conciliação simulada e snapshots |
| P03B-007 | Segurança, qualidade e Gate 3B | CI/Compose, migração/rollback, auditoria, isolamento, OTel e aceite PH |
 
Fase 8 entrega painel básico ST do clube antes de operação comercial, consumindo contratos da 3B; split real e regras fiscais/contratuais antes de cobrar. Agitar (nome de trabalho, nunca Turbinar) terá fatia própria de promoção transparente; créditos completos, dupla aprovação por pessoas distintas, analytics avançado e ERP são evolução. Nenhum percentual, piso, preço, fórmula de incentivo ou provedor aprovado ainda. Ver [produto](../product/monetization.md) e [arquitetura](../architecture/entitlements-and-sponsorship.md).

## Expansão esportiva e inclusão — aprovada por PH em 24/12/2026
Preservar IDs, gates e tarefas em andamento. Football First, Multi-Sport Ready: futebol é o foco do piloto, não uma restrição permanente. Na fase 3, revisar identidade/tenancy para evitar um tenant por modalidade ou equipe e preservar vínculos de usuário contextualizados. Antes das fases 4–7, revisar contratos de conteúdo, agenda, elenco e campanhas para múltiplas equipes e categorias esportivas independentes (gênero, idade, nível, modalidade); sem padrão masculino implícito. Gate das fatias relevantes: fixtures fictícias de equipes masculina e feminina no mesmo clube, isolamento entre clubes, escopo de equipe, paridade de UI e filtros; categorias mista/aberta conforme regras da modalidade. Não antecipar implementação multiesportiva completa.

| Horizonte pós-MVP (ordem indicativa) | Entrega | Gate |
|---|---|---|
| Consulados | Solicitação, aprovação e revogação de vínculo por representante autorizado do clube | RBAC, auditoria, direitos de marca separados, ausência de acesso privado implícito |
| Times amadores | Equipes, elenco, agenda, competições e gestão de participantes | identidade, permissões e privacidade |
| Grupos esportivos | Encontros recorrentes, presença, lista de espera, organização e divisão de despesas | privacidade, moderação e regras comerciais antes de pagamentos |
| Outras modalidades (transversal) | Adaptadores e regras esportivas específicas, sem duplicar app ou tenant | contratos, dados, UX e aceite por modalidade |

Monetização futura reutiliza fase 3B; sem preços ou integrações antecipados. Sequência pós-MVP sujeita a priorização e gates próprios; não autoriza implementação imediata. Ver [visão](../product/vision.md) e [modelo](../data-model/foundation.md).

## Marca e internacionalização — aprovado por PH em 24/12/2026
Preservar fases, IDs, gates e tarefa ativa. Na fase 3, avaliar impacto e propor fatia transversal de i18n antes das novas telas das fases 4–7, sem reabrir gates anteriores automaticamente. PH aprova sequência e escolhas técnicas antes da execução.

| Horizonte | Entrega | Aceite |
|---|---|---|
| Fundação (fatia transversal) | Catálogos compartilhados pt-BR/en-US, fallback, formatação Intl, contratos e validação CI | Paridade de chaves/parâmetros, testes e Compose; sem regressão de auth/tenancy/DS |
| MVP | Preferência global, seletor, tradução de telas, erros, e-mails e notificações; adequação das telas existentes | Ambos locales, persistência, acessibilidade, reflow e temas; aceite PH |
| Pré-lançamento público | Pesquisa INPI e similares, domínios/redes, avaliação jurídica, aprovação de nome e identidade definitiva | Evidências datadas e decisão PH; estratégia de registro aprovada separadamente |
| Pós-MVP | Espanhol, outros idiomas e eventual tradução de conteúdo | Priorização, privacidade, qualidade e custo; operação internacional exige gate comercial/legal próprio |

Nome provisório não bloqueia desenvolvimento interno. Nenhum registro, integração externa ou implementação autorizados por esta atualização. Ver [especificação](../product/brand-and-internationalization.md).

## Fundação operacional — aprovada por PH em 24/12/2026
Ver [especificação operacional](../architecture/production-foundation.md). Complementa e supera somente as restrições anteriores de não selecionar hosting/cache/filas/stack operacional. Preservar fases, IDs, gates e tarefa ativa; nenhuma implementação automática.

| Horizonte | Entrega | Gate |
|---|---|---|
| Antes de 3B | Planejar fatia Valkey, pg-boss, outbox e worker; contratos e CI local | Compatibilidade, isolamento, idempotência, retry/DLQ, falha segura, aceite PH |
| 3B | Usar jobs duráveis em billing simulado | Dedup, replay, conciliação e auditoria; sem cobrança real |
| 4 | Comentários REST, autorização contextual, moderação e cache seletivo | Testes negativos, revogação, paginação e rate limit; sem chat |
| Antes de 9 | Terraform/Ansible, VPS KVM 8, Traefik, Cloudflare/R2, CI/CD GHCR/staging/produção, OTel/Loki/Tempo, k6 e backup off-host | Preço/provider validados, orçamento, hardening, rollback, restore RPO/RTO e carga demonstrados; aceite PH |
| Antes de cobrança real | Webhooks duráveis e reconciliação | Gate comercial existente e testes de recuperação financeira |
| Pós-MVP | Separação de serviços por saturação/HA; Kubernetes, Helm, ArgoCD e Crossplane quando justificados | ADR com métricas, custo, migração e ownership exclusivo IaC |

Metas de carga e orçamento são hipóteses de validação, não capacidade medida nem contratação. Consulados/amadores/grupos continuam pós-MVP; comentários de seus administradores somente quando autorização contextual estiver implementada.
