# ClubeFã — Web Foundation
Scaffold web-first (0.1.0, não release), Next.js/NestJS/PostgreSQL local, npm workspaces, Docker Compose, Storybook. Não é aplicação de negócio; telas/estados são laboratório de componentes, sem times reais, autenticação ou dados de produção.
 
Planejamento: PR #3, SHA documental `2a170d3e22a331e9d677ca7185f91e8ab7e0848e`; manter documentação separada. 

## Docker local
Requisitos Docker Engine + Compose v2, portas localhost 3000/3001/6006 livres.
Para validar a P03-001 sem alterar um ambiente existente, use somente `bash scripts/test-compose.sh`. O script gera senhas temporárias e usa projeto, rede, portas e banco próprios.

Em um **ambiente novo**, prepare o .env local a partir de .env.example com três senhas distintas, aleatórias e URL-safe (POSTGRES_PASSWORD, RUNTIME_PASSWORD e MIGRATION_PASSWORD). Preserve o arquivo local. O entrypoint do PostgreSQL cria as roles somente em volume vazio. Em volumes anteriores à P03, não recrie serviços nem aplique SQL sem autorização específica, backup e preparação das roles. As credenciais de bootstrap da P02 não servem para o novo runtime.
```sh
docker compose config --quiet
docker compose up --build -d
docker compose ps
docker compose --profile storybook up --build -d storybook
```
- Web: http://localhost:3000
- API liveness: http://localhost:3001/api/v1/health/live
- API readiness: http://localhost:3001/api/v1/health/ready (consulta PostgreSQL)
- Storybook: http://localhost:6006
- DB apenas rede Compose; volume nomeado persistente. Nunca publicar o conteúdo do .env nem a saída de configuração com segredos.
- Logs: `docker compose logs -f api web`. Parar: `docker compose --profile storybook down` (preserva volume; não usar -v sem intenção explícita).
- OTel desligado por default, logs JSON stdout. Ativação de teste local: OTEL_SDK_DISABLED=false e OTEL_TRACES_EXPORTER=console, OTEL_METRICS_EXPORTER=console; sinal log continua stdout. Sem Collector, exportador externo, auth ou API comercial.
 
## Verificação sem Docker
Node 24 e npm 11; `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`. API precisa DATABASE_URL; web precisa API_INTERNAL_URL no runtime. `npm run storybook` para catálogo. Health live não depende de DB; readiness retorna 503 se DB inacessível. 
Não há CI/deploy/hosting. Imagens base com tag de versão para desenvolvimento, digest imutável e política de backup/restore são gates antes do piloto. Nenhum dado real.

Mídia: somente placeholders neutros/ícones licenciados neste scaffold. Catálogo real de clubes/estádios sem escudos/fotos até comprovação de direitos; política proposta no commit documental.

Ativos de biblioteca: licenças Inter (SIL OFL 1.1) e Lucide (ISC) preservadas em apps/web/public/licenses. Não contém escudos, fotografias externas ou marca visual de clubes.

Validação local do scaffold: `npm run typecheck`, `npm run lint`, `npm test` (7 básicos + 1 PostgreSQL opcional, HTTP/trace console inclusive), `npm run build` e `node scripts/smoke-web.cjs`. PostgreSQL 17.12 real validado fora de Docker (readiness 200/503/200 durante parada e retorno, persistência após reinício); pares de contraste fundamentais aprovados; smoke Chromium 320/390/768/1440 aprovado com navegador local temporário. Não substituem execução Docker nem revisão manual de acessibilidade/Storybook; gate fase 2 permanece pendente até rodar Compose em host Docker. Storybook pode reportar avisos de bundle do próprio catálogo/ diretivas de cliente, sem falha de build.

## Gate do Docker (projeto descartável)
No WSL com Docker ativo, execute `bash scripts/test-compose.sh`. Usa projeto Compose exclusivo, DB de teste, portas 13000/13001/16006 (sobrescrever com GATE_WEB_PORT/GATE_API_PORT/GATE_STORYBOOK_PORT se necessário), não usa .env normal e remove somente containers/volume do projeto temporário ao terminar. Verifica build, health real, frontend, Storybook e reinício/persistência. O comando não faz deploy. Em host sem Docker, opcionalmente execute `CLUBEFA_TEST_DATABASE_URL=postgresql://... npm test` com banco de teste explícito para validar readiness real (consulta read-only); sem a variável o teste é pulado.

Smoke responsivo (opcional, local): `npm ci`, `npx playwright install chromium` e, com web/API/banco de teste ativos, `npm run test:browser`. Valida 320/390/768/1440 px, light/Dracula, ausência de overflow horizontal, teclado, loading e campo de formulário. Não é certificação WCAG nem substitui testes manuais do Storybook. O binário do navegador de teste não é baixado no Dockerfile. Sem instalação global; Playwright é dependência dev versionada.

## Verificações da fundação (P02-002)

- Depois de `npm run build`, executar `node scripts/smoke-web.cjs`. Usa uma API fictícia em loopback e testa disponibilidade, falha e sinais locais com o SDK desligado e ligado. A instrumentação é explícita, restrita às operações de saúde e à consulta de prontidão da web. Não passar dados reais aos testes.
- Os builds da API e da web geram o mesmo identificador a partir das entradas de código, configuração e lockfile. Conferir o cabeçalho `X-Build-Id` em ambos os health checks. O gate Compose compara os IDs sem alterar o JSON. O ID identifica o conjunto de fontes e não substitui o digest da imagem.
- CI mínimo acordado para PRs de código inclui typecheck, lint, testes e build. O gate Compose local é obrigatório. Nenhum pipeline configurado nesta etapa.
- Dívida técnica de Docker — medir e reduzir o custo do `chown -R` na camada compartilhada (389 s na primeira validação), preservando permissões de execução sem root, lockfile e isolamento.
- Com Playwright e Chromium instalados, web, API, banco de teste e Storybook ativos, rodar `npm run test:browser` e `node scripts/smoke-storybook.cjs`. Para portas alternativas em loopback, definir `CLUBEFA_WEB_URL` e `CLUBEFA_STORYBOOK_URL`. O smoke de telemetria web pode aguardar até 75 s pelo ciclo do exportador de console.

## Persistência global de identidade (P03-001)

- `npm ci` e `npm run build -w @clubefa/api` preparam a API. O runtime usa DATABASE_URL com a role clubefa_runtime, sem DDL, escrita ou leitura de contact_email. A readiness verifica conexão e role. Não atesta a aplicação das migrations.
- Para alterar o schema, gerar offline com `npm run db:generate -w @clubefa/api -- --name nome_da_alteracao` e revisar SQL e metadados em apps/api/migrations. Revisar também schemas, triggers e grants customizados. Não editar migrations já aplicadas nem usar push.
- Para um banco novo autorizado, fornecer MIGRATION_DATABASE_URL da role clubefa_migrator somente ao processo de migration. Na rede Compose o host da URL é db. Com a variável exportada no shell de operação, usar `docker compose run --rm --no-deps -T -e DATABASE_URL= -e MIGRATION_DATABASE_URL api npm run db:migrate -w @clubefa/api`. Remover a variável do shell ao terminar. O histórico do Drizzle fica separado em drizzle. A API não executa essa etapa no startup.
- O gate descartável aplica novamente o SQL pelo mecanismo versionado, confere o hash do histórico e roda tests/identity.integration.cjs antes e depois do restart. Dados sintéticos existem somente no teste. O override de esbuild em @esbuild-kit/core-utils evita a versão transitiva afetada por GHSA-67mh-4wv8-2f99. Rever quando o Kit retirar o loader legado.
- Rollback aditivo: reverter o código e preservar as tabelas e o histórico. Validar em cópia antes de restaurar backup. Não remover volume nem executar rollback destrutivo automático.
