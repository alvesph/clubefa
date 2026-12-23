---
name: quality-review
description: "Testar e revisar qualidade do ClubeFã: critérios de aceite, testes funcionais, acessibilidade, segurança, regressões web/mobile e PR."
---

# quality-review

Leia docs/engineering/quality.md e spec/ADRs aplicáveis. Derive casos positivos, negativos e concorrentes; use dois tenants, membro ativo/expirado e visitante. Revise UI em light/dark e estados de erro/vazio/loading; confira acessibilidade e contraste sem depender só de cor. Valide links, contratos, builds e testes reais existentes. Não alegar sucesso de checks não rodados. Classifique achados por impacto com evidência e formas de reproduzir; exigir correção de bloqueadores antes de merge.

Ao trabalhar em navegação mobile ou Memorial, consultar docs/design/mobile-shell.md e docs/product/memorial.md. Preservar shell, busca única, viewer acessível e classificação/proveniência/autorizações; não duplicar componentes, dados ou registros.

Ao trabalhar no Elenco, ler docs/product/squad.md e docs/architecture/people-affiliations.md. Preservar lista vertical e shell, identidade estável, vínculo temporal por clube/equipe, governança e testes cross-tenant; perfil avançado/estatísticas são futuros.

Para Eventos, ler docs/product/campaigns.md e docs/architecture/campaign-engine.md. Quatro abas fixas + Eventos apenas por campanha visível (ADR 0006). Usar templates controlados, autorização e fases no servidor; submissão web, finalistas admin, voto final app. Não inventar tipos/regras, SDKs ou permissões; testar estado 4/5, expiração e isolamento.

Para Analytics e delegação, testar mesmo ator em dois clubes, revogação, convites, escalada, isolamento de métricas/denúncias, dedupe, coortes, filtros e estados, sem alegar testes não executados.

ADR 0008: testar duas navegações sem sobreposição, retorno/foco/scroll, ausência de principal, interesses não contam torcida, filtrar público/privado em dois clubes, match dedup, palpite após início/correção e alertas opt-in.

ADR 0009: testar estado manual, cobertura/atraso/correção, identidade e dedup, orientação espacial e limites, seleção de atleta atualizando painel/camada, acessibilidade, sem PNG solto, sem dados ausentes como zero.

ADR 0010: DS stories em temas, viewport, teclado, a11y, motion reduzido, estado/retry sem duplicação, contraste real, teste Free/Premium e cross-tenant, sponsor expiração e ausência sem espaço vazio. Compose somente branch de código; reportar checks executados.

## ADRs 0011/0012
Ver docs/architecture/modular-platform.md e docs/engineering/versioning-and-rollback.md. Testar habilitado/desabilitado, dependência ausente, cliente antigo, deep link, entitlement/role, isolamento, dados preservados, migrations/rollback; catálogo/claim concorrente e MFA/revogação quando aplicável.

## ADRs 0013–0015
Ler docs/engineering/testing-strategy.md e backup-and-recovery.md (docs/engineering), docs/design/transversal-states.md. Config/health/Compose, OTel on test/off default, falha export, no PII, scan/SBOM por release, backup/restore antes piloto e estados UI testados.
