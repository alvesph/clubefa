# Infraestrutura em dois estágios
Direção aceita por PH em 22/12/2026 (ADR 0013). Não há ambiente provisionado. Objetivo: baixo custo, portabilidade, segurança e operação simples. Stack de aplicação: Next.js/React, NestJS monólito modular, PostgreSQL recomendado a validar no scaffold, app Expo posterior.

## Estágio 1 — MVP self-hosted
```text
Internet -> HTTPS / reverse proxy -> web Next.js + API NestJS
                                    | rede privada
                                    + PostgreSQL + volume persistente
                                    + armazenamento local de arquivos
                                    + logs estruturados stdout
                                    + instrumentação OTel (exportação desligada)
```
Um host quando for hospedar, Docker/Docker Compose, imagens portáveis; desenvolvimento local separado de teste/piloto. Reverse proxy Caddy ou NGINX (candidatos; TLS e rate limits adequados quando exposição externa); somente ingress HTTPS público, banco/serviços auxiliares privados, nenhuma porta de debug/admin exposta. Containers sem root quando viável, limites de recursos, volumes com permissões mínimas, reinício controlado e graceful shutdown, health/readiness. Dev com hot reload e Storybook opcional; piloto por artefato imutável, não servidor dev. Configuração e secrets por ambiente, lockfiles, pin de imagens/release digest, migrations compatíveis e backup off-host. Não planejar HA de host único; indisponibilidade e capacidade limitadas são risco aceito para piloto controlado, não garantia de disponibilidade.

Sem contratar DB/storage/cache/observabilidade gerenciados, Kubernetes, Kafka, Redis, API Gateway ou cloud específica no MVP. Sem pressupor custo de hospedagem zero; validar domínio, TLS, hardware, armazenamento externo de backup, e-mail/auth e tráfego antes de exposição. Integrações de identidade/e-mail necessárias ao onboarding exigem ADR de custo e segurança; não adotar fornecedor gerenciado automaticamente. Testes locais com fixtures e adaptadores de desenvolvimento, nunca contornar auth em ambiente público.

## Estágio 2 — evolução guiada por sinais
Replicar web/API stateless quando necessário, avaliar CDN/WAF/load balancer, PostgreSQL gerenciado ou instância dedicada, object storage S3/compatível, Redis/filas/workers somente por demanda medida. Estado/sessões persistentes não dependem do filesystem efêmero/instância; mídia por adapter e banco compartilhado. API e web seguem monólito modular; containers não implicam Kubernetes ou microsserviços. Cada adoção exige ADR com métricas (saturação, RED, concorrência, latência, capacidade de disco, tempo de restore, custo e demanda), alternativas, impacto, plano de migração e reversão. OTel Collector + stack OSS opcional quando aprovada; sem adoção obrigatória de SaaS.
 
## Portabilidade e segurança
Separar domínio e adaptadores por portas; configuração validada na inicialização, sem credenciais no repo/imagem/cliente. Alterar driver/endpoint não migra dados automaticamente: inventário, transferência e integridade, testes, cutover/rollback e revisão de direitos. Database URL muda destino mas exige migração/compatibilidade; storage local -> objeto exige cópia, checksums e referências estáveis; sessões e jobs não assumem memória local após expansão.
Controles mínimos: TLS, firewall/rede privada, RBAC/tenant no servidor, MFA staff/operação, autenticação revogável, secrets segregados, hardening e atualizações, menor privilégio, logs sem PII, scanning de dependências/imagens e proteção de uploads. Backups fora do host e restore comprovado antes de piloto. Separar observabilidade operacional, analytics de produto e auditoria; não coletar conteúdo privado.
 
## Gates
Scaffold dev reproduzível em Compose (web/API/DB e Storybook opcional), config schema, health e OTel instrumentado/testável sem exportação por padrão; fixtures dois tenants, testes. Antes de piloto público: escolher hosting/reverse proxy, TLS, backup/restore e segurança, capacidade mínima, RPO/RTO, procedimento de deploy e rollback, política de retenção e canal de suporte/alerta operacional básico. Nenhuma stack de monitoramento completa nesta etapa; ativação opcional futura depende de capacidade/necessidade. Não implementar ambientes, pipelines ou cloud na branch documental.

## Atualização de direção — 24/12/2026
A [fundação operacional de produção](production-foundation.md) é a especificação vigente para escolhas de hosting, cache, jobs, storage externo, CI/CD, IaC, observabilidade e DR. Os trechos anteriores de candidatos e postergação são históricos onde conflitarem. Compose local e monólito permanecem; contratação e execução dependem de gates.
