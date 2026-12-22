# Estratégia de branches e fluxo de trabalho

Status: organização aprovada por PH em 22/12/2026.

## Branches permanentes
- `main`: aplicação, arquivos essenciais de build/teste/CI, configurações e infraestrutura, migrations, README técnico curto e um AGENTS.md mínimo de roteamento. Não recebe a base de conhecimento da IA.
- `docs/ai`: fonte canônica de produto, Design System, ADRs, skills, AGENTS.md completo, roadmap e referências de mockup autorizadas. Não contém código da aplicação.

Branches temporárias:
- `docs/<tema>` partem de `docs/ai` e abrem PR **para docs/ai**.
- `feat/<tema>`, `fix/<tema>`, `refactor/<tema>`, `chore/<tema>` partem de `main` e abrem PR **para main**.
- Jamais mesclar `docs/ai` em `main`, nem `main` em `docs/ai`. Se mudar uma decisão técnica/visual, atualizar docs por PR separado; relacionar os PRs/commits. Não manter cópia da base textual dentro dos apps.

## Agentes: duas árvores de trabalho
Em um clone normal (terminal na raiz da aplicação):
```bash
git fetch origin refs/heads/docs/ai:refs/remotes/origin/docs/ai
git worktree add --detach ../clubefa-docs origin/docs/ai
git -C ../clubefa-docs rev-parse HEAD
```
Se a worktree já existe, não sobrescrever mudanças locais; verificar `git -C ../clubefa-docs status --short` e atualizar o checkout destacado somente quando limpo:
```bash
git fetch origin refs/heads/docs/ai:refs/remotes/origin/docs/ai
git -C ../clubefa-docs switch --detach origin/docs/ai
```
Ler primeiro `../clubefa-docs/AGENTS.md`, docs/ADRs e skills pertinentes. A worktree é somente consulta por convenção, não por permissão do sistema. Se não for possível obter a branch, solicitar acesso/arquivos ao usuário antes de implementar; não inventar regras. O agente pode usar leitura do GitHub no lugar da worktree e registrar o commit documental consultado. Não assumir descoberta automática de skills da outra árvore; carregar explicitamente pelo caminho/URL. Em PR de código, registrar SHA documental usado para permitir rastreabilidade. Não modificar essa worktree de consulta; para editar documentação, criar branch documental dedicada num checkout apropriado.

## Controle de escopo
PR para main: diff deve excluir docs/, .agents/ e assets/references/; AGENTS.md mínimo da raiz permitido. CI proposto/fornecido no PR de bootstrap para verificar caminhos no diff. É uma proteção complementar: configurar check como obrigatório e exigir review no GitHub para efetivamente bloquear merge; configuração de branch protection/rulesets é ação separada. PR de docs: revisar que não inclui apps/, packages/, código executável, build/deploy ou segredos. Material de design e dados públicos precisam de uso autorizado; não versionar materiais privados.
 
## Exceções
README de setup, configuração de CI, testes, migrations e scripts operacionais acompanham código porque são necessários para desenvolvimento/execução reproduzível; documentação de produto e regras extensivas de IA ficam em docs/ai. Tokens executáveis e ativos efetivamente usados pela UI ficam na main, alinhados com especificação versionada em docs/ai. Não fazer deploy nem merge sem aprovação.

## Web-first
ADR 0010: compose/Dockerfiles, stories, tokens executáveis, testes/README técnico entram somente na branch feat/web-foundation (ou equivalente) baseada em main. A branch docs/ai contém apenas especificação; consultar via worktree, registrar SHA no PR. Não executar o app a partir de docs/ai nem mesclar documentação na main. Ver docs/engineering/local-development.md.

## Releases
SemVer e tags de aplicação somente sobre commits aprovados de main quando existir código; SHA docs/ai registrado nos PRs e manifesto de release. PRs de módulo são fatias independentes, respeitam contratos, dependências e gates. Não criar tags ou pipeline nesta atualização documental. Ver [versionamento e rollback](versioning-and-rollback.md).

ADR 0017: ChatGPT apenas docs; Codex no VS Code código. Ler [handoff](codex-handoff.md) para worktree documental por SHA, inclusive PR #3 antes de merge autorizado. PR #4 existente precede qualquer novo scaffold.
