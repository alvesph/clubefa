# Roadmap por fases

A ordem é proposta; nenhuma fase de código iniciada. Abrir uma tarefa/PR por fatia vertical, não gerar aplicativo completo de uma vez. Gate de aceite entre fases.

| Fase | Entrega | Gate de aceite |
|---|---|---|
| 0 — Produto e docs | AGENTS, skills, ADR, aprovação de escopo e referência Home | PH revisa documentos; pendências explícitas |
| 1 — Design System | Tokens aprovados, ícones/brand assets, catálogo de primitives e compositions, exemplos light/dark | contraste, responsividade, acessibilidade, UI sem valores avulsos |
| 2 — Scaffold | Monorepo e apps/packages mínimos, gerenciador/libs/versões explicitamente aprovados, CI | build e testes mínimos reais; README de setup |
| 3 — Tenancy/auth | Modelo de clubes/usuário/papéis, autorização, seleção de clube, configuração de marca | teste cross-tenant, fixture dois clubes, sessão e isolamento |
| 4 — Home/Mural | Header, próximo jogo via mock/contrato, conteúdo oficial, avaliações, permissões de comentários, contadores | UI aprovada, reações idempotentes, membro certo, estados completos |
| 5 — Agenda | Definir UX primeiro; partidas passadas/futuras, competição e placar | protótipo aprovado e fonte de dados estabelecida; integração Home |
| 6 — Memorial/Elenco/Torcida | UX e dados por módulo; destaque de sócios consentido | conteúdo autorizado, visibilidade e identidade validadas |
| 7 — Eventos/Uniformes | Editor 2D web, submissão, seleção pelo clube, votação final mobile | regras/antifraude validadas, arquivos moderados |
| 8 — Admin/billing evolutivo | Operação/mídia, associação, planos e cobrança conforme decisões | entitlements auditados, custos e integração revisados |
| 9 — Piloto | Dados validados, telemetria, runbook, backup/restore, QA e aceite do clube | readiness e rollback, privacidade revisada |

Admin/autorização mínima e onboarding precisam existir antes de publicar itens reais; fase 8 é evolução, não adiamento de controle. O cronograma pode evoluir: concluir conceito da Agenda em paralelo à documentação do DS, sem construir uma UX não aprovada.

## Próxima tarefa sugerida
Fase 1: especificar catálogo de tokens/componentes e estados, validar referência Home e ícone do punho, propor layouts da Agenda sem implementar tela. Depois aprovar stack de scaffold. Não iniciar código até pedido/aceite.
