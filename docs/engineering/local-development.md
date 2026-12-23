# Desenvolvimento web-first — ambiente local e catálogo
Status: direção aprovada por PH em 22/12/2026. Especificação de scaffold existente no PR #4, gate 2 pendente, sem Compose executável nesta branch e sem provisionamento/deploy. Stack prevista TypeScript, Next.js/React web, NestJS API, PostgreSQL candidato (validar ADR), Storybook web, React Native/Expo posterior.

## Fluxo de entrega
1. Fechar fundamentos, referências e estados na documentação, consolidar PR de docs/ai.
2. Reaproveitar branch feat/web-foundation existente e ler revisão documental autorizada via worktree em paralelo; registrar SHA documental no PR. Nunca criar código executável, Dockerfile, compose.yaml ou build na branch documental. Não mesclar docs/ai e main. Ver branch-workflow.md.
3. Escolher/validar versões compatíveis, package manager/lockfile, licença de fontes/ícones, persistência/auth e convenções via ADR apropriado. Scaffold mínimo web/API/DB e catálogo, não construir todos os módulos de uma vez. Web público + admin responsivos; validação mobile no navegador não substitui testes nativos futuros. Manter voto popular final app-only; web mock de conceito não disponibiliza voto real.
4. Implementar tokens e componentes web em packages (contratos independentes de runtime nativo); stories por variante, estados, temas, breakpoints, dois clubes fictícios, movimento reduzido, a11y e interação. Depois fatias de produto, usando API e dados fictícios de pelo menos dois tenants. React Native depois, tokens/contratos reutilizados, não DOM.
 
## Compose — topologia de referência (executáveis apenas no PR #4)
| Serviço | Responsabilidade |
|---|---|
| web | Next.js web responsiva, servidor dev |
| api | NestJS monólito modular, validação/health |
| db | PostgreSQL 17 no scaffold existente, volume local persistente |
| storybook | catálogo interativo de componentes web, perfil dev opcional |

Dockerfiles e compose.yaml, .dockerignore, .env.example sem secrets, README de setup, lockfile, migrations/seed idempotente de dados fictícios quando modelo definido, dev/test isolados, health checks e dependências prontas com retry sem pressupor startup order. Bind local por padrão, banco não publicado publicamente, sem credenciais reais, não usar secrets versionados; hot reload e volumes dev quando úteis, preservar lockfile, testes repetíveis, isolamento de dados e cleanup não destrutivo como padrão. Sem Kubernetes/Kafka/cloud, integrações esportivas, billing/adtech ou GPU. Versionar apenas infraestrutura necessária na main/feat. Comandos pretendidos: docker compose up --build (web/API/DB e catálogo conforme perfil), docker compose logs, docker compose down; comando de perfil e portas definidos no scaffold, não dizer que funcionam antes de executar. Validar build/health, restart, lint/tests, acesso web responsivo e fixture dois tenants; selecionar hosting e preview em fase posterior, não provisionar agora.
 
## Gates
Web Foundation pronto quando tokens e stories testados Light/Dracula, acessibilidade/contraste/teclado/motion, breakpoints, setup local reproduzível sem dados reais ou integrações externas, contrato API e dois tenants isolados; PR de código inclui evidências dos comandos realmente executados. Deployment, hosting, domínio, certificado/CI e custos externos dependem de decisão posterior.

## Gate modular e versão
No scaffold, estabelecer limites de features web/API, registry simples e contrato de versão/build ID, sem implementar os módulos de produto antecipadamente. Testar capability habilitada/desabilitada e fallback quando houver primeiro módulo; Compose local com lockfile e versões fixadas, build dev distinto de artefato de release. Ver [módulos](../architecture/modular-platform.md) e [releases](versioning-and-rollback.md).

## Fechamento da fundação (ADRs 0013/0014/0015)
Scaffold mínimo com config schema + .env.example sem segredo, volumes privados, storage local por adapter quando necessário, health/readiness, OTel SDK instrumentado e exportadores desligados; teste local opt-in de spans/métricas/correlação e funcionamento sem Collector. Logs stdout em JSON, sem PII. Só contrato API da aplicação; API comercial futura desligada/não implementada. Storybook deve cobrir [estados transversais](../design/transversal-states.md). Reverse proxy e TLS públicos/hosting são gate posterior, não publicar servidor dev. [Infraestrutura](../architecture/infrastructure.md), [config](../architecture/configuration.md) e [testes](testing-strategy.md).

Checkpoint: comandos reais e portas do código prevalecem sobre exemplos históricos. Executar [P02-001](../tasks/P02-001.md), depois [P02-002](../tasks/P02-002.md). Não confundir testes PostgreSQL fora de Docker com aprovação Compose. CI mínimo ainda a decidir; sem pipeline avançado.
