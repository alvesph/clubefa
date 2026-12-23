---
name: product-spec
description: "Planejar requisitos, fluxos e critérios de aceite do ClubeFã. Usar ao detalhar módulos, interações, regras ou histórias de usuário."
---

# product-spec

Leia docs/product/vision.md, docs/product/home-feed.md, docs/product/roles.md, docs/adr/0001-foundation.md e roadmap relevante (caminhos partindo da raiz). Identifique ator, canal, tenant, objetivo, fluxo feliz, estados alternativos, permissões, critérios de aceite e dependências. Separe aprovado, proposta e pergunta pendente. Não transforme rascunhos, mockups ou dados fictícios em fatos. Não antecipar módulos nem mudar menu ou semântica dos cartões sem aprovação. Entregue spec testável e atualização de decisão quando aprovada.

Para Agenda, ler docs/product/agenda.md; distinguir calendário de participação em Eventos e status editorial de esportivo; critérios para cadastro manual e dados externos.

Ao trabalhar em navegação mobile ou Memorial, consultar docs/design/mobile-shell.md e docs/product/memorial.md. Preservar shell, busca única, viewer acessível e classificação/proveniência/autorizações; não duplicar componentes, dados ou registros.

Ao trabalhar no Elenco, ler docs/product/squad.md e docs/architecture/people-affiliations.md. Preservar lista vertical e shell, identidade estável, vínculo temporal por clube/equipe, governança e testes cross-tenant; perfil avançado/estatísticas são futuros.

Para Eventos, ler docs/product/campaigns.md e docs/architecture/campaign-engine.md. Quatro abas fixas + Eventos apenas por campanha visível (ADR 0006). Usar templates controlados, autorização e fases no servidor; submissão web, finalistas admin, voto final app. Não inventar tipos/regras, SDKs ou permissões; testar estado 4/5, expiração e isolamento.

Para Analytics e níveis de acesso, ler docs/product/analytics.md e docs/product/roles.md; manter métricas com definições, escopos, regras de privacidade e papéis predefinidos, pendências explícitas.

Explorar é descoberta pública transversal, sem portal jornalístico; leia docs/product/explore.md e ADR 0008. Manter torcida/interesse/acompanhamento/associação distintos, regra de palpites sem dinheiro e pendências explícitas.

ADR 0009: MVP manual sem API; priorizar placar oportuno após base e análise interativa pós-jogo como etapa posterior. Validar cobertura, licenças, custo, regras e flags antes de implementar; nenhum preço premium ou fornecedor aprovado.

ADR 0010: planos Free/Premium de clube, métricas básicas úteis, segurança inclusiva, publicidade/parcerias diretas identificadas. Limites e preços pendentes, sem adtech/cobrança/MVP real. Validar escopo e critérios em docs/product/monetization.md.

## ADRs 0011/0012
Especificar escopo/eligibilidade, dependências, inputs/outputs, ownership, toggles, entitlement/role e fallback; catálogo/inclusão/gestão oficial separados de identidade de usuário. Futuro amador/consulados apenas em notas. Ler docs/product/onboarding-and-club-registry.md e docs/architecture/modular-platform.md.

## ADRs 0013–0015
API comercial, expansão gerenciada e stack observabilidade são futuro; dados licenciados, planos sem preço, não antecipar módulo. Ler docs/architecture/public-api.md e docs/architecture/infrastructure.md.

Usar PROJECT_STATUS.md, GLOSSARY.md e docs/tasks/TEMPLATE.md; manter tarefa com critérios verificáveis, exclusões, dependências e gate explícito. Não tratar proposta como aceite.
