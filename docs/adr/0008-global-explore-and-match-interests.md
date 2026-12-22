# ADR 0008 — Explorar global, navegação contextual e acompanhamento
Data: 2026-12-22. Status: direção visual/produto aceita por PH; contratos técnicos e regras detalhadas de palpites e ranking propostos.

## Decisão
Adicionar camada global ao app único: Explorar, Jogos, Meu clube, Perfil. Explorar abrange conteúdo público de todos os clubes, inclusive não acompanhados, com preferências contextuais. Preservar navegação do clube (ADR 0004/0006) ao entrar no perfil; uma barra ativa por contexto, retorno explícito, títulos de aba redundantes omitidos visualmente. Meu clube é atalho do principal declarado; opcional escolha sem torcida. Sem nome paralelo Meu Futebol/Para você. Não incluir Seguir no perfil do clube, onde Torcer e Seja sócio permanecem. Distinção ClubSupport, UserInterest, MatchFollow e ClubMembership; interesse/acompanhar nunca contabiliza torcida nem libera associação. Substitui a semântica anterior de ClubFollow como torcida (sem código/migração).

Jogos global consolida resultados e partidas publicados da Agenda, acompanhamento específico ou por clube como interesse, mesmo quando não torce por participantes. Palpites gratuitos individuais, sem apostas ou recompensa financeira. Preparar identidade canônica e apuração de placar final, cutoff validado no servidor e histórico privado; ranking simbólico futuro. Portal jornalístico independente e perfis avançados de atletas não fazem parte deste escopo.

## Consequências
Shell em dois contextos, reutilizar cards e tokens; sem segunda barra, filtro de descoberta mesmo sem interesse. Leitura pública transversal não é acesso ao tenant privado. Atualizar definições de torcida/analytics, visibilidade, testes, instrumentação e roadmap; ordenar por regra simples e versionável antes de ML. Pendente validar regra de sócio sem torcida, ranking, notificação, privacidade, identidade canônica, cutoff e apuração com mudanças de partida. Sem fornecedor novo, código, merge ou deploy.

[Produto](../product/explore.md) · [Arquitetura](../architecture/explore-and-predictions.md) · [Shell](../design/mobile-shell.md).
