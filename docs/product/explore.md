# Explorar, Jogos e Meu clube — ambiente global mobile

Status: direção de produto e composição visual aprovadas por PH em 22/12/2026. Contratos técnicos, política de recomendação e apuração de palpites são propostas a validar antes de código. Ver ADR 0008 e [AppShell](../design/mobile-shell.md).

## Objetivo
A experiência do torcedor não exige entrar em um clube nem declarar torcida para usar o app. Explorar é descoberta transversal de publicações oficiais, jogos/resultados e eventos públicos de todos os clubes, inclusive desconhecidos; não é somente conteúdo dos times de interesse. Sem portal jornalístico independente, scraping, publicação aberta da torcida ou conteúdo de atletas não disponível/autorizado no MVP. Um portal de notícias futuro será domínio separado.

## Navegação global
Quatro destinos: Explorar (compass), Jogos (calendar-days), Meu clube (shield ou escudo oficial do clube principal), Perfil (user-round). Explorar é entrada global padrão proposta, com retorno preservando scroll/filtros. Meu clube abre diretamente a Home do clube principal; se houver múltiplos, usuário escolhe principal e pode trocar; sem torcida declarada, apresentar seleção/descoberta opcional sem exigir Torcer nem criar vínculo automático. Perfil é a conta pessoal, distinto do perfil público do clube. Ao abrir qualquer clube, trocar a barra global pela barra contextual aprovada (Início/Agenda/Memorial/Elenco + Eventos somente se campanha visível). Nunca duas barras simultâneas; retornar pelo cabeçalho/voltar nativo ao contexto global anterior. Não repetir título de aba óbvio no cabeçalho/corpo; manter nome acessível e títulos necessários em detalhes.

## Explorar
- AppBar com marca, busca única, notificações conforme fluxo; conteúdo começa após filtros compactos (Tudo, Publicações, Jogos, Eventos como candidatos). Usar cards existentes, autor/clube e vínculo explícitos, data, conteúdo oficial, ações permitidas e menu contextual. Reutilizar post, MatchCard e EventCard; não criar duplicatas ou cards de curtida convencional.
- Fonte de conteúdo exclusivamente itens públicos/publicados e elegíveis. Rascunhos, comentários restritos, campanhas fora de visibilidade e preferências de outros usuários jamais entram. Links abrem registro/clube de origem; ações e elegibilidade continuam validadas no clube do objeto. Sócio de A não comenta em B sem associação válida em B.
- Menu contextual de publicação ou jogo permite sinalizar "Mostrar mais publicações", "Mostrar menos deste clube", "Acompanhar próximos jogos", "Receber alertas de resultados" conforme recursos disponíveis. Preferências reversíveis via Perfil; alertas exigem opt-in independente e permissão de dispositivo, não ficam ligados por padrão. Não confundir interesse editorial com notificações.
- Explorar não terá nomes paralelos “Meu Futebol” ou “Para você”, nem cabeçalho redundante “Explorar”. Descoberta continua mesmo com preferências e clube principal. Primeiro ordenação cronológica com regra simples e versionada para interesses explícitos, atualidade e diversidade; sem ML. Usuário sem histórico tem conteúdo público recente e diversificado, sem CTA obrigatório de clube.

## Torcer, acompanhar e ser sócio
- CTAs do perfil público do clube: Torcer pelo clube (ou estado Torcendo) e Seja sócio (estado conforme vínculo). Não adicionar botão Seguir/Acompanhar clube no cabeçalho. Torcer pelo clube indica apoio declarado e prioriza conteúdo, jogos e resultados desse clube; não equivale à reação Torcer de uma publicação, nem liga alertas automaticamente, nem constitui associação.
- Acompanhar é ação de interesse no ambiente global (um jogo, jogos/resultados de um clube ou conteúdo), não declara torcida. Preferências individuais privadas; não contar interessados como torcedores. Atletas/competições/tipos podem ser incluídos futuramente no modelo quando houver identidade e conteúdo autorizado. Sem perfil social ou feed de atleta agora.
- Sócio é vínculo formal verificado. Contadores separados e sem duplicatas; regra candidata de total = união de torcedores explicitamente declarados e sócios ativos, mantendo coerência com [Papéis](roles.md). Não incluir interesse editorial, acompanhamento nem reação em publicação. Definir exceção de sócio sem torcida explícita antes de implementar.

## Jogos (global)
- Agenda transversal de partidas publicadas, próximos jogos e resultados, com filtros candidatos por período, competição, clube, acompanhados. Ver todos e destacar interesses; acompanhar partida específica independentemente da torcida; também acompanhar jogos/resultados de um clube por preferência. Reusar mesma fonte de verdade da Agenda, links e cards de partidas. Nenhuma promessa de placar ao vivo ou API externa no MVP.
- Acompanhar alterna estado persistido por usuário/partida; exibir no filtro de acompanhados. Lembrete e alertas de alteração/resultado são opt-ins, distintos da marcação. Sem depender de associação ou torcer. Eventos comuns continuam na Agenda, campanhas respeitam ADR 0006.
- Partida duplicada em agendas de clubes deve usar identidade canônica confirmada para acompanhamento/palpite único. Se identidade não confirmada, não juntar por nome/data arbitrariamente; revisar mapeamento.

## Palpites de placar (gratuitos, sem apostas)
- Usuário autenticado pode sugerir placar em jogo elegível, mesmo sem torcer por participantes. UI dois campos inteiros não negativos, confirmação, estado enviado/editável/fechado/apurado, histórico privado no Perfil. Não é placar oficial, não altera partida.
- Regra candidata: um palpite ativo por usuário e partida canônica, editar até início validado pelo servidor (bloqueio quando status em andamento/final, ou cutoff de horário definido; não confiar no relógio cliente). Sem início conhecido, não aceitar até regra segura definida. Concorrência/retry idempotente. Sem apostas, odds, dinheiro, taxa, depósito, recompensa monetária ou vínculo com pagamento/planos. Não bloquear por membership.
- Apurar com resultado final autorizado e versionado, nunca parcial ou inventado; cancelar/adiar/corrigir com política explícita, sem reabrir silenciosamente. Histórico registra previsão e resultado confirmado, acerto de placar exato candidato. Rankings/conquistas simbólicas, pontuação, exposição pública, regras de prorrogação/pênaltis e comportamento de adiamento pendentes; não implementar até decisão.
- Sem revelar palpite individual a staff ou agregados de grupos identificáveis; compartilhamento público futuro somente com preferência explícita.

## Aceite
1. Explorar inclui clubes não acompanhados e funciona sem torcida; todas as publicações visíveis respeitam origem e permissões. Mostrar mais/menos e acompanhamento são reversíveis, não aumentam contadores de torcida.
2. Quatro abas globais, troca para 4/5 contextuais, jamais sobreposição; Meu clube com/sem principal e retorno ao Explorar com estado/foco. Sem título redundante, acessibilidade em light/Dracula.
3. Jogos deduplicados por identidade confirmada, mesmo status/placar da Agenda; acompanhar jogo A×B sem torcer por A/B, opt-in e revogação de alertas.
4. Palpites sem dinheiro, validação e fechamento no servidor, histórico privado, resultado desconhecido/adiado/cancelado/corrigido tratados; impedir alteração ou duplicação concorrente após cutoff.
5. Conteúdo privado não aparece por consulta global, URL/ID adulterado, cache ou busca; ações retomam escopo de objeto/tenant e autorização. Preferências, clube principal e palpites privados por ator. Instrumentar exposição, origem/rankingVersion e eventos de domínio sem PII.
6. Estados loading/vazio/erro/offline, link indisponível, mídia ausente e preferências desabilitadas explicitamente. Sem fake news ou estatísticas de fixtures na produção.

## Wireframe de referência (não normativo)
Global: AppBar → filtros compactos → cards públicos/partidas → [Explorar | Jogos | Meu clube | Perfil].
Clube: AppBar com Voltar → perfil completo na Home ou cabeçalho compacto nas internas → conteúdo → [Início | Agenda | Memorial | Elenco | Eventos?].
Apenas uma barra ativa; rótulo selecionado comunica a aba, títulos funcionais necessários à acessibilidade/ações permanecem. Conceito visual aprovado em chat, não há novo PNG neste commit.

## Central da partida (ADR 0009)
Jogo global ou card no Explorar abre o mesmo detalhe canônico. Placar manual no MVP; prioridade quase em tempo real depois da base, sem API agora. Acompanhar/alertas continuam opt-in e palpites gratuitos; análise pós-jogo posterior com campo interativo e seleção de jogador apenas quando dados/licença permitirem. Retorno ao contexto anterior, sem nova aba inferior. Ver [Central da partida](match-analysis.md).

## Descoberta de estádios (futuro)
Quando Venues estiver ativo, a busca/Explorar pode apresentar locais publicados, sem aba extra. Perfil pessoal poderá exibir FanJourney privado por padrão, sem confundir visita/presença com apoio ou interesse. [ADR 0016](../adr/0016-venues-and-fan-journey.md).
