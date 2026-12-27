# Visibilidade arquitetural e catálogo de fluxos — planejamento aprovado (27/12/2026)

## Motivação
O ClubeFã é desenvolvido predominantemente com auxílio de agentes de IA; o responsável técnico precisa reconhecer os limites, dependências, endpoints e fluxos sem reconstruir manualmente toda a topologia do código. Visibilidade arquitetural é ferramenta de revisão e governança, não razão para migrar o monólito modular para microsserviços.

## Objetivos e tipos de visão
1. **Mapa estático de alto nível**: visão C4 (contexto, containers e componentes) versionada no repositório de documentação; mostrar clientes, Next.js, NestJS, Keycloak quando aplicável, banco, limites de domínio, integrações e dependências *aprovadas*. Diagramas devem identificar hipóteses e elementos ainda não implementados.
2. **Grafo explorável da API NestJS**: mapear módulos, controllers, providers, dependências e, quando a versão/edição suportar, rotas e caminho de execução. Avaliar NestJS Devtools em ambiente local, licenças, compatibilidade, custo e limites; não tratá-lo como fonte única de arquitetura.
3. **Inventário de endpoints**: gerar e publicar localmente OpenAPI com operações, DTOs, erros, versionamento, autenticação e esquemas de resposta; avaliar Scalar como interface de consulta/teste. Contrato gerado deve ser validado com a API real, sem assumir que documentar um decorator garante funcionamento/autorização.
4. **Dependências de código**: avaliar dependency-cruiser (ou equivalente leve) para diagramas de imports e regras de fronteira entre módulos, ciclos e imports proibidos, considerando npm workspaces/aliases. Implementar gates graduais na CI somente após baseline, avaliação de ruído e autorização de fatia.
5. **Fluxo real em runtime**: aproveitar OpenTelemetry existente; ativar traces locais sob opt-in e instrumentar spans relevantes nos limites HTTP, banco, módulos e operações críticas. Futuramente avaliar Grafana Tempo e Service Graph se houver necessidade operacional e orçamento. Em monólito, Service Graph costuma mostrar serviços/processos (por exemplo web → API → banco), **não** um mapa automático de todas as classes e módulos; spans manuais são necessários para detalhamento interno.

## Adoção incremental proposta
| Etapa | Foco | Entregável verificável | Restrição |
|---|---|---|---|
| AV-001 — baseline documental | Inventariar estrutura implementada, desenhar C4 nível 1/2 e os módulos relevantes do nível 3, registrar legenda implementado/planejado | Diagrama versionado e legível, validado contra código e docs | Não inventar endpoints, módulos, serviços ou integrações |
| AV-002 — catálogo HTTP | Avaliar export OpenAPI do NestJS e interface Scalar, comparar com rotas realmente registradas | Especificação gerada/reprodutível, exemplo de execução local e diferenças identificadas | Interface apenas local/restrita; sanitização de exemplos e schemas |
| AV-003 — módulos e dependências | Avaliar NestJS Devtools e dependency-cruiser ou equivalente, custos/licença e compatibilidade | Grafo navegável ou artefato estático + relatório dos ciclos/violações | Sem novo serviço obrigatório em produção |
| AV-004 — fluxo observado | Exercitar OTel em ambiente local controlado; correlacionar rota → spans → log sanitizado; avaliar Tempo somente se fizer sentido | Exemplo de trace de sucesso e falha com camadas instrumentadas e limites explicitados | Exporters desligados por padrão; zero PII, SQL binds, tokens e payloads |
| AV-005 — governança contínua | Propor regras PR/CI para contratos, fronteiras e diagramas relevantes | Checklist e verificações determinísticas, demonstradas sem falsos positivos bloqueantes | Adotar progressivamente após aprovação; sem bloquear PR legado sem baseline |

A ordenação é transversal, em fatias pequenas, sem interromper P03-004A, gates de identidade/privacidade e demais tarefas atuais. Priorizar baseline, endpoints e dependências antes de operar qualquer stack adicional; integração com Tempo é evolução condicionada, não requisito imediato.

## Regras para agentes de IA
- Em cada PR, listar módulos e contratos afetados, endpoints criados/modificados/removidos, dependências novas, impacto em tenant/autorização e necessidade de atualizar C4/ADR.
- Não inferir componentes em produção a partir de desenho futuro. Distinguir arquitetura pretendida, código existente e comportamento observado.
- Manter OpenAPI alinhada com validação runtime, erros e guards; testar casos de sucesso e negação (incluindo cross-tenant).
- Identificar dependências circulares, acesso indevido entre domínios e alterações fora de fronteiras aprovadas; reportar, sem refatoração ampla automática.
- Quando arquitetura mudar significativamente, atualizar o C4 e decisão correspondente no PR documental; respeitar separação entre `main` e `docs/ai`, com SHA documental rastreável.
- Diagramas e interfaces de diagnóstico nunca devem expor segredos, dados pessoais, tokens, nomes/IDs privados de torcedores ou topologia interna em endpoints públicos.

## Critérios de avaliação de ferramentas
Comparar leveza (memória/CPU/tempo de build), licença/custo, integração NestJS/TypeScript/Next.js, exportação versionável, clareza de módulos e rotas, execução offline/local, manutenção, segurança e custo de atualizar documentação. Preferir geração determinística em CI e interface local opcional. Não introduzir Istio/service mesh, Kubernetes, eBPF, gateway, Redis/Kafka ou serviço de observabilidade só para produzir diagramas.

## Dependências de decisões anteriores
Compatível com monólito modular (docs/architecture/modular-platform.md), API-first/OpenAPI (docs/architecture/public-api.md e docs/contracts/api-conventions.md), OTel off por padrão (docs/architecture/observability.md), quality gates (docs/engineering/quality.md) e branch workflow (docs/engineering/branch-workflow.md). A escolha definitiva de bibliotecas, versões, integração na CI, configuração e contratação requer revisão de compatibilidade, segurança e aprovação antes de alterar código.
