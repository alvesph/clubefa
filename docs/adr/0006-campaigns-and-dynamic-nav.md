# ADR 0006 — Campanhas por modelo e aba Eventos condicional
Data: 2026-12-22. Status: direção visual/produto aceita por PH; implementação detalhada proposta.

## Contexto
A aba Eventos não deve existir para clubes sem experiências participativas. A Agenda permanece a fonte de consulta temporal, não um catálogo interativo. Clubes precisam configurar campanhas sem gerar telas/código próprios.

## Decisão
Substitui a regra de cinco destinos fixos de ADR 0004: quatro fixos (Início, Agenda, Memorial, Elenco), Eventos como quinto apenas se o backend indicar campanha publicada e visível para o clube. Múltiplas campanhas compartilham a aba, resultado/arquivo seguem acessíveis via links publicados. Eventos comuns da Agenda não ativam. Catálogo de templates controlado e versionado pela plataforma, instanciação self-service pelo clube; primeiro concurso de uniformes, outros tipos futuros. Editor/submissão web, seleção painel clube, votação exclusivamente app, resultado publicado. Navegação contextual/tema/reuso de componentes inalterados.

## Alternativas e consequências
Aba vazia permanente rejeitada; navegação condicional requer atualização de estado, acessibilidade 4/5 itens, cache por tenant e fallback quando campanha encerra. Templates arbitrários ou código remoto rejeitados; novos tipos exigem recurso suportado na plataforma/cliente. Configuração e status por backend não substituem autorização. Definir regra de fases/votos/entitlement, antifraude e direitos de arte antes de implementação.

Referências: [Eventos](../product/campaigns.md), [motor de campanhas](../architecture/campaign-engine.md), [shell](../design/mobile-shell.md).
