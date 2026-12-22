# Product Analytics — arquitetura incremental
Status: proposta técnica para a direção aprovada; PostgreSQL é candidato alinhado à fundação, não escolha de ORM/provedor. Separar analytics de produto, audit trail e observabilidade operacional.

## Fluxo
Mobile/web enviam telemetria de navegação pela API autenticada/limitada; backend produz eventos de domínio só após sucesso da transação (registro transacional/outbox local quando necessário, sem fila externa). API NestJS valida allowlist/schema/versionamento, identidade, acesso e objeto, limita lotes e deduplica. Persistência relacional append-only lógica com expiração; worker periódico idempotente gera agregados/dimensões de clube e globais separados. Consultas web via endpoints agregados e autorizados, sem acesso direto ao banco. Ingestão degradável sem bloquear UI por falha de analytics; monitorar atraso/perda, retries limitados e backpressure. Não usar telemetria como fonte de verdade de voto, membership ou billing.
 
## Contrato conceitual
eventId único, eventType/schemaVersion, occurredAt/receivedAt UTC, actorKey pseudonimizado ou sessionKey permitido, clubId derivado/resolvido e verificado no servidor quando aplicável (nulo somente para eventos globais legítimos), screen/module, objectType/objectId validados quando necessários, channel, appVersion. Metadados estritamente permitidos por evento; sem payload livre, comentários/texto, e-mail, telefone, documento, IP persistido para analytics, token, pagamento, localização precisa ou fingerprint. Identificador pseudônimo não equivale a dado anônimo. Eventos client-side não provam ações de domínio.
| Evento | Autoridade |
|---|---|
| session_started, screen_viewed | cliente validado |
| content_impression, content_opened | cliente validado (exposição real, não request/prefetch) |
| reaction_added, comment_created, club_support_changed, membership_activated, campaign_vote_cast | backend após sucesso; idempotência pela ação de domínio |
| share_initiated | cliente validado; não confirmar compartilhamento concluído sem sinal confiável |

Impressão registra quando conteúdo efetivamente aparece; definir limiar de visibilidade/duração, dedupe por exposição, posição, origem e rankingVersion quando aplicável; não confundir scroll/prefetch com exposição. Para ordenação futura usar baselines versionadas e avaliação por exposição; não usar PII ou inferir atributos sensíveis. Sem motor de recomendação/experimentação avançado nesta fase.

## Persistência e leitura
Tabela lógica de eventos e buckets diários por tenant/módulo/tipo; fatos necessários para contagens distintas e coortes (não somar únicos diários). Índices e partição por tempo apenas conforme volume. Job com watermark, janelas de eventos atrasados, atualização idempotente, versão de definição de métrica, reprocessamento limitado. Timezone do clube para período local, UTC na persistência; definir timezone global. Catálogo de métricas compartilhado com unidade, dimensão permitida e versão. Definir freshness e limite de consultas após baseline.
 
## Segurança e minimização
Separar rotas/lógicas de leitura de clube e de plataforma, permissões club.analytics.read e platform.analytics.read, deny by default e autorização por consulta. Operador de plataforma não recebe staff automático. Cache/rollup/chaves tenant + filtros + versão; não expor dados brutos, usuários individuais, grupos pequenos identificáveis (suprimir conforme regra validada), nem export de PII. Audit de consulta privilegiada, convite e alteração de acesso separado de eventos de produto. TLS, criptografia em repouso, secrets, controle de acesso do worker/DB, MFA para operação interna, rate limit e proteção de dados. Definir retenção mínima e processo de exclusão/recomposição, base/consentimento e transparência antes do piloto; 30–90 dias brutos é candidato, não política aprovada. Não registrar payload de eventos em logs. Observabilidade com OpenTelemetry (sinais RED, falhas, lag, custo), sem userId/clubId como labels de alta cardinalidade; não confundir métricas técnicas com product analytics.

## Evolução
Inicial: monólito modular, PostgreSQL e worker/cron, sem Kafka, ClickHouse, serviço pago, data lake, BI arbitrário ou ML. Revisar quando dados reais demonstrarem latência, volume, custo ou necessidade de reprocessamento. ADR para nova fila/warehouse/provedor. Testes: isolamento na ingestão/leitura, falsificação de eventos, replay/dedup, atrasos, restrição de voto, períodos, revogação e vazamento via cache/rollup/export. Sem execução/deploy nesta etapa.

## Descoberta global
ADR 0008 distingue suporte, interesses, acompanhamento e palpite. Candidatos: content_interest_changed, match_follow_changed, score_prediction_saved/settled e notification_preference_changed após sucesso do backend. Não registrar valor do palpite, preferências detalhadas ou listas individuais. Usar origem global/clube, conteúdo e tenant de origem validados, rankingVersion e posição; nunca tratar tela global como autorização global. Eventos analíticos não substituem voto, preferência ou palpite. Definição de torcida conforme ClubSupport/ClubMembership; excluir outras ações.

ADR 0009 diferencia dados esportivos (Agenda/MatchAnalysisReadModel), product analytics (adoção agregada, eventos candidatos match_detail_opened, post_match_analysis_opened, analysis_player_selected sem PII ou payload tático) e observabilidade (freshness, custo, erros, lag). Sem instrumentar recurso inexistente ou usar analytics como fonte de placar/posição.

## Monetização futura
ADR 0010: distinguir sponsored_impression/click de engajamento orgânico, contagem deduplicada e agregada por placement/escopo, sem tracking de terceiros ou PII, URL/payload bruto. Entitlements e RBAC validados ao consultar relatórios; métricas básicas Free, avançadas Premium, mesma metodologia e medidas de privacidade. Sem campanhas reais antes do gate.

## Ativação e separação de sinais (ADR 0014)
Scaffold começa com PRODUCT_ANALYTICS_ENABLED=false (nome candidato; nenhum evento de produto inexistente), ingestão e agregação de produto ativadas conforme fases de Home/Insights e política de consentimento. OTel instrumentado e exportação desativada de forma independente; logs e auditoria continuam. Metering comercial de API futuro é registro próprio de consumo/faturamento, não inferir pela amostragem de traces ou métricas técnicas. Ver [observabilidade](observability.md) e [API comercial](public-api.md).
