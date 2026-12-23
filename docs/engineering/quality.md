# Engenharia, qualidade e entrega

## Padrões
TypeScript strict, contratos/schema runtime compartilhados quando úteis, separar regras de domínio e adaptadores. Evitar any e casts não justificados; nomes em inglês e UX pt-BR; migrations versionadas e revisadas; configuração por ambiente; .env.example sem segredo. Adotar dependências mínimas mantidas, lockfile, scripts consistentes. Definir e documentar comandos reais no scaffold antes de normas de CI.

## Testes mínimos por mudança
- Unitários: invariantes e cálculo de estado; API: integração com banco e guards, erros e autorização negativa; E2E: jornada crítica real; UI: testes de componente, tema, estados, acessibilidade e responsividade.
- Casos críticos: tenant A/B; membro expirado; reações duplicadas; não sócio comentando; contadores; autenticação; conteúdo sem imagem; tema e contraste.
- Equipe deve revisar screenshots light/dark e comparar com referência de Home; dados ilustrativos claramente marcados no ambiente demo.
- Verificar build, lint, typecheck, testes unit/integration e, quando aplicável, e2e; CI bloqueia merge se checks configurados falharem. Não ignorar testes para passar pipeline. Reportar o que não pôde ser rodado.
- Não inventar testes executados, endpoints existentes ou cobertura; ferramentas específicas definidas no scaffold.

## PR e Definition of Done
Escopo pequeno, requisito/documento associado, critérios verificáveis, sem print/debug/segredo, sem CSS/cores novos não autorizados, mudanças de contrato/migration explicadas, riscos e estratégia de reversão. Documentos e ADRs atualizados conforme decisão. Para UX, estados, navegação teclado/leitor, contraste e responsividade revisados. Para backend, autorização, validação, logs sem PII e casos negativos revisados. Para infra, impacto de custo e operação. PR aberto para revisão; merge/deploy somente autorizados.

## Gates transversais complementares
[Testing strategy](testing-strategy.md), [backup](backup-and-recovery.md), [estados](../design/transversal-states.md) e ADRs 0013–0015: validar config/secret isolation, Compose health/persistência/restart, OTel ativo em teste e off por default, falha do exporter, ausência de PII, a11y/estados, contratos e isolamento. Scanning/SBOM por release, backup/restore e rollback antes de piloto. Ferramentas e comandos reais a definir no scaffold; sem alegar testes executados.

Gate 2 com evidência específica em [P02-001](../tasks/P02-001.md) e [P02-002](../tasks/P02-002.md). Fase 3 segue tarefas e matriz negativa de autorização. Não declarar teste/aceite não realizado.

## Política de CI mínimo aprovada por PH (23/12/2026)
Nos PRs de código: typecheck, lint, testes e build quando pipeline for criada em fase autorizada; Compose local obrigatório antes do merge, com resultado real no PR. Sem pipeline executável nesta fase. Toda mudança de UI requer ambiente navegável local, URLs, dados fictícios, checklist de revisão manual em Light/Dracula e aceite visual de PH. Teste de leitor e assets devem indicar contexto e limites; não declarar conformidade WCAG a partir de automação ou teste isolado.
