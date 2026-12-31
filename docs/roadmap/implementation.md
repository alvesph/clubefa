# Roadmap por fases

A ordem é aprovada como direção, com gates. PH autorizou iniciar fase 2 em 22/12/2026; rastrear execução no PR de código. Abrir uma tarefa/PR por fatia vertical, não gerar aplicativo completo de uma vez. Gate de aceite entre fases.

| Fase | Entrega | Gate de aceite |
|---|---|---|
| 0 — Produto e docs | AGENTS, skills, ADR, aprovação de escopo e referência Home | PH revisa documentos; pendências explícitas |
| 1 — Design System | Baseline visual, estados, motion, fontes/ícones e responsividade aprovados; catálogo Storybook a implementar na fundação web | licença de assets e validação real de contraste/teclado/movimento/reflow; sem valores avulsos |
| 2 — Scaffold web-first | Monorepo e web/API/packages mínimos, DB candidato, Docker Compose local e Storybook, gerenciador/libs/versões explicitamente aprovados, CI mínimo a definir, limites de módulos e build ID | build/run/health/testes reais, config validada, instrumentação OTel testada local com exportação off por padrão; setup/stories Light/Dracula e estados, sem integrações externas |
| 3 — Tenancy/auth | Cadastro curto, documentos legais versionados e controles de privacidade (P03-004A antes de P03-005), catálogo canônico, inclusão e solicitação de gestão verificada, MFA staff/operação, clube/usuário/papéis, convites/revogação, autorização, configuração de marca | teste cross-tenant, fixture dois clubes, sessão, duplicidade/claim, acesso pendente, MFA/recuperação, convites, escalada e revogação; gate legal no servidor, recusa/retirada, histórico próprio e teste de versões |
| 3B — Billing Foundation | Central de Monetização, RBAC financeiro, catálogo de features/planos, políticas comerciais, assinaturas, entitlements, comissões/incentivos, auditoria e adapter simulado | Gate 3 concluído; testes de isolamento, autorização comercial, idempotência, transições de assinatura e OTel sem dados sensíveis; aceite PH antes da fase 4 |
| 4 — Home/Mural | Instrumentação inicial de eventos versionados; Shell global/contextual e Explorar inicial de conteúdo público; Header, próximo jogo via mock/contrato, conteúdo oficial, avaliações, permissões de comentários, contadores | UI aprovada, reações idempotentes, membro certo, estados completos |
| 5 — Agenda | Conceito aprovado; listagem/calendário, cadastro e gestão manual, partidas/resultados, local canônico de estádio opcional com fallback textual, base para fontes externas | contrato, CRUD e autorização; integração Home e Jogos global; identidade canônica, acompanhamentos e palpites gratuitos após regras validadas; sem API externa no MVP; identidade/proveniência e freshness preparados |
| 6 — Memorial/Elenco/Torcida | Memorial/Memórias e Elenco com conceito aprovado; vínculos esportivos estáveis; Torcida pendente; destaque de sócios consentido | histórico com fonte, conteúdo autorizado, visibilidade, viewer acessível, lista vertical e isolamento de vínculos |
| 7 — Eventos/Uniformes | Motor de campanhas por template único, aba condicional, editor 2D/submissão web, seleção clube, voto final mobile e resultado | 4/5 destinos por tenant, regras/antifraude aprovadas, arquivos moderados, fases/links consistentes |
| 8 — Admin/analytics/billing evolutivo | Equipe/acessos, moderação, Insights Free/Premium por clube e Operação global, agregação simples, módulo ST com painel básico, parcerias/patrocínios, Agitar em fatia própria e cobrança conforme gates | permissões e métricas auditadas, retenção/coortes, cross-tenant, custos e integração revisados |
| 9 — Piloto | Dados validados, telemetria, runbook, backup/restore, QA e aceite do clube | readiness/rollback, restore off-host testado, TLS/hardening/RPO/RTO, textos jurídicos, direitos, inventário, idade e licenças revisados |
| 10 — Evolução prioritária de placares | Após base, validar fornecedor e cobertura real para placares/eventos oportunos, ingestão compartilhada e alertas opt-in | ADR de licença/custo/cobertura/SLO, reconciliação e resiliência; sem compromisso de integração agora |
| 11 — Análise pós-jogo | Posterior: escalações/estatísticas, camada tática interativa, seleção de atleta e métricas disponíveis; tracking e premium somente se viáveis | dados e direitos validados, qualidade, desempenho e acessibilidade; sem PNG ou tracking ao vivo, sem contratar antecipadamente |
| 12 — Venues e FanJourney (pós-MVP) | Perfil e gestão verificada de estádios, associações, visitas/presença/assistiu e trajetória pessoal privada; map/conquistas posteriores | dados/licenças, claim, privacidade, dedup, fallback e UX revisados; sem nova aba |

Admin/autorização mínima e onboarding precisam existir antes de publicar itens reais; fase 8 é evolução, não adiamento de controle. O cronograma pode evoluir: conceito da Agenda já aprovado e documentado, sem construir os fluxos pendentes antes de revisão.

## Sequência de gates — histórico 26/12/2026 (ver checkpoint atualizado abaixo)

**P03-004 encerrada exclusivamente como fundação isolada.** [PR #15 integrado](https://github.com/alvesph/clubefa/pull/15#issuecomment-8110059891) em main `5d4d9780cb0b1794bee83150f7cfe465b63a9299`; PR #16 em docs/ai `1c738fd6d582f29b0f411ecddc49500309b5374a`; gate técnico reportado aprovado e A11 aceito. Fases 0–2 e P03-001/002/003 integradas. P03-004A é a próxima fatia, com plano técnico aprovado por PH, implementação após merge documental; gate 3 aberto. Sem deploy/dados reais.

| Ordem | Entrega / decisão | Condição de saída |
|---|---|---|
| Imediata | P03-004A: integrar PR #13 em docs/ai e executar plano técnico aprovado | Schema, grants, endpoints, versões, UX e critérios aceitos por PH; dicionário local pt-BR/en-US mínimo e DS executável sem promover tokens. Sem dados reais |
| Histórico concluído | P03-004: fundação isolada integrada | PR #16 em docs/ai, PR #15 em main, A11 e gate técnico reportado aprovado; gates de retorno normativos |
| Documental, sem abrir nova implementação | Reconciliar PR #12 (plano técnico histórico) e #14 (infraestrutura), abertos; resolver conflitos com docs/ai por revisão, preservar decisões posteriores; cada PR restante tem aceite/merge independente | SHA documental inequívoco e nenhuma decisão perdida; nunca mesclar docs/ai em main |
| P03-004A | Legal & Privacy antes do cadastro funcional, conforme proposta aprovada de direção no [PR #13](https://github.com/alvesph/clubefa/pull/13) | P03-004 já integrada e aceita; plano aprovado por PH e formalização documental antes de implementação; termos/ciência separados, consentimento opcional, direitos, gate server-side e testes; textos/contas fictícios |
| P03-005 a P03-008 | Cadastro breve, busca/inclusão, verificação de gestão, equipe/convites/marca (em ordem) | Aceite individual, e-mail verificado, autorização server-side, MFA staff, ausência de duplicação e testes cross-tenant |
| P03-009 / P03-010 | Privacidade e revisão integrada; gate de identidade/tenancy | Desativação/exclusão, retenção e anonimização efetiva; conta, sessão, catálogo, poderes e isolamento integrados com evidência e aceite PH |
| Transversal antes de 3B/novas telas | Planejar e submeter à aprovação a fatia pt-BR/en-US (antes de novas telas; mapear dependências ainda em fase 3) e a fatia operacional Valkey/pg-boss/outbox/worker/CI proposta no [PR #14](https://github.com/alvesph/clubefa/pull/14) | Aprovar identificação/ordem exata, bibliotecas, contratos e testes; sem implementar antes do gate pertinente; preservar Postgres como autoridade, não usar cache para conceder acesso nem fila para garantir revogação imediata |
| 3B | P03B-001 a P03B-007 — fundação comercial simulada, sem dinheiro real | Gate 3 e fatias transversais necessárias aceitos; política comercial, RBAC financeiro, entitlements, incentivos, idempotência, auditoria e gate próprio |
| 4–12 | Manter todas as fases e dependências da tabela acima | Sem antecipar funcionalidades; revisar múltiplas equipes/modalidades/gêneros, i18n e entitlements em cada contrato aplicável |

**Gates condicionados aprovados por PH, formalizados em docs/ai pelo PR #16:** A03–A05 antes de privilégios/recuperação/admin; A06 e A09 antes de exposição pública (A09 também antes de dados reais/piloto); A07 antes de operação real; A14 e política de sessões antes de cadastro funcional real; A15 recuperação antes de habilitá-la. Pré-condição P03-004 cumprida; P03-004A tem plano específico aprovado por PH; formalização documental antes de código. Retro Sports Editorial, login visual futuro e loading dos PRs #17/#18 preservados, sem antecipação de código. **Não considerar o login/cadastro encerrado:** P03-004A aprovada para implementação isolada após merge documental e P03-005 não iniciada; registro e recuperação desabilitados no laboratório conforme PR #15. Ver o [checkpoint do projeto](../../PROJECT_STATUS.md), [backlog](../tasks/README.md) e [evidências](../reports/README.md). Toda ordenação nova é proposta de planejamento até aceite explícito de PH.

Instrumentação mínima acompanha as fatias desde a Home; dashboards podem evoluir quando houver dados, sem adiar autorização, convite/revogação, privacidade ou retenção para fase 8.

ADR 0009: prioridade absoluta de construir aspectos básicos primeiro. Avaliar oportunidade de placar quase em tempo real como requisito competitivo antes da expansão pública, sem travar o piloto manual; sequência das fases 10/11 poderá ser refinada com evidência. Análise técnica pós-jogo fica no fim do roadmap, contratos conceituais apenas; nenhuma API esportiva, GPU, pipeline de vídeo ou fornecedor no MVP.

Web-first: React Native/Expo após validação web (ordem/fatias a aprovar); voto final popular continua app-only, sem habilitar votação real na web. Hosting/preview remoto e cobrança/adtech ficam para decisões posteriores. Free/Premium e parcerias têm fundação comercial implementada na fase 3B, sem lançamento de pagamentos/anúncios reais.

## Gates transversais (ADRs 0011/0012)
Cada fatia: registro/contratos, dependências, autorização e capability global/tenant quando pertinente, funcionamento habilitado/desabilitado, UI fallback, teste cross-tenant e migração compatível. Versão/build ID no scaffold, release manifesto e rollback/restore exercitados antes do piloto, política mobile antes das lojas; sem pipeline ou hosting avançados antecipados. Futuro não priorizado: consulados, afiliados, times amadores (peladas/partidas/elenco) e outras modalidades, mediante revisão de identidade, verificação e UX. Ver [cadastro](../product/onboarding-and-club-registry.md), [modularidade](../architecture/modular-platform.md) e [releases](../engineering/versioning-and-rollback.md).

## Infraestrutura e API-first (ADRs 0013–0015)
MVP Compose self-hosted sem componentes gerenciados, storage local com adapter e variáveis validadas; segurança, health/logs/OTel preparado desde scaffold, sem stack de observabilidade. Ativação posterior conforme métricas, custos e ADR; backup/restore e hardening antes de piloto. API própria com contratos versionados e futura API comercial separada, desligada/não implementada até fase de licenças, dados e monetização. Ver [infraestrutura](../architecture/infrastructure.md), [observabilidade](../architecture/observability.md), [API comercial](../architecture/public-api.md), [testes](../engineering/testing-strategy.md) e [estados transversais](../design/transversal-states.md).


ADR 0016: estádio independente, referência canônica opcional na Agenda fase 5; perfil/gestão Venues e FanJourney após MVP, sem integração externa ou nova aba. [Spec](../product/venues-and-fan-journey.md).

## Checkpoint de execução (ADR 0017)
Histórico: PR #4 integrado após gate 2 e autorização PH; P03-001/002/003 integradas. P03-004 integrada pelo PR #15 após autorização de PH; escopo isolado, sem deploy. Ver [estado](../../PROJECT_STATUS.md), [handoff](../engineering/codex-handoff.md) e [tarefas](../tasks/README.md). ChatGPT apenas documentação; Codex VS Code código/testes.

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

## Legal & Privacy (ADR 0019)
[Fundação de documentos legais e privacidade](../tasks/P03-004A.md) após P03-004 e antes de P03-005; revisão específica do plano, sem ampliar autenticação técnica. [Especificação](../product/legal-and-privacy.md). Não liberar dados reais até revisão jurídica e operacional de todas as políticas e salvaguardas pertinentes.

## Retro Sports Editorial — aprovado por PH em 25/12/2026
Refinamento transversal do Design System: Light — Paper e Dark — Dracula Vintage. Durante a correção visual de P03-004A, validar e promover incrementalmente os tokens compartilhados necessários, revisão Storybook e refinamento de login, coordenados com i18n. O escopo de loading/identidade contextual segue futuro, sem implementação antecipada. Preservar IDs, gates e tarefas em andamento; não iniciar código sem autorização. Aceite: contraste, estados, responsividade, temas, identidade de clubes, acessibilidade, regressão de auth e revisão visual por PH. Ver [Design System](../design/design-system.md) e [tokens candidatos](../design/tokens.proposed.json).

## Identidade contextual e loading esportivo (25/12/2026)
Incluir na fatia transversal Retro Sports Editorial, sem alterar gates: ClubIdentityStrip e carregamento esportivo contextual; validar stories, fallback, contraste, reduced motion, desempenho e navegação global/clube. Sem implementação antecipada.

## Checkpoint P03-004A — revisão UX (27/12/2026)
Fundação técnica em PR #19: candidato validado tecnicamente conforme relatórios recebidos; aceite visual não concedido. Corrigir UX e consolidar a direção dos PRs #17/#18 nesta fatia, inclusive idioma inicial; entregar contratos candidatos faltantes como complemento documental. Manter PR #19 draft, regressão limitada ao impacto, aceite PH e revisão independente do delta. Não antecipar P03-005 nem reabrir P03-004 sem regressão demonstrada. Os gates técnicos aplicáveis ao novo SHA continuam obrigatórios; evidência reaproveitada precisa identificar a origem e impacto. [Tarefa](../tasks/P03-004A.md).

## Limite final de UX da P03-004A
PH definiu detecção automática de idioma/tema na jornada de acesso, troca pública discreta de idioma no rodapé e personalização permanente pós-login na fatia de perfil/i18n já prevista. Não criar nova tarefa/fase ou antecipar configurações autenticadas, cadastro funcional ou identidade contextual dos clubes. Prosseguir com ajuste pontual, aceite visual, gate do candidato, revisão do delta e autorização de merge. Preservar todos os gates de segurança.

## Checkpoint atualizado — 28/12/2026
P03-004A encerrada no escopo isolado, [PR #19](https://github.com/alvesph/clubefa/pull/19#issuecomment-8133618912), main `98343b6b6b82ba3f59b6cce9ab7647f16529cb4d`. Próxima ação exclusiva: implementar P03-005 no laboratório sintético, com D01–D07 aprovadas por PH em 28/12/2026 após relatório de prontidão; política de sessão do PR #23, A14, identidade global e cadastro breve, conforme [plano de prontidão, seção 7](../engineering/p03-005-readiness-plan.md). Cadastro real e merge de código não autorizados. Não antecipar P03-006 ou fase 3B; gate 3 aberto. Status anteriores são históricos. Manter todos os gates e IDs. Na fatia transversal de observabilidade/infra, prever mapa leve e atualizado dos serviços, dependências, endpoints e fluxos via inventário/contratos e OTel quando habilitado, sem mesh/Istio nem instalação antecipada; avaliar ferramenta e segurança na fase correspondente. Preservar PR #14 e reconciliar PR #12 sem antecipar código.

## Checkpoint atualizado — 31/12/2026
P03-005: gate técnico reportado aprovado em `ed440ec71f79d77ecd5b7ee0495197687cb9ceac` (PR #25); PH aceitou funcionalidade e acessibilidade, não a estética definitiva. Claude favorável condicionado ao escopo sintético. Próxima ação: formalização documental e autorização de merge do PR #25, não execução da P03-006. A próxima tarefa funcional após integração e liberação é P03-006. [Gates de retorno](../engineering/p03-005-readiness-plan.md) incluem cadastro interrompido/retomada segura, ativação de sessões/cadastro fora do ensaio, A14/D03 e demais gates de P03-004/P03-004A. Gate 3 aberto; sem cadastro real, exposição, deploy ou privilégio.

| Fatia transversal | Estado e janela | Aceite |
|---|---|---|
| [P03-005UX](../tasks/P03-005UX.md) — UX/UI de acesso, cadastro e decisões legais | Planejada após priorização funcional, janela exata a aprovar; obrigatória antes de cadastro real/exposição pública, sem reordenar P03-006 a P03-010 | DS, jornadas separadas, temas/idiomas, contraste, responsividade, teclado/NVDA/zoom, revisão de PH e regressões afetadas. Não adiar acessibilidade nas próximas fatias |

## Checkpoint pós-integração — 31/12/2026
P03-005 [encerrada](https://github.com/alvesph/clubefa/pull/25#issuecomment-8256461659) no escopo sintético, main `16e01f9d9b80e02f3bf67735a645963a513fc5d7`, docs/ai `106a65949b1541486bd996ef018d577ff6d49328`. PH liberou planejamento e execução da P03-006; [plano](../tasks/P03-006.md) propõe busca pública local, inclusão e histórico próprios, validação de aprovação auditada apenas em ensaio isolado, sem privilégio operacional. Aceite do plano e merge documental antes de código. P03-007/008/009/010, P03-005UX, Gates 3/3B e demais decisões permanecem nos limites aprovados; sem exposição, dados reais, cadastro real ou deploy.
