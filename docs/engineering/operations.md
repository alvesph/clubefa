# Operação e SRE — diretrizes propostas

MVP precisa ser operável e econômico antes de sofisticado; não implantar Kubernetes, Kafka, múltiplos serviços, SaaS pago ou cloud específica automaticamente. Escolher hosting, banco gerenciado/alternativa, armazenamento e estratégia de backup por ADR, com custos estimados e limites de uso.

## CI/CD
Branch/PR, checks de lint/typecheck/test/build quando disponíveis, análise de dependências/segredos, artefatos imutáveis, configurações separadas por ambiente, credenciais de menor privilégio, aprovação explícita para produção e rollback. Infra versionada, sem permissões amplas ou credenciais estáticas sem justificativa. Definir estratégia de migrations e compatibilidade.

## Observabilidade
Instrumentar API e jobs com OpenTelemetry (proposta) e logs estruturados, IDs de correlação, métricas RED (rate/errors/duration), saúde dependências, saturação e indicadores de produto. Não colocar userId, e-mail, pagamentos ou tenantId sem controle em labels de alta cardinalidade; PII e tokens nunca em logs. Trace IDs correlacionam sinais; sampling e retenção a definir por custo/privacidade. Não pressupor Datadog ou outro fornecedor pago.
- Liveness/readiness quando plataforma suportar, probes que não dependem de serviços irrelevantes, timeouts, retries limitados apenas para operações seguras, idempotência para escrituras suscetíveis a replay.
- SLOs iniciais a propor após medir baseline (disponibilidade e latência da API, integridade de comentários/reação, fluxo mobile); não inventar meta de produção. Alertas acionáveis baseados em impacto ao usuário.
- Backups criptografados e restore comprovado antes do piloto; RPO/RTO acordados. Runbooks: falha API/banco, vazamento cross-tenant, mídia, recuperação, transações duplicadas. Auditoria e trilha de incidentes sem PII. Monitorar custo total, logs, armazenamento e tráfego.

## Agenda e dados externos
Integração futura não pode bloquear leitura pública. Medir última atualização, atraso por fonte, duração, 429, falhas, conflitos e quotas/custo; alertar por impacto e stale data. Aplicar timeout/backoff/jitter, limites de concorrência, idempotência e reprocessamento. Registrar correções de status e override com trilha de auditoria. Sem chamada automática ou fornecedor pago no MVP. Ver docs/architecture/sports-integrations.md.


## Analytics de produto
Separar dados de produto de sinais técnicos OpenTelemetry; monitorar ingestão, atraso, erro, volume/custo, expiração e job de agregação. Sem dados pessoais/IDs de alta cardinalidade em métricas operacionais. Adotar worker simples inicialmente e avaliar filas/warehouse só por baseline medido. Ver docs/architecture/product-analytics.md.

## Freshness de placares e análise pós-jogo (futuro)
Medir atraso origem→persistência→UI, cobertura por conjunto, p95 e custo por partida/janela, quota, 429/retry, correções e duplicação de alertas. SLO apenas após baseline do fornecedor, budget e kill switch antes de ativar. Modelo de consumo central por match/lote; cache e agregado pós-jogo sem payload cru de tracking para cada usuário. Separar sinais técnicos e adoção de feature dos dados esportivos. ADR 0009: sem chamadas externas/infra nova no MVP. Ver docs/architecture/match-data-and-analysis.md.

## Ambiente local web-first
ADR 0010: Docker Compose dev com web/API/DB e Storybook, saúde, volumes, isolamento/dev-test, secrets fora do repo; sem provisionamento cloud ou APIs externas. Validar comandos no scaffold feat/web-foundation; detalhes em docs/engineering/local-development.md. Monitorar custos de publicidade/relatórios apenas quando ativos; não introduzir adtech ou billing antes de aprovação.

## Módulos e releases
ADR 0012: registro de versão/capabilities, mudanças auditadas e kill switch por módulo/tenant/global; medir disponibilidade e custo/erros por domínio com cardinalidade controlada. Artefatos imutáveis, manifesto com SHA documental/código, compatibilidade API/mobile/schema, rollback para conjunto saudável após validação de migrations; restaurar DB somente com plano, restore testado e RPO/RTO. Ver [versionamento e rollback](versioning-and-rollback.md). Sem pipeline, hosting, registry ou loja configurados nesta fase.

## Baseline aceito (ADRs 0013/0014)
Dois estágios: MVP self-hosted Compose, DB/mídia local, config validada e rede privada; evolução por métricas, sem serviços gerenciados ou stack central agora. OTel é requisito desde scaffold (traces/métricas/log correlation quando ativo, frontend seletivo), exportação default off e logs stdout/health independentes; testar no local, falhas do exporter não impactam aplicação. Collector, Prometheus, Loki, Tempo, Grafana e Alertmanager candidatos após gate. Backup criptografado off-host, restore testado, RPO/RTO e alerta/canal básico antes de piloto. Ver [infra](../architecture/infrastructure.md), [observabilidade](../architecture/observability.md), [backup](backup-and-recovery.md), [testes](testing-strategy.md).
