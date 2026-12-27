# Backlog executável — fases 2 e 3

Uma tarefa por vez. Os estados abaixo refletem o checkpoint registrado; consultar os PRs para evidências. Somente PH aprova mudança de gate. [Status](../../PROJECT_STATUS.md) · [handoff](../engineering/codex-handoff.md) · [roadmap](../roadmap/implementation.md).

| ID | Tarefa | Estado |
|---|---|---|
| [P02-001](P02-001.md) | Validar scaffold em Docker Compose | Aceita por PH · evidências no PR #4 |
| [P02-002](P02-002.md) | Revisar Design System e fechar gate 2 | Aceita por PH · revisão técnica e visual; ativos definitivos pendentes |
| [P03-000](P03-000.md) | Decisões de identidade e persistência | Aceita por PH · direção arquitetural; detalhes por fatia |
| [P03-001](P03-001.md) | Fundação de conta e identidade | Integrada · PR #6 |
| [P03-002](P03-002.md) | Catálogo e tenant canônico | Integrada · PR #8 |
| [P03-003](P03-003.md) | Política e isolamento multi-tenant | Integrada · PR #10 |
| [P03-004](P03-004.md) | Autenticação, sessão e MFA | Em encerramento · [PR #15](https://github.com/alvesph/clubefa/pull/15) draft; gate técnico reportado aprovado, A11 aceito, Claude favorável condicionado; adiamentos aprovados por PH, formalização em PR #16 e autorização de merge pendentes |
| [P03-004A](https://github.com/alvesph/clubefa/pull/13) | Legal & Privacy antes do cadastro | Direção aprovada; PR documental aberto; bloqueada até integração/aceite P03-004 e plano específico |
| [P03-005](P03-005.md) | Cadastro breve do torcedor | Fase 3 · bloqueado |
| [P03-006](P03-006.md) | Busca de clubes e solicitação de inclusão | Fase 3 · bloqueado |
| [P03-007](P03-007.md) | Solicitação e verificação de propriedade | Fase 3 · bloqueado |
| [P03-008](P03-008.md) | Equipe, convites e marca | Fase 3 · bloqueado |
| [P03-009](P03-009.md) | Revisão de segurança e privacidade integrada | Fase 3 · bloqueado |
| [P03-010](P03-010.md) | Gate de identidade e tenancy | Fase 3 · bloqueado |

P03-000 pode ser discutida documentalmente, mas nenhuma tarefa de implementação da fase 3 começa antes de gate 2, ADRs aprovados, integração autorizada da fundação e aceite explícito da fatia. Futuras fases ganharão tarefas ao se aproximar de seus gates, não antecipar código. Use [modelo](TEMPLATE.md).

Próxima ação exclusiva: concluir P03-004 por formalização e autorização de integração; gate final reportado aprovado, sem repetir testes salvo alteração relevante, falha concreta ou exigência oficial. A P03-004A deve preceder P03-005 após consolidação documental, preservando os IDs. Planejar i18n pt-BR/en-US e fundação operacional (PR #14) nas janelas do [roadmap](../roadmap/implementation.md), com IDs/ordem a aprovar, sem execução antecipada. P03B-001 a P03B-007 permanecem bloqueadas pelo gate 3.

Checkpoint 26/12: PR #15 HEAD `7eaccd139118b82097ce4625373b57c004bf1c75`; validação Copilot incorporada, gate final reportado aprovado, A11 aceito por PH, Claude favorável condicionado. Adiamentos condicionados aprovados por PH; aguardam formalização em docs/ai. Não iniciar P03-004A antes de fechamento e autorização da P03-004.
