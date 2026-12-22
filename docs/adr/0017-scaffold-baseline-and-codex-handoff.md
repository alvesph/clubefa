# ADR 0017 — Baseline do scaffold e divisão de trabalho
Data: 2026-12-22. Estado: divisão de trabalho aceita por PH; baseline técnico existente em revisão no PR #4, gate 2 pendente. Não criar código neste ADR.

## Contexto
ADR 0001 citava pnpm e versões como candidatos. Scaffold existente em feat/web-foundation usa npm workspaces com lockfile, Node 24, npm 11, Next.js/NestJS/React/TS e Storybook, PostgreSQL 17 local, Docker Compose. Testes locais reportados e gate Docker pendente. Criar novo projeto ou migrar gerenciador agora desperdiça trabalho.

## Direção
Reaproveitar PR #4 e npm workspaces/lockfile existentes como baseline de continuidade do scaffold, em vez de recriá-lo com pnpm. Versões reais são as de package manifests/lockfile no PR correspondente (snapshot a07a79ae6193f3e18efb94d79a2e08c17b5719b3: Node 24, npm 11.21.3, TS 5.9.3, Storybook 11.1.0). Não tratar tag de projeto como release. ADR 0001 pnpm é recomendação histórica substituída para a fase 2; alteração posterior somente com ADR, justificativa e compatibilidade. Nenhuma migração, auth, ORM, provider, RLS, hosting ou toolchain adicional aprovados por este ADR. Verificar versões/segurança antes de produção.
 
PH definiu: ChatGPT exclusivamente planejamento/documentação, Codex via VS Code implementação/testes; status/task/skills/ADRs em docs/ai, código e config necessários em main/branches de código, PRs separados e SHA rastreável. Não mesclar branches entre si. Não iniciar fase 3 até gate 2 e autorização de PH. Ver [handoff](../engineering/codex-handoff.md), [status](../../PROJECT_STATUS.md) e [tasks](../tasks/README.md).
