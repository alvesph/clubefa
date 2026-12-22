# ClubeFã — estado do projeto
Snapshot documental: 22/12/2026. Responsável pelo aceite: PH. Este arquivo é checkpoint de passagem de contexto, não substitui requisitos, ADRs e evidências dos PRs. Atualizar ao encerrar cada tarefa/gate, por PR apenas documental.

## Divisão de trabalho aprovada
- ChatGPT neste ambiente: produto, design, arquitetura, ADRs, skills, backlog, critérios, revisão de decisões. Não produzir código da aplicação, Dockerfiles, migrations, pipelines ou deploy daqui em diante.
- Codex no VS Code: implementar uma tarefa aprovada por vez na branch de código, validar localmente e relatar evidências, propondo mudanças em vez de inventar regras. PH decide gates e merges.
- `docs/ai`: documentação canônica após merge autorizado. PR documental aberto pode ser lido por SHA explícito autorizado; nunca mesclar base documental na main.

## Checkpoint real
| Fase | Estado | Evidências / pendência |
|---|---|---|
| 0 Produto e docs | direção aprovada, consolidação em revisão | [PR #3](https://github.com/alvesph/clubefa/pull/3) aberto, docs/ai ainda não atualizado por merge |
| 1 Design System | especificação consolidada | catálogo inicial no PR #4; revisão manual Storybook/contraste/teclado/leitor/zoom, logo/punho licenciado pendem |
| 2 Web Foundation | implementação inicial existente, gate NÃO concluído | [PR #4](https://github.com/alvesph/clubefa/pull/4) draft, head registrado a07a79ae6193f3e18efb94d79a2e08c17b5719b3; 8/8 com PostgreSQL local fora de Docker, teste de persistência/restart DB, Chromium 320/390/768/1440, typecheck/lint/build relatados. Docker Engine não disponível no executor anterior; script descartável criado mas não executado no Docker. Revisão manual de acessibilidade, stories restantes e check CI mínimos também pendentes. |
| 3 Identidade / tenancy | backlog preparado, NÃO liberado para código | aprovação do gate 2, decisão auth/migrations/isolamento e requisitos de piloto conforme P03-000 |
| 4–12 | planejadas | seguir roadmap; não implementar antecipadamente |

## Próxima ação no VS Code
P02-001 (validação Docker), seguido de P02-002 (validação DS/Storybook e gate). Ler [handoff](docs/engineering/codex-handoff.md), [índice de tarefas](docs/tasks/README.md) e [roadmap](docs/roadmap/implementation.md). Não confundir aprovação de planejamento com liberação de fase 3. Estado de PR confirmado nesta atualização: #3 aberto e #4 aberto draft; nenhum merge solicitado. Não criar release/tag.

## Decisões a fechar
- Scaffold: npm workspaces + Node 24, npm 11 e versões do lockfile existentes no PR #4; recomendação pnpm antiga não é decisão executável. Ver ADR 0017.
- Fase 3: biblioteca/provedor de identidade, sessão e MFA, mecanismo dev/test sem bypass público, entrega de e-mail, ferramenta de migrations, política de isolamento PostgreSQL/RLS, procedimentos de operador/revisão, política de recuperação/transferência. Nenhuma escolha de fornecedor/ORM implicitamente aprovada.
- Antes de dados reais/piloto: fontes/licenças, evidência, idade/consentimento, direitos e retenção, termos/privacidade, hardening/backup/restore, custos e regras de publicação. Não declarar conformidade jurídica.

## Registro para próximo agente
Em cada PR: taskId, SHA documental usado, base/branch de código, status, decisão/pendências, arquivos afetados, comandos e resultados reais, riscos/rollback e próxima tarefa. Não colocar segredos, dados pessoais, credenciais ou saídas privadas. Se este snapshot divergir do GitHub ou aprovação posterior de PH, registrar divergência e não marcar gate concluído sem evidência.
