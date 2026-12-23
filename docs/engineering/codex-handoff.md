# Handoff ChatGPT → Codex (VS Code)
Direção aceita por PH: ChatGPT planeja/documenta; Codex implementa. Sem geração de produção de código neste ambiente. Ver [status](../../PROJECT_STATUS.md), [branches](branch-workflow.md) e [tarefas](../tasks/README.md).

## 1. Abrir a árvore de trabalho correta
No terminal do clone ClubeFã, conferir trabalho local antes de mudar branch.
```bash
git status --short
git fetch origin --prune
git branch -a
```
Se já estiver na branch correta, não resetar/sobrescrever trabalho. Para a fase 2, usar feat/web-foundation existente e PR #4; não criar scaffold duplicado nem partir de main vazia. Antes de começar, integrar atualizações apenas por fluxo Git seguro (ex. pull --ff-only quando limpo). 

Enquanto PR #3 estiver aberto, a documentação atual está em origin/docs/mobile-navigation-memorial; após revisão e merge autorizado, usar origin/docs/ai. Não usar docs/ai desatualizada silenciosamente e não mesclar uma na outra sem PR/review. Para consultar a revisão de documentação acordada, criar worktree destacada numa pasta irmã:
```bash
git fetch origin --prune
# Defina DOCS_REF para o SHA aprovado no PR documental (ou origin/docs/ai após merge).
git worktree add --detach ../clubefa-docs "$DOCS_REF"
git -C ../clubefa-docs rev-parse HEAD
```
Definir DOCS_REF explicitamente antes do comando. Se a pasta já existe, verificar status e trocar revisão somente quando limpo, sem recursivamente remover pasta. Abrir app no VS Code; adicionar pasta documental à workspace local opcional, não versionar configuração com caminhos pessoais. O agente deve conseguir ler os dois checkouts; se não conseguir, solicitar acesso e não inventar requisitos. Não pressupor descoberta automática de AGENTS/skills fora do projeto: instruir leitura explícita.

## 2. Ordem de leitura ao iniciar uma nova sessão
1. Ler AGENTS.md do código, estado Git e README de setup.
2. Ler ../clubefa-docs/AGENTS.md, PROJECT_STATUS.md, GLOSSARY.md e docs/roadmap/implementation.md; verificar SHA e gate.
3. Ler docs/tasks/README.md e a tarefa indicada, apenas ADRs/specs/skills relevantes citados; conferir status e dependências.
4. Apresentar plano curto, files/modules previstos, riscos e dúvidas; se decisão pendente (auth, ORM, segurança, semântica UX) pedir aceite. Não executar tarefas bloqueadas nem mudar stack/design silenciosamente.
5. Implementar incrementalmente, rodar checks reais conforme task, reportar diffs, evidências e limitações. Não alterar documentação canônica pela branch de código; propor ADR/ajuste aqui por PR documental.

## 3. Prompt de entrada para Codex — copiar com Task ID
```text
Estamos no projeto ClubeFã. Você implementará SOMENTE a tarefa P02-001.
Leia AGENTS.md e README do código, ../clubefa-docs/AGENTS.md,
PROJECT_STATUS.md, GLOSSARY.md e docs/tasks/README.md na worktree documental.
Leia a spec e skills referenciadas pela tarefa. Confirme SHA documental,
branch de código e pré-condições. Não avançar fase nem inventar requisitos.
Preserve o scaffold existente e os limites de módulos; não mesclar docs/ai
em main. Informe plano e bloqueios, execute a tarefa localmente, rode os
testes aplicáveis e apresente resultados reais e riscos. Não faça merge
ou deploy sem autorização de PH. Se algum gate não puder ser verificado,
declare pendente e não marque como aprovado.
```
Trocar o ID somente quando PH autorizar nova tarefa; durante P02-001 não abrir fase 3.

## 4. Final de sessão
Reportar taskId, código base/branch/commit, SHA docs, implementação realizada, lista de arquivos, comandos (passou/falhou/não executado) e evidências, mudanças de contrato/schema, regressões/risco, rollback e próximo passo. Não alegar cobertura, execução, branch remota ou deploy sem verificar. PR aponta task e rev documental; ChatGPT atualiza PROJECT_STATUS/task control via PR docs após receber evidências/aceite. O agente seguinte retoma do relatório e do estado real, não da memória de chat. Regra de PRs: código e docs independentes.

## 5. Evidências e aceite visual
Ao finalizar, publicar relatório como comentário no PR de código e comunicar link. ChatGPT mantém índice em docs/reports/README.md e status por PR documental; não duplicar logs sensíveis. Para toda tarefa com UI, disponibilizar ambiente local sem expor publicamente, URLs, dados fictícios, comandos de operação preservando volumes e roteiro manual Light/Dracula, responsividade e acessibilidade. PH valida antes de fechar. Se teste não realizado, registrar como pendente. Não transformar aceite visual em permissão de merge.
