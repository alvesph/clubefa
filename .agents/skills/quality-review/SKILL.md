---
name: quality-review
description: "Testar e revisar qualidade do ClubeFã: critérios de aceite, testes funcionais, acessibilidade, segurança, regressões web/mobile e PR."
---

# quality-review

Leia docs/engineering/quality.md e spec/ADRs aplicáveis. Derive casos positivos, negativos e concorrentes; use dois tenants, membro ativo/expirado e visitante. Revise UI em light/dark e estados de erro/vazio/loading; confira acessibilidade e contraste sem depender só de cor. Valide links, contratos, builds e testes reais existentes. Não alegar sucesso de checks não rodados. Classifique achados por impacto com evidência e formas de reproduzir; exigir correção de bloqueadores antes de merge.

Ao trabalhar em navegação mobile ou Memorial, consultar docs/design/mobile-shell.md e docs/product/memorial.md. Preservar shell, busca única, viewer acessível e classificação/proveniência/autorizações; não duplicar componentes, dados ou registros.

Ao trabalhar no Elenco, ler docs/product/squad.md e docs/architecture/people-affiliations.md. Preservar lista vertical e shell, identidade estável, vínculo temporal por clube/equipe, governança e testes cross-tenant; perfil avançado/estatísticas são futuros.
