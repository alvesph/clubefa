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
| [P03-004](P03-004.md) | Autenticação, sessão e MFA | Encerrada no escopo isolado · [PR #15](https://github.com/alvesph/clubefa/pull/15#issuecomment-8110059891) integrado; PR #16 em docs/ai; gates de retorno preservados |
| [P03-004A](P03-004A.md) | Legal & Privacy antes do cadastro | Plano técnico aprovado por PH; implementação isolada após merge documental PR #13; sem merge de código autorizado |
| [P03-005](P03-005.md) | Cadastro breve do torcedor | Fase 3 · bloqueado |
| [P03-006](P03-006.md) | Busca de clubes e solicitação de inclusão | Fase 3 · bloqueado |
| [P03-007](P03-007.md) | Solicitação e verificação de propriedade | Fase 3 · bloqueado |
| [P03-008](P03-008.md) | Equipe, convites e marca | Fase 3 · bloqueado |
| [P03-009](P03-009.md) | Revisão de segurança e privacidade integrada | Fase 3 · bloqueado |
| [P03-010](P03-010.md) | Gate de identidade e tenancy | Fase 3 · bloqueado |

P03-000 pode ser discutida documentalmente, mas nenhuma tarefa de implementação da fase 3 começa antes de gate 2, ADRs aprovados, integração autorizada da fundação e aceite explícito da fatia. Futuras fases ganharão tarefas ao se aproximar de seus gates, não antecipar código. Use [modelo](TEMPLATE.md).

Próxima ação exclusiva: executar P03-004A após formalização documental do plano aprovado; P03-004 encerrada, sem repetir testes fora de regressões necessárias. A P03-004A deve preceder P03-005 após consolidação documental, preservando os IDs. Planejar i18n pt-BR/en-US e fundação operacional (PR #14) nas janelas do [roadmap](../roadmap/implementation.md), com IDs/ordem a aprovar, sem execução antecipada. P03B-001 a P03B-007 permanecem bloqueadas pelo gate 3.

Checkpoint 26/12: P03-004 encerrada ([registro](https://github.com/alvesph/clubefa/pull/15#issuecomment-8110059891)); main `5d4d9780cb0b1794bee83150f7cfe465b63a9299`, docs/ai `1c738fd6d582f29b0f411ecddc49500309b5374a`. P03-004A plano aprovado, implementação após merge documental; P03-005 bloqueada e gates de retorno preservados.
