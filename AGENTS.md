# ClubeFã — entrada mínima para agentes

A fonte canônica de produto, arquitetura, Design System, roadmap, ADRs e skills está em `origin/docs/ai`, separada da aplicação. Antes de modificar código, consulte o AGENTS.md completo e o workflow em `docs/engineering/branch-workflow.md` daquela branch.

## Como consultar localmente
```bash
git fetch origin refs/heads/docs/ai:refs/remotes/origin/docs/ai
git worktree add --detach ../clubefa-docs origin/docs/ai
```
Se a worktree já existe, verifique que está limpa e atualize via `git -C ../clubefa-docs switch --detach origin/docs/ai` após fetch. Leia `../clubefa-docs/AGENTS.md` e os SKILL.md/docs pertinentes explicitamente. Alternativa: leitura da branch via GitHub. Se a documentação estiver inacessível, não invente regras de produto/UX; solicite acesso.

## Branches
- Código: feat/*, fix/*, refactor/*, chore/* a partir de main; PR para main.
- Docs: docs/* a partir de docs/ai; PR para docs/ai. Nunca mesclar docs/ai em main.
- Registre o SHA de docs/ai consultado no PR de código.
- Na main, preserve apenas código e arquivos necessários para build, teste, execução, infraestrutura e manutenção. Não copiar docs/, .agents/, assets/references/ ou instruções AGENTS.md aninhadas. Tokens e assets usados em runtime fazem parte da aplicação.
- Sem merge/deploy não autorizado. Respeite as decisões aprovadas da base documental.
