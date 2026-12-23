# ADR 0005 — Elenco e vínculo esportivo
Data: 2026-12-22. Status: direção visual/produto aprovada por PH; entidades/implementação conceituais propostas.

## Decisão
Elenco com jogadores, comissão técnica e equipe de apoio. Lista vertical de um integrante por linha em todas as categorias; agrupamento e filtros, mesmo AppShell, sem header duplicado. PersonListItem e variantes reutilizáveis. Preparar a evolução de perfis individuais independentes do clube e de contas: pessoa estável e vínculo temporal por clube/equipe/temporada. Número/posição associados ao contexto esportivo; carreira continua após transferência; pessoas históricas do Memorial reutilizam identidade confirmada quando possível.

## Consequências
Evitar duplicação por clube e perda de histórico. Exige regras de governança de identidade global, permissão por vínculo/tenant, fonte e mídia autorizadas; não inferir atributos ou criar conta automaticamente. Registro de pessoa não confere permissões. Perfil avançado/estatísticas/reivindicação ficam futuros. Ver [Elenco](../product/squad.md), [modelo de pessoas](../architecture/people-affiliations.md) e [Design System](../design/design-system.md).
