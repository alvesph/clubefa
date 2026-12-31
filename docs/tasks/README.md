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
| [P03-004A](P03-004A.md) | Legal & Privacy antes do cadastro | Encerrada no escopo isolado · [PR #19](https://github.com/alvesph/clubefa/pull/19#issuecomment-8133618912) integrado |
| [P03-005](P03-005.md) | Cadastro breve do torcedor | Encerrada no escopo sintético · [PR #25](https://github.com/alvesph/clubefa/pull/25#issuecomment-8256461659); cadastro real bloqueado |
| [P03-005UX](P03-005UX.md) | Refinamento UX/UI transversal de acesso/cadastro | Planejada, janela a aprovar, antes de cadastro real/exposição; não altera sequência funcional |
| [P03-006](P03-006.md) | Busca de clubes e solicitação de inclusão | Planejamento liberado; implementação condicionada ao aceite do plano e merge documental |
| [P03-007](P03-007.md) | Solicitação e verificação de propriedade | Fase 3 · bloqueado |
| [P03-008](P03-008.md) | Equipe, convites e marca | Fase 3 · bloqueado |
| [P03-009](P03-009.md) | Revisão de segurança e privacidade integrada | Fase 3 · bloqueado |
| [P03-010](P03-010.md) | Gate de identidade e tenancy | Fase 3 · bloqueado |

P03-000 pode ser discutida documentalmente, mas nenhuma tarefa de implementação da fase 3 começa antes de gate 2, ADRs aprovados, integração autorizada da fundação e aceite explícito da fatia. Futuras fases ganharão tarefas ao se aproximar de seus gates, não antecipar código. Use [modelo](TEMPLATE.md).

Próxima ação exclusiva: implementar P03-005 no laboratório sintético, [plano de prontidão](../engineering/p03-005-readiness-plan.md). PH aprovou em 28/12/2026 D01–D07 após análise recebida; implementar e validar no escopo aprovado, com uma só branch de código e corpus sintético; decisões de corpus definitivo/upgrade adicional e cadastro real continuam condicionadas. Planejar i18n pt-BR/en-US e fundação operacional (PR #14) nas janelas do [roadmap](../roadmap/implementation.md), sem execução antecipada. P03B-001 a P03B-007 permanecem bloqueadas pelo gate 3.

Checkpoint 26/12: P03-004 encerrada ([registro](https://github.com/alvesph/clubefa/pull/15#issuecomment-8110059891)); main `5d4d9780cb0b1794bee83150f7cfe465b63a9299`, docs/ai `1c738fd6d582f29b0f411ecddc49500309b5374a`. P03-004A plano aprovado, implementação após merge documental; P03-005 bloqueada e gates de retorno preservados.

Checkpoint 27/12: P03-004A integrada e aceita, main `98343b6b6b82ba3f59b6cce9ab7647f16529cb4d`; referência documental de execução `9ca9ef025a3346471072e77f4d6f14670b59330a`; [encerramento](https://github.com/alvesph/clubefa/pull/19#issuecomment-8133618912). P03-005 ainda não iniciada.

Checkpoint 31/12: **formalização e autorização de merge do PR #25** no candidato `ed440ec71f79d77ecd5b7ee0495197687cb9ceac`; P03-006 aguarda integração e liberação específica. [Tarefa P03-005](P03-005.md), [gates de retorno](../engineering/p03-005-readiness-plan.md), [P03-005UX](P03-005UX.md). Gate 3 aberto e demais gates preservados.

Checkpoint pós-integração 31/12: P03-005 encerrada, main `16e01f9d9b80e02f3bf67735a645963a513fc5d7`. Próxima ação: aprovar plano P03-006 e executar exclusivamente no escopo sintético. P03-007 em diante bloqueadas; Gate 3 aberto.
