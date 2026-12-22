# ADR 0014 — OpenTelemetry desde a fundação
Data: 2026-12-22. Status: direção aceita por PH; biblioteca e versões a validar no scaffold.

Instrumentação vendor-neutral no backend/Next.js desde início; browser seletivo e futuro native conforme maturidade/custo. SDK/exporters desabilitados por padrão, logs estruturados stdout e health ativos; contexto W3C, RED, redaction e cardinalidade, correlação trace/span quando ativo. Validar instrumentação no teste local, falha de exportação não impacta produto; nunca exigir Collector para rodar.

Após necessidade: OTel Collector, Prometheus, Loki, Tempo (ou Jaeger mediante decisão), Grafana, Alertmanager, retenção, sampling, budget e alertas por impacto. Não provisionar stack agora; não confundir observabilidade, audit trail e product analytics. Rejeitar agente proprietário obrigatório/stack ativa prematura. Ver [observabilidade](../architecture/observability.md).
