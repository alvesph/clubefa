# ADR 0001 — fundação do ClubeFã
Data: 2026-12-22. Estado: decisões de produto alinhadas; decisões técnicas propostas aguardando revisão de PH.

## Alinhado
Multi-tenant desde o início; web Next.js/React, app único React Native/Expo e API NestJS/TypeScript; Design System antes das telas; light/dark Dracula sem fundos decorativos; branding parametrizado; Memorial; home com publicação oficial e avaliação; punho e cartões como ações específicas; comentar condicionado à associação; restrição contextual. Editor e submissão web; voto popular final app-only. Monetização híbrida como direção, sem preços ou fornecedores confirmados.

## Propostas para aprovação (não executar como decisão final)
- Monorepo (pnpm era candidato histórico, substituído no scaffold existente por npm workspaces conforme ADR 0017), API REST/OpenAPI, monólito modular, Postgres compartilhado e tenant_id/RLS quando adequado.
- Estrutura de packages com tokens e componentes nativos/web separados; primeira paleta numérica candidata em docs/design/tokens.proposed.json.
- Torcida, interesse e acompanhamento separados conforme ADR 0008; uma reação ativa por pessoa/post, revogável; contadores deduplicados.
- OpenTelemetry de forma vendor-neutral, CI com checks e deploy simples.
- Roadmap por fases com aprovação entre elas.

## Pendências antes do código correspondente
- DS: fontes, tokens, ícone do punho vetorial licenciado, breakpoints/contraste, catálogo, nav labels finais, regras de estrelas.
- Modelo de dados e autenticação/SSO, ORM, DB/storage, hospedagem, custos, política de consentimento/moderação, aprovação de materiais públicos, verificação de sócio, leitura de comentários.
- Semântica amarelo versus vermelho numa interação tipo like/dislike, regras de voto/reatividade. Decidir se serão crítica leve/forte ou alternativas específicas por publicação. Não tratar como punição do indivíduo.
- Conceito visual da Agenda aprovado em 22/12/2026; fornecedor, política de sync/override e notificações pendentes, conforme ADR 0002; Memorial e navegação mobile conceitualmente aprovados conforme ADR 0004; Elenco aprovado conceitualmente conforme ADR 0005; perfil avançado e governança a detalhar; Eventos com conceito aprovado conforme ADR 0006; regras de campanha/editor, Torcida, admin e billing a refinar.
- Planos/benefícios, VIP, cobrança, app-only enforcement e antifraude, regras de campanhas.

## Processo
Novo ADR para decisões irreversíveis/relevantes, com contexto, alternativas, decisão, consequências, status (proposed/accepted/superseded), data e responsável. Não guardar segredo ou dado pessoal neste documento.

## Complementos posteriores
ADRs 0011 e 0012 definem direção de cadastro/catalogação verificada, modularidade integral e política de versões/rollback. Mecanismos de auth, persistência, config e release ainda dependem dos gates específicos; sem antecipar implementação ou infraestrutura.

## ADRs 0013–0015
Infraestrutura em estágios (Compose self-hosted antes de serviços gerenciados), OpenTelemetry-first com exporters off, API-first com futura API comercial separada, backup/restore e testes. DS especificação consolidada; validação/asset/licenças/Storybook reais no scaffold. Ver ADRs e docs correspondentes.

ADR 0017 registra o scaffold existente e divisão de trabalho. Ver [checkpoint](../../PROJECT_STATUS.md). Mecanismos de identidade/ORM/RLS pendem de P03-000.
