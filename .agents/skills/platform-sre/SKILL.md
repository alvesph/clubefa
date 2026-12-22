---
name: platform-sre
description: "Planejar e revisar infraestrutura, CI/CD, segurança operacional, telemetria, resiliência e custos do ClubeFã."
---

# platform-sre

Leia docs/engineering/operations.md, docs/architecture/overview.md e ADRs. Escolha solução mais simples que cumpra requisitos, sem SaaS pago/cloud/deploy automático. Proponha serviços e custos como ADR, separação de ambientes, limites, pipeline e rollback. Use sinais RED e telemetria vendor-neutral, sanitização de PII, cardinalidade controlada, timeouts/retry idempotente, restore testado. Defina SLO após baseline e runbook acionável. Não promover ambiente ou merge sem aprovação. Registre riscos, comandos/testes e pendências.

Para integrações de Agenda, leia docs/architecture/sports-integrations.md. Avalie quotas/custo, freshness, indisponibilidade, reprocessamento e backoff sem bloquear leitura da Agenda.

Para analytics, leia docs/architecture/product-analytics.md: separar produto de OpenTelemetry técnico, cardinalidade, lag/erro/volume/custo, retenção, reprocessamento e agregação; worker simples antes de adotar mensageria/warehouse.

ADR 0009: leia docs/architecture/match-data-and-analysis.md; avaliar custo total, quotas, freshness e budget; ingestão por match/lote, reconciliação e backoff, post-match agregação proporcional. Sem API paga, GPU ou stack nova no MVP.

ADR 0010: Compose dev reproducível web/API/DB/Storybook, health, volume, secrets fora, dev/test e fixture; sem cloud, Kubernetes, API externa, billing/adtech. Ler docs/engineering/local-development.md; validar comandos reais na branch de código.

## ADRs 0011/0012
Ver docs/engineering/versioning-and-rollback.md e docs/architecture/modular-platform.md: release manifest, SemVer, artefatos imutáveis, compatibilidade DB/API/mobile, kill switch auditado, restauração testada. Não antecipar pipeline, registry, hosting ou serviços independentes.

## ADRs 0013–0015
Ler docs/architecture/infrastructure.md, configuration.md, observability.md (docs/architecture), docs/engineering/backup-and-recovery.md e testing-strategy.md (docs/engineering). Compose self-hosted, portas privadas, config/secret/volumes, OTel off default, stdout/health, restore off-host; stack OSS futura e evolução medida. Não provisionar serviços gerenciados/gateway/K8s/pipeline agora.
