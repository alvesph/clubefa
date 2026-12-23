# Plataforma modular — backend, frontend e experiência
Direção aprovada por PH em 22/12/2026 (ADR 0012). Modularidade é requisito transversal; mecanismos são especificação inicial, não código.

## Decisão e limites
Adotar monólito modular NestJS, web Next/React e futuro app único Expo/React Native. Um repositório/release coordenado inicialmente, domínios com contratos explícitos e equipe responsável; desenvolvimento independente não implica deploy independente. Evitar microserviços, microfrontends remotos, framework genérico de plugins, marketplace de módulos, barramento externo, feature flag SaaS e infraestrutura desnecessária. Extrair serviço apenas com evidência de necessidade e ADR.
- Core obrigatório: identidade/sessão, catálogo/tenancy, autorização/políticas, auditoria e composição do shell. Não desativar segurança, integridade ou funções necessárias à recuperação.
- Módulos de produto: Apoio/Associação, Mural/Início, Agenda/Jogos, Memorial, Elenco, Campanhas, Explorar, Insights, Operação, Comercial/Patrocínio, análise pós-jogo futura. Granularidade por domínio/capacidade, não por botão. “Início” e shell mantêm fallback navegável; quatro destinos contextuais normais conforme ADR 0006/0008 enquanto disponíveis, Eventos somente se campanha publicada/visível. Ausência de recurso desabilitado não cria página vazia; mudanças de layout exigem revisão.
- Código API em módulo Nest por domínio: aplicação, serviços/portas, persistência e contratos públicos; propriedade de tabelas/migrations e invariantes. Sem importação de internals ou escrita nas tabelas de outro módulo. Consultar portas/read models públicos; transação compartilhada quando necessária, evento interno simples se útil, sem adicionar fila apenas por modularidade.
- Web e mobile organizam feature folders/módulos com screens/routes, feature-specific UI, adaptadores de contratos, hooks e testes; UI compartilhada usa design-system/tokens, nunca bifurcação de layout por tenant. Shell compõe rotas, menus, cards/widgets, slots de admin, links contextuais e estados com registro local tipado. Nenhuma tela arbitrária remota; registrar componentes compilados e contratos.
- Dependências explícitas em grafo acíclico. Dependência obrigatória desativada/incompatível desabilita dependente com motivo; dependência opcional usa fallback (ex. Home sem card de jogo se Agenda indisponível, Explorar filtra fonte desligada). Verificar dependências e compatibilidade antes de ativar; evitar import circular/global state indiscriminado.

## Registro e ativação
Um registro estático tipado por módulo, no código versionado: moduleKey estável, contractVersion, dependências obrigatórias/opcionais, capabilityKeys, contribuições de UI declaradas, versões mínimas cliente/contrato quando necessárias, jobs, ownership e migrations. Não criar DSL ou plugin loader. Estado operacional simples no backend: configuração global default-safe, opt-in/availability por tenant, kill switch global auditável, configuração por ambiente; configuração persistida/versionada conforme necessidade, sem fornecedor externo. Tenant owner só altera módulos autorizados e elegíveis; plataforma controla lançamento global e restrições. Ativação não instala código, não altera assinatura/plano nem concede papéis.
 
| Dimensão | Pergunta |
|---|---|
| Instalado/compatível | O build tem código e contratos necessários? |
| Habilitado global/tenant | O recurso está liberado nesta plataforma e clube? |
| Entitlement | O plano permite aquela capacidade comercial? |
| Autorização | Este ator pode executar esta operação neste escopo? |
| Visibilidade/contexto | Há conteúdo elegível e cliente capaz de apresentar? |

Servidor intersecta condições e valida cada leitura privada/escrita/ação pública protegida. Resposta de capabilities mínima e escopada a tenant/ator, conhecida por clientes compilados; desconhecida = ignorar, indisponível = negar ações e ocultar contribuição correspondente. Cache com invalidação/revalidação após mudanças; falha de resolução não concede acesso. Deep link ou sessão antiga: estado indisponível com rota segura, sem revelar dados privados. Feature flag não é RBAC, plano ou status editorial. Campanha publicada/visível continua condição de Eventos. Insights básico/avançado obedece entitlement e papel.

## Leveza e ciclo de vida
- Carregar conteúdo e bundles web por rota/demanda, sem fetch/jobs de módulo desligado; código native compilado no build (não baixar código executável arbitrário), inicializar dados quando necessário, preservar navegação e reduzir re-render. Não prometer que flag elimina bundle instalado. Medir bundle/startup/latência antes de introduzir abstrações.
- Desativação nega acesso e participação, remove menu/widgets, encerra agendamentos/novas execuções de domínio; operações críticas em curso têm política idempotente de término/reconciliação. Auditoria, retenção, backup e integridade continuam. Dados e migrations não são removidos por toggle, publicações históricas seguem política explícita e segregação do contexto. Reativação verifica compatibilidade e restaura capacidade sem duplicar jobs/dados. Mudança registra ator, motivo, escopo, versão e estado antes/depois.
- Compatibilidade entre builds e contratos conforme [versionamento](../engineering/versioning-and-rollback.md). Rollback de flag é mitigação operacional, não rollback de schema.

## Contrato de entrega de uma feature
Cada módulo novo tem spec/ADR quando necessário, dono/limites, dependências, interfaces, migrations (se necessárias), permissões/capabilities, regras de habilitação, contribuições UX light/Dracula responsivas, fallback e deep-link, testes unitários/contrato/integração e cross-tenant, observabilidade sem PII, plano de rollback/desativação. Incluir casos ativado/desativado, dependência ausente, usuário sem direito, cliente antigo, cache/revogação e navegação direta; testar outros módulos não afetados. Usar PR pequeno a partir de main com SHA docs/ai; regras locais por módulo podem complementar AGENTS.md. Não desenvolver módulo não priorizado só para preencher registro.

## Venues e FanJourney (futuro)
Agenda mantém local canônico opcional/texto mesmo com perfil Venues desativado; módulo FanJourney posterior consome contratos publicados, não dados internos de outros módulos; privada por padrão, UI contextual opcional, sem novo destino inferior. Ver [arquitetura](venues-and-fan-journey.md).
