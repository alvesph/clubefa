# ADR 0003 — Separação da aplicação e documentação de IA
Data: 2026-12-22. Status: aceito por PH.

## Contexto
Precisamos manter produto, ADRs, Design System e skills disponíveis para agentes sem integrá-los ao branch da aplicação.

## Decisão
Main contém a aplicação e arquivos essenciais (build/tests/CI/infra, README e AGENTS mínimo). Docs/ai é branch documental permanente. Alterações documentais e de código têm PRs separados para suas respectivas bases. Consultar docs/ai por worktree/connector e registrar SHA no PR. See [workflow](../engineering/branch-workflow.md).

## Consequências
Produto e código podem evoluir independentemente; o agente não encontra automaticamente as skills em main. É obrigatório disponibilizar e ler a base documental antes de implementar. Controle de paths e revisão reduzem risco de merge incorreto, mas CI precisa ser obrigatório para bloquear merge. Não implica deploy, proteção ativa ou merge automático.
