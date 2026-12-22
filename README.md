# ClubeFã — Web Foundation
Scaffold web-first (0.1.0, não release), Next.js/NestJS/PostgreSQL local, npm workspaces, Docker Compose, Storybook. Não é aplicação de negócio; telas/estados são laboratório de componentes, sem times reais, autenticação ou dados de produção.
 
Planejamento: PR #3, SHA documental `2a170d3e22a331e9d677ca7185f91e8ab7e0848e`; manter documentação separada. 

## Docker local
Requisitos Docker Engine + Compose v2, portas localhost 3000/3001/6006 livres.
```sh
cp .env.example .env
docker compose config
docker compose up --build -d
docker compose ps
docker compose --profile storybook up --build -d storybook
```
- Web: http://localhost:3000
- API liveness: http://localhost:3001/api/v1/health/live
- API readiness: http://localhost:3001/api/v1/health/ready (consulta PostgreSQL)
- Storybook: http://localhost:6006
- DB apenas rede Compose; volume nomeado persistente. .env exemplo é credencial dev local, não produção; usar caracteres URL-safe nas credenciais do Compose ou codificar URL antes de alterar.
- Logs: `docker compose logs -f api web`. Parar: `docker compose --profile storybook down` (preserva volume; não usar -v sem intenção explícita).
- OTel desligado por default, logs JSON stdout. Ativação de teste local: OTEL_SDK_DISABLED=false e OTEL_TRACES_EXPORTER=console, OTEL_METRICS_EXPORTER=console; sinal log continua stdout. Sem Collector, exportador externo, auth ou API comercial.
 
## Verificação sem Docker
Node 24 e npm 11; `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`. API precisa DATABASE_URL; web precisa API_INTERNAL_URL no runtime. `npm run storybook` para catálogo. Health live não depende de DB; readiness retorna 503 se DB inacessível. 
Não há CI/deploy/hosting nem migrations de negócio. Imagens base com tag de versão para desenvolvimento, digest imutável e política de backup/restore são gates antes do piloto. Nenhum dado real.

Mídia: somente placeholders neutros/ícones licenciados neste scaffold. Catálogo real de clubes/estádios sem escudos/fotos até comprovação de direitos; política proposta no commit documental.

Ativos de biblioteca: licenças Inter (SIL OFL 1.1) e Lucide (ISC) preservadas em apps/web/public/licenses. Não contém escudos, fotografias externas ou marca visual de clubes.

Validação local do scaffold: `npm run typecheck`, `npm run lint`, `npm test` (5 testes, HTTP/trace console inclusive), `npm run build` e `node scripts/smoke-web.cjs`. Não substituem execução Docker/DB real, validação visual e acessibilidade manual; gate fase 2 permanece pendente até rodar Compose em host Docker e conferir stories. Storybook pode reportar avisos de bundle do próprio catálogo/ diretivas de cliente, sem falha de build.
