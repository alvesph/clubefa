# Agenda — integrações esportivas e eventos

Estado: direção aprovada (cadastro manual primeiro, backend preparado para provedores externos); detalhes de implementação são propostas, não contrato definitivo. Não selecionar fornecedor, pacote, protocolo ou custo sem ADR. Avaliar cobertura real para clubes de menor porte, licença de redistribuição, latência, limites, histórico, disponibilidade, custo por volume e qualidade de dados; não presumir cobertura de eventos próprios do clube.

## Arquitetura conceitual
```mermaid
flowchart LR
  Admin[Cadastro manual] --> Agenda[Domínio Agenda]
  Provider[Provedor externo] --> Adapter[Adaptador de integração]
  Adapter --> Sync[Normalização e revisão]
  Sync --> Agenda
  Agenda --> Store[(Persistência)]
  Store --> API[API ClubeFã]
  API --> Web[Web e admin]
  API --> Mobile[App único]
```
Nenhuma aplicação cliente chama o fornecedor. API ClubeFã serve último estado persistido, inclusive quando fornecedor está indisponível. Adaptadores por fornecedor traduzem para modelo interno; não espalhar DTO externo pelo domínio. Usar ingestão assíncrona programada ou sob demanda quando integração existir. Webhook opcional se provedor oferecer, autenticado e idempotente. Não exigir fila dedicada antes de medir.

## Entidades/proveniência (proposta)
- ScheduleItem / agenda projection: id estável, clubId/escopo, kind MATCH ou CLUB_EVENT, categoria, status publicação, status acontecimento, início/fim UTC, timezone IANA, local, título, timestamps. Publicação e permissão separadas de status esportivo.
- Match: competição e temporada, mandante e visitante, estádio, rodada, placar opcional, status, referência canônica quando compartilhado. Evento próprio: campos comuns e referência opcional para campanha.
- ExternalSourceMapping: providerKey, externalId, entityType, canonicalInternalId, clubId ou escopo global explícito, observedAt/lastSyncedAt, checksum/versão quando disponível. IDs externos não são PK interna. Mapear identidade de equipe, competição e temporada antes de importar. Partida entre dois tenants pode usar objeto canônico compartilhado e projeções autorizadas por clube; não criar duplicados globais nem permitir edição cross-tenant. Modelo definitivo depende de ADR do banco.
- Provenance MANUAL/EXTERNAL e metadados internos por origem/campo onde necessário; log de alterações, revisão e override. Preservar referência mesmo após reagendamento. Cliente recebe somente informações públicas necessárias.

## Sincronização
1. Buscar dados com limite de concorrência, timeout, retry limitado/backoff e jitter; respeitar quotas/custos e paginação. Usar watermarks/versões do fornecedor quando confiáveis. Não bloquear atendimento de torcedor.
2. Validar payload não confiável e mapear campos/status/fuso; quarentena/revisão se time não mapeado, campos inválidos ou conflito. Falha de fonte não significa jogo cancelado.
3. Upsert idempotente por chave externa estável e mapeamento, transação/controle de concorrência. Se item manual parecido existir, sugerir associação/revisão; não casar somente por nome/data e não sobrescrever automaticamente. Atualizar status/placar/reagendamento sem criar outro item.
4. Resolver divergência conforme política por campo. Direção: permitir override manual auditável, não apagar silenciosamente. Proposta: preservar override até revisão/liberação explícita; original externo e versão de comparação registrados. Definir precedência, auto-publicação, correção de placar e tratamento de exclusão do provedor antes de ativar.
5. Publicar/projetar somente itens válidos e autorizados conforme política editorial. Atualizar Home, Agenda e lembretes usando id estável. Invalidar cache no tenant/contexto certo. Prevenir duplicação de notificações.
6. Registrar resultado da execução e última atualização por fonte/entidade; UI admin mostra falha/parcial/revisão, fonte, última sincronização bem-sucedida, botão manual limitado. Dado stale pode continuar visível com indicação adequada ao usuário; não inventar placares. Reprocessar com segurança.

## Segurança e observabilidade
Segredos e tokens server-side, privilégios mínimos, rate limit para sincronização manual, validação de payload/URLs e media allowlist; proteger de SSRF se fonte configurável, não aceitar URL arbitrária de fornecedor pelo cliente. Auditoria de edição e sincronização com request/job correlation sem PII. Métricas propostas: duração, sucesso/erro, última atualização, atraso, itens importados/atualizados/rejeitados, conflitos, quotas/custo; cardinalidade de labels limitada. Alertas por impacto (freshness e disponibilidade), não por toda falha transitória. Logs sem payload integral/segredos. Testar indisponibilidade, 429, payload inválido, concorrência, atualizações fora de ordem, mapeamento de times e tenants, override, duplicata e mudança de horário.

## Entrega incremental
- MVP manual: CRUD autorizado, status, modelo preparado para identidade origem e ids estáveis, API/projeção única, fixture dois clubes, sem credenciais nem chamadas a fornecedor.
- Depois: selecionar/validar provedor e ADR, criar adaptador, ambiente de teste com fixtures/contratos, importar em revisão, ligar política de publicação e testes de resiliência. Avaliar dados ao vivo somente com cobertura e custo aprovados.

## Evolução de freshness e análise (ADR 0009)
Cadastro manual continua obrigatório no MVP; não consumir API até aprovação posterior. Após a base, placar quase em tempo real é prioridade estratégica, condicionado a teste de cobertura/licença/custo. Sincronização canônica por partida/lote centralizada, status/última atualização e atraso explícitos, reconciliação e alertas opt-in sem duplicação. Dados táticos/espaciais são pós-jogo e etapa posterior. Ver [dados de partidas](match-data-and-analysis.md) para capacidades e orçamento, sem selecionar provedor agora.

## Identidade de estádio
ADR 0016: mapear local externo ao Venue canônico com fonte/aliases/contexto, nunca criar um estádio por clube nem assumir titularidade. Match.venueId opcional; preservar referência textual/histórica e override. Sem catálogo de fornecedor no MVP. Ver [Venues](venues-and-fan-journey.md).
