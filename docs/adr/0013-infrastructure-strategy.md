# ADR 0013 — Infraestrutura incremental e portabilidade
Data: 2026-12-22. Status: direção aceita por PH; ferramentas/versões/hosting a validar no scaffold/piloto.

MVP: self-hosted Docker Compose, Next.js, NestJS monólito modular, PostgreSQL local recomendado, volume de mídia local, configuração validada, TLS/rede privada quando exposto, logs estruturados, backup off-host e restore. Nenhum serviço gerenciado, cloud, Redis, Kafka, Kubernetes ou gateway extra contratado. Host único tem risco explícito, custo de operação não é zero. Portas/adaptadores apenas quando necessários; variáveis não substituem migração de dados.

Evolução: réplicas, CDN/WAF/LB, DB gerenciado, object storage, cache, workers/filas e orquestração conforme métricas e ADR, sem migrar obrigatoriamente para microsserviços. Health, secrets, hardening, testes, rollback e gates antes de piloto. Rejeitar infra distribuída precoce pela complexidade/custo; avaliar necessidade e impacto de cada serviço. Auth/e-mail externo depende de ADR/custo, não contratação implícita.
 
Ver [infraestrutura](../architecture/infrastructure.md), [configuração](../architecture/configuration.md), [storage](../architecture/storage-and-persistence.md), [backup](../engineering/backup-and-recovery.md), [testes](../engineering/testing-strategy.md). Sem provisionamento nesta fase.
