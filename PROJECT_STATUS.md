# ClubeFã — estado do projeto
Snapshot documental: 23/12/2026. Responsável pelo aceite: PH. Este arquivo é checkpoint de passagem de contexto, não substitui requisitos, ADRs e evidências dos PRs. Atualizar ao encerrar cada tarefa/gate, por PR apenas documental.

## Divisão de trabalho aprovada
- ChatGPT neste ambiente: produto, design, arquitetura, ADRs, skills, backlog, critérios, revisão de decisões. Não produzir código da aplicação, Dockerfiles, migrations, pipelines ou deploy daqui em diante.
- Codex no VS Code: implementar uma tarefa aprovada por vez na branch de código, validar localmente e relatar evidências, propondo mudanças em vez de inventar regras. PH decide gates e merges.
- `docs/ai`: documentação canônica após merge autorizado. PR documental aberto pode ser lido por SHA explícito autorizado; nunca mesclar base documental na main.

## Checkpoint real
| Fase | Estado | Evidências / pendência |
|---|---|---|
| 0 Produto e docs | direção aprovada | [PR #3](https://github.com/alvesph/clubefa/pull/3): mesclado exclusivamente em docs/ai no commit c617e0335ce900804ab2cbf659b55196b7c60baa |
| 1 Design System | fundação revisada e visual aceito por PH | 23 stories, Light/Dracula, responsividade, contraste, foco e zoom validados conforme relatório; PH confirmou teste com leitor de tela, sem detalhamento de casos; logo/punho definitivos pendentes, placeholders autorizados |
| 2 Web Foundation | concluída e integrada na main | [PR #4](https://github.com/alvesph/clubefa/pull/4), código 0254b39834dc2308db0260ad75f351b6d1c14411; [P02-001](https://github.com/alvesph/clubefa/pull/4#issuecomment-7972779921) e [P02-002](https://github.com/alvesph/clubefa/pull/4#issuecomment-7978300879), [ambiente local](https://github.com/alvesph/clubefa/pull/4#issuecomment-7978504563). 8/8 testes, Compose real, lint/typecheck/build, 276 combinações de stories e 12 web; CI mínimo decidido, sem pipeline. PH confirmou visual e leitor de tela em 23/12, sem relatório detalhado do teste manual. Não implica certificação de acessibilidade. Merge de código autorizado e confirmado em main (aaafcae5b27a21d8c5e7c144b29faf625fd25628); [relatório de integração](https://github.com/alvesph/clubefa/pull/4#issuecomment-7978848030). Sem release, tag ou deploy. |
| 3 Identidade / tenancy | backlog preparado, NÃO liberado para código | decisão auth/migrations/isolamento e requisitos de piloto conforme P03-000, mais liberação explícita da fatia |
| 4–12 | planejadas | seguir roadmap; não implementar antecipadamente |

## Próxima ação no VS Code
P03-000 é a próxima atividade, exclusivamente documental. Antes de P03-001, resolver decisões e aprovar a fatia. A fundação está na main. Nova branch de código parte da main atualizada somente após autorização específica. Ler [handoff](docs/engineering/codex-handoff.md), [tarefas](docs/tasks/README.md) e [roadmap](docs/roadmap/implementation.md). Não criar release/tag nem interpretar esse aceite anterior como autorização para novos merges.

## Decisões a fechar
- Scaffold: npm workspaces + Node 24, npm 11 e versões do lockfile existentes no PR #4; recomendação pnpm antiga não é decisão executável. Ver ADR 0017.
- Fase 3: Keycloak self-hosted escolhido por PH (ADR 0018 em revisão); confirmar backend (NestJS existente vs Go), sessão e MFA, mecanismo dev/test sem bypass público, entrega de e-mail, ferramenta de migrations, política de isolamento PostgreSQL/RLS, procedimentos de operador/revisão, política de recuperação/transferência. Nenhuma escolha de ORM, versão de imagem ou configuração de produção implicitamente aprovada.
- Antes de dados reais/piloto: fontes/licenças, evidência, idade/consentimento, direitos e retenção, termos/privacidade, hardening/backup/restore, custos e regras de publicação. Não declarar conformidade jurídica.

## Relatórios de execução
[Índice de evidências](docs/reports/README.md). Para tarefas de UI, ambiente local e URLs, checklist manual e aceite de PH antes de fechar. Para PRs de código, política aprovada: typecheck, lint, testes e build em CI quando implementada, Compose local obrigatório com evidências; pipeline não criado nesta etapa.

## Registro para próximo agente
Em cada PR: taskId, SHA documental usado, base/branch de código, status, decisão/pendências, arquivos afetados, comandos e resultados reais, riscos/rollback e próxima tarefa. Não colocar segredos, dados pessoais, credenciais ou saídas privadas. Se este snapshot divergir do GitHub ou aprovação posterior de PH, registrar divergência e não marcar gate concluído sem evidência.
