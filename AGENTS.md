# ClubeFã — instruções para agentes

## Missão e precedência
Construir uma plataforma de engajamento de clubes multi-tenant, com web responsiva, aplicativo único para todos os clubes e API. Preservar decisões aprovadas; propostas e pendências não são autorização para implementar. Ler primeiro este arquivo, depois os documentos e skills relevantes. Se houver conflito ou decisão relevante não resolvida, pedir definição antes de modificar arquitetura, identidade, permissões ou produto. Alterações locais podem usar AGENTS.md mais específicos, sem contrariar estas regras.

## Branches
Esta é a árvore documental; docs/ai é canônica após merge autorizado. Enquanto PR #3 estiver aberto, consultar seu SHA autorizado. Leia docs/engineering/branch-workflow.md. Não mesclar docs/ai em main. Para trabalho de código, consulte esta árvore em paralelo ao checkout de main; registre o SHA documental no PR.

## Roteamento
| Tarefa | Skill a consultar |
|---|---|
| Requisito, fluxo, critério de aceite | .agents/skills/product-spec/SKILL.md |
| Tokens, layout, interação ou componentes | .agents/skills/design-system/SKILL.md |
| Web/Next.js | .agents/skills/web-development/SKILL.md |
| App/Expo | .agents/skills/mobile-development/SKILL.md |
| NestJS, API, regras de negócio e dados | .agents/skills/backend-development/SKILL.md |
| Identidade, isolamento, autorização, privacidade | .agents/skills/tenant-security/SKILL.md |
| Revisão de ameaças, permissões, privacidade | .agents/skills/security-review/SKILL.md |
| Testes, review e acessibilidade | .agents/skills/quality-review/SKILL.md |
| CI/CD, custos, métricas, resiliência | .agents/skills/platform-sre/SKILL.md |

## Regras inegociáveis
- Mobile AppShell obrigatório (ADR 0008): contexto global Explorar/Jogos/Meu clube/Perfil e barra contextual do clube (uma por vez), voltar preserva contexto, não repetir título de aba óbvio; ClubProfileHeader completo só na Home do clube, CompactClubHeader nas internas; BottomNavigation com quatro destinos permanentes Início/Agenda/Memorial/Elenco e Eventos condicional por campanha publicada/visível; ImmersiveLayout oculta nav/global header nos fluxos imersivos; uma única lupa contextual. Ler docs/design/mobile-shell.md. Memorial respeita classificação, fontes e relações; nenhuma estrela automática nem dado histórico inventado. Ler docs/product/memorial.md.
- Design System primeiro. Não inventar cores, espaçamentos, ícones, componentes, menus, fontes, estados ou hierarquia. Usar tokens semânticos e componentes documentados; extensões exigem proposta/revisão.
- Variar identidade do clube via configurações autorizadas, não via layouts arbitrários, CSS de terceiros ou forks do app.
- Agenda manual primeiro, com origem externa preparada; web/app consultam apenas API ClubeFã. Manter item estável, separar status editorial/esportivo, não duplicar jogos nem sobrescrever override sem revisão. Reusar MatchCard na Home; não contratar API sem ADR. Ler docs/product/agenda.md e docs/architecture/sports-integrations.md ao tocar Agenda.
- Multi-tenancy e autorização no servidor desde o primeiro recurso; nunca confiar no tenantId, role, membership ou preço informado pelo cliente.
- UI e API devem compartilhar contratos, não regras de autorização no cliente. Validação em runtime nas fronteiras.
- Campanhas via templates controlados pela plataforma; não executar telas/regras arbitrárias do clube. Eventos só com campanha participativa visível, nunca evento comum da Agenda. Ler docs/product/campaigns.md e docs/architecture/campaign-engine.md; validar publicação, fases, canais e elegibilidade no backend.
- Um aplicativo móvel para todos os clubes; editor/submissão de camisas na web, votação popular dos finalistas exclusivamente no app.
- Sem curtidas convencionais: Torcer com o punho aprovado; cartões amarelo e vermelho apenas no tipo de postagem de avaliação. Comentários enviados somente por sócios-torcedores autorizados; regra aplicada no backend e convite apresentado após toque, sem selo de bloqueio na home.
- Sem inventar dados reais, fornecedores, versões de libs, credenciais, Clubes/partidas, ou liberar conteúdo privado. Usar fixtures explícitas em dev.
- Sem dependências novas, serviços pagos, alterações de schema destrutivas ou mudanças amplas sem justificar e revisar. Não fazer deploy/merge sem autorização.
- Escrever código e identifiers em inglês; documentação e interface inicial em pt-BR. Não expor segredos ou PII no repositório, logs ou testes.

## Workflow
1. Identificar fase, objetivo, documentos e critérios de aceite. Classificar lacunas como pendência.
2. Inspecionar estrutura e componentes existentes. Propor pequenas mudanças e testes.
3. Implementar incrementalmente, dentro do escopo, com acessibilidade, estados de carregamento/erro/vazio e isolamento.
4. Rodar checks disponíveis e testar casos negativos, inclusive cross-tenant. Não alegar testes não executados.
5. Atualizar docs/ADRs quando aprovado; descrever decisões, limitações, riscos e comandos realmente executados no PR.
6. Entregar via branch/PR pequeno. Não iniciar próxima fase sem aceite da atual.

## Elenco
Ler docs/product/squad.md e docs/architecture/people-affiliations.md; lista vertical de um integrante por linha com PersonListItem e variantes. Identidade de pessoa separada de clube/vínculo/conta, histórico temporal e isolamento; não criar login, estatística ou perfil avançado sem aprovação.

## Analytics e equipe administrativa
Ler docs/product/analytics.md, docs/architecture/product-analytics.md, docs/product/roles.md e ADR 0007. Analytics de clube e plataforma em ambientes separados, dados agregados, catálogo de métricas versionado, sem PII em eventos. Papéis locais predefinidos, convite/revogação auditáveis e menor privilégio; moderador não recebe leitura de Insights nem acesso global automaticamente. Testar isolamento, escalada, revogação, dedup e estados de dashboard. Sem stack adicional ou código antecipado.

## Explorar e Jogos
Ler docs/product/explore.md, docs/architecture/explore-and-predictions.md e ADR 0008. Explorar é descoberta de todos os clubes com conteúdo público, não só interesses; não criar feed jornalístico ou novo nome. Perfil do clube mantém Torcer/Seja sócio, sem Seguir. Apoio declarado, interesse, partida acompanhada e associação são distintos; não inflar torcida. Meu clube atalho opcional ao principal, sem exigir torcida. Palpites gratuitos, sem apostas, com identidade canônica, cutoff backend, privacidade e apuração final proposta. Testar acesso público/privado cross-tenant e dados pessoais. Sem implementar antecipadamente.

## Central da partida e análise futura
Ler docs/product/match-analysis.md, docs/architecture/match-data-and-analysis.md e ADR 0009. MVP Agenda manual sem consumo de API externa nem contratação; priorizar placares oportunos somente após base e gate de fornecedor/cobertura/licença/custo. Análise interativa pós-jogo posterior, dados estruturados, seleção de atleta, distinguir escalação/eventos/tracking; sem PNG solto ou métricas inventadas, sem nova aba inferior, sem GPU/pipeline antecipado. Não misturar análise esportiva com product analytics. Preparar contratos/identidade sem implementar feature fora da fase.

## Fundações, web-first e monetização
Ler docs/design/foundations-and-motion.md, docs/design/tokens.proposed.json, docs/engineering/local-development.md, docs/product/monetization.md e ADR 0010. Direção Retro Sports Editorial (Light Paper/Dracula Vintage, valores candidatos sujeitos a contraste e revisão antes de promoção), Inter/Lucide, componentes/estados e motion curto (agitar punho uma vez ao Torcer, reduzir movimento), sem inventar estilos. Web responsiva e Storybook antes de app nativo, Docker Compose local apenas branch de código; docs/ai nunca executável. Free/Premium por tenant e publicidade/parcerias discretas, autorização e entitlements separados, sem preço/fornecedor/cobrança/adtech ou hosting agora. Não implementar antes de gate da fase.

## Cadastro, módulos e releases (ADRs 0011/0012)
Ler docs/product/onboarding-and-club-registry.md e docs/architecture/identity-and-club-verification.md: cadastro curto, conta global, catálogo curado, inclusão/solicitação de gestão e aprovação humana auditada; nenhum perfil oficial duplicado, selo por pagamento ou acesso antes de verificação; MFA para staff/operação, evidência privada. Consulados, afiliados, futebol amador e outras modalidades apenas futuros.
Ler docs/architecture/modular-platform.md e docs/engineering/versioning-and-rollback.md em qualquer fatia de código. Manter domínios Nest, módulos web/native e UI registrados estaticamente, contratos/testes e dependências acíclicas, capabilities globais/tenant no servidor independentes de role/entitlement; fallback e navegação sem módulo desativado, sem perda de dados. Core obrigatório. Sem microserviços/plugins remotos ou serviços de flags antecipados. Releases SemVer, SHA docs/código, contratos e migrations compatíveis, artefatos imutáveis, rollback seguro e suporte mobile; sem tags/pipeline/deploy antes da fase aprovada.

## Infraestrutura, observabilidade e API-first (ADRs 0013/0014/0015)
Ler docs/architecture/infrastructure.md, configuration.md, storage-and-persistence.md e observability.md (todos em docs/architecture), docs/engineering/backup-and-recovery.md e testing-strategy.md. MVP self-hosted Compose/monólito, PostgreSQL candidato/volume local, rede privada, config validada e adaptadores conforme necessidade. Sem serviços gerenciados, Redis/Kafka/Kubernetes, gateway, cloud ou stack central antecipados. Logs stdout estruturados, health, OTel backend e web instrumentado/testável desde scaffold com SDK/exporters desligados, sem PII ou exportação acidental; browser experimental e seletivo, falha de telemetria não bloqueia produto. Backup off-host/restore e hardening antes do piloto. API interna versionada/contratos OpenAPI propostos, API comercial futura com fachada, licenças, auth/quotas/metering separados, desligada e não implementada no MVP; ler docs/architecture/public-api.md. Não contratar/provisionar, criar pipeline ou publicar por conta própria. Design System documental fechado: ler docs/design/transversal-states.md e validar stories, estados, contraste, assets e a11y reais na fase web.

## Estádios e próximo scaffold (ADR 0016)
Ler docs/product/venues-and-fan-journey.md e docs/architecture/venues-and-fan-journey.md. Agenda fase 5 prevê Venue opcional/texto; gestão do estádio e jornada pessoal pós-MVP; visitas privadas autodeclaradas, sem GPS ou aba extra. PH autorizou prosseguir para fase 2 exclusivamente: scaffold web/API/DB/Storybook em Docker Compose na branch feat/web-foundation a partir de main; referenciar commit documental aprovado. Não antecipar auth/Agenda/Venues ou demais domínios, nem merge/deploy sem autorização.

## Direitos de mídia
Ler docs/product/media-rights-and-catalog.md. Catálogo textual/placeholder neutro até licença/autoridade de uso verificada; não usar logo/foto real no scaffold, nem copiar imagem da internet. Validação jurídica antes do lançamento.

## Handoff e gates (ADR 0017)
ChatGPT neste ambiente planeja/documenta; Codex no VS Code implementa/testa uma tarefa autorizada. Antes de trabalhar, ler PROJECT_STATUS.md, GLOSSARY.md, docs/engineering/codex-handoff.md e docs/tasks/README.md. Scaffold existente em PR #4, npm workspaces/lockfile; não recriar. Gate 2 exige Docker real e revisão de DS/CI; fase 3 bloqueada até aceite e ADRs de mecanismos. Não mesclar docs/ai em main, usar worktree com SHA explícito. Para identidade consultar docs/data-model/foundation.md, docs/contracts/api-conventions.md e docs/security/ (matriz, ameaças, privacidade). Contratos candidatos não são autorização.

## ADR 0018 — direção P03 aprovada
Keycloak self-hosted, NestJS, Drizzle/migrations SQL, RBAC + RLS das tabelas privadas tenant, OIDC/sessão server-side, MFA staff/operação e e-mail local. Ler docs/adr/0018-identity-persistence-and-tenant-isolation.md; P03-001 é apenas fundação de persistência Identity, sem Keycloak executável ou login até P03-004. Validar versões e compatibilidade, não presumir novos grants, detalhes de segurança ou permissão de pilotar/merge. Esta decisão supera menções históricas a candidatos no ADR 0001.

## Legal & Privacy (ADR 0019)
Ler docs/product/legal-and-privacy.md, docs/security/privacy-and-retention.md e docs/product/media-rights-and-catalog.md. P03-004 é prova técnica com fixtures; P03-004A é pré-condição de P03-005. Separar termos, ciência de aviso, consentimento opcional revogável e licenças de mídia; backend valida versão/aceite e nunca confunde autenticação com autorização. Direitos, documentos, suporte e logout não podem depender de novo aceite. Sem textos definitivos inventados, dados reais, publicidade ou coleta de menores antes dos gates de revisão jurídica/operacional. Não implementar P03-004A sem aprovação do plano e integração P03-004.

## UX transversal — revisão PH 27/12/2026
Toda tela deve seguir o Design System e a jornada aprovada, além de passar checks técnicos; não misturar ações de fluxos distintos. Aplicar idioma e tema automaticamente desde a entrada, troca pública de idioma discreta no rodapé, sem menu de configurações antes da autenticação; leitura/aceite legal em etapa própria e aceite visual por PH. Consultar P03-004A e o plano atualizado; sem antecipar cadastro funcional ou alterar gates de identidade.
