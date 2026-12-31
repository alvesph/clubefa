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


## 6. Fluxo multiagente — direção de PH em 26/12/2026
- ChatGPT: requisitos, decisões, roteiro, critérios de saída e documentação canônica. Codex: código de aplicação, correções, diagnóstico de falhas e testes direcionados; evitar bateria extensiva delegável. Copilot: QA independente, testes extensivos/evidências e gate final. Claude: revisão independente somente leitura ao final de cada tarefa/fluxo completo, facultativa quando disponível; não modifica código, branches ou documentos. PH autoriza mudanças de critérios, integração e merge.
- Branch de implementação `feat/*` ou `fix/*` segue fluxo para main. Validação `copilot/<task-id>-validation-<rodada>` parte do SHA de implementação indicado; PR de validação aponta EXCLUSIVAMENTE para a branch de implementação, nunca main. Se não houver alterações, relatório no PR principal; não criar commit artificial. Test harness só muda se explicitamente escopado. Copilot não corrige runtime; reporta reprodução ao Codex. Sem alteração da documentação canônica por agentes de código.
- Nunca editar simultaneamente a mesma branch/worktree ou compartilhar laboratório mutável sem coordenação. Handoff identifica task, branch/base, SHA código testado, SHA docs, comandos/resultados reais, falhas, riscos e autorização. Não repetir integralmente testes confiáveis para mesmo SHA/ambiente; mudança relevante exige revalidação dirigida e gate final no candidato integrado.
- Claude classifica achados por risco, evidência, impacto e critério afetado ao final do fluxo; opcional, não bloqueia por indisponibilidade. Não acionar a cada alteração menor nem repetir review integral sem alteração relevante. Melhorias não impeditivas vão ao backlog. Consolidar achados uma vez; novos bloqueadores precisam de falha concreta. Gate finito, com aceite PH; nenhum agente pode remover exigências ou transformar adiamento em correção.
- Caso atual: P03-004 e P03-004A encerradas no escopo isolado; [PR #19 integrado](https://github.com/alvesph/clubefa/pull/19#issuecomment-8133618912), main `98343b6b6b82ba3f59b6cce9ab7647f16529cb4d`. A próxima ação é implementar P03-005 no laboratório sintético conforme [plano de prontidão, seções 7–9](p03-005-readiness-plan.md). PH aprovou em 28/12/2026 D01–D07 após receber o relatório de análise e D08 após prova impeditiva D01/D06 no PR #25 draft; em 29/12/2026 aprovou D09 e continuidade após o incremento 4aaecba. Completar validações residuais sem repetir gates não afetados. Continuar branch feat/fan-registration, testes dirigidos e gate final pelo Copilot. Cadastro real e merge de código continuam bloqueados até aceite e autorização específicos. Não repetir gates anteriores sem impacto.

## 7. Execução local com recursos limitados
Antes de gate pesado, verificar memória/swap e serviços ativos; serializar builds e ensaios; readiness real antes de restore. Não parar laboratórios de PH/desenvolvimento sem aprovação e não remover volumes persistentes. Se script autorizado tiver cleanup de projeto descartável exclusivo, informar previamente. Se falha ambiental, registrar diagnóstico e repetir somente trecho afetado no SHA congelado. Preservar worktrees sujas, consultar SHA documental em checkout independente.

## 8. Checkpoint 31/12/2026 — P03-005
Candidato `ed440ec71f79d77ecd5b7ee0495197687cb9ceac` (PR #25) validado tecnicamente conforme relatório Copilot e parecer final Claude favorável condicionado. PH aceitou funcionalidade e acessibilidade (quatro verificações manuais), não a estética definitiva. Próxima ação exclusiva: formalizar e obter autorização de integração, sem reexecutar gates já comprovados. P03-006 permanece bloqueada até merge e liberação específica. [Tarefa](../tasks/P03-005.md), [limites](p03-005-readiness-plan.md), [UX futura](../tasks/P03-005UX.md). Sem cadastro real, deploy ou habilitação de persistência fora do laboratório.

## 9. Checkpoint pós-integração — P03-006
P03-005 [encerrada](https://github.com/alvesph/clubefa/pull/25#issuecomment-8256461659) no escopo sintético, main `16e01f9d9b80e02f3bf67735a645963a513fc5d7`; P03-006 liberada para planejamento, implementação condicionada ao aceite e merge do [plano](../tasks/P03-006.md). Branch `feat/club-discovery-inclusion`, uma tarefa/PR draft para main; Copilot valida candidato em `copilot/p03-006-validation`, Claude revisão somente leitura ao final. Não habilitar revisão de operador fora de ensaio antes dos gates A03/A05; sem claim/roles/deploy. Registrar SHA documental aprovado. Não repetir gates prévios sem impacto; validar regressões afetadas e gate final.
