# Início e Mural da Torcida

Status: conceito visual de referência aprovado em 22/12/2026. Dados e imagens do mockup são ilustrativos, não afirmações sobre o clube.

## Estrutura
1. App bar global: marca ClubeFã, navegação global, busca, notificações e perfil conforme fluxos a definir.
2. Identidade em superfície neutra, sem banner grande: ClubCrest (escudo + estrelas dinâmicas opcionais), nome, @slug, cidade/UF. Contadores de torcedores e sócios separados visualmente. CTAs Torcer pelo clube e Seja sócio.
3. Mobile: BottomNavigation persistente Início, Agenda, Memorial, Elenco + Eventos condicional por campanha visível (polegar, safe area, ADR 0006); não duplicar menu sob escudo. Web usa nav responsiva. Torcida é módulo a detalhar; não alterar destinos sem aprovação. Cabeçalho completo somente Home/perfil. Ver docs/design/mobile-shell.md.
4. Próximo jogo (compacto): competição, escudos, equipes, data/hora local, estádio, link à Agenda. Estado sem partida futura explícito. Reutilizar MatchCard e consultar a mesma fonte publicada da [Agenda](agenda.md), não manter calendário paralelo.
5. Mural: posts oficiais e avaliações; filtros ilustrados no mockup não implicam publicação aberta de torcedores. Seções de sócios em destaque serão refinadas separadamente.

## Interações
| Tipo | Conteúdo | Rodapé |
|---|---|---|
| OFFICIAL | Autor oficial, data, texto e/ou imagem | punho Torcer + contador; comentários + contador; compartilhar |
| EVALUATION | Pergunta sobre atuação de jogador/treinador/arbitragem etc.; imagem opcional | cartão amarelo + contador; cartão vermelho + contador; comentários; compartilhar |

Cartões são reações alternativas de avaliação (substituem like/dislike), não ferramenta de denúncia, punição ou moderação. Não aparecem no post comum, não usar polegares, enquetes em barras nem adicionar punho na avaliação. Significado exato de cada cartão deve ser validado antes de publicar o fluxo; amarelo e vermelho tradicionalmente comunicam graus de reprovação. Não forçar uma leitura positiva sem aceite. Sugestão de regra técnica: uma reação ativa por usuário/post, trocar ou retirar sem duplicar; idempotência, transação e contadores derivados. Torcer pelo clube declara vínculo de apoio, distinto de Torcer na postagem e de Acompanhar jogos/interesses no ambiente global. Não adicionar botão Seguir ao perfil. Ver [Explorar](explore.md).

## Comentários
- Usuários sem associação ativa não enviam comentários; a API deve aplicar esta regra ao clube do post no momento de cada escrita.
- Home exibe apenas ícone de comentários e contador, sem botão ou selo “Só para sócios”.
- Ao tocar, mostrar feedback contextual/convite Seja sócio se a ação exigir associação; sócio ativo acessa sua ação permitida.
- Pendente: leitura pública dos comentários ou acesso restrito. Não decidir implicitamente. Recomenda-se leitura pública e escrita exclusiva, mas aguardar PH.
- Moderação e denúncia separadas dos cartões, não revelar dados privados; aplicar limites anti-spam, reportar conteúdo e registrar ações administrativas. Evitar assédio direcionado a jogadores/árbitros; usar avaliações agregadas, sem rankings punitivos individuais.

## Critérios de aceite
- Layout claro e Dracula mantêm mesma hierarquia e estrutura. Sem fundo decorativo.
- Rodapé não contém elementos extra; ícones têm rótulos acessíveis, estado selecionado e feedback.
- Contadores consistentes, usuário não autenticado recebe fluxo de acesso, nenhuma UI inventa partida/conteúdo real.
- Sócio de outro clube, associação expirada e usuário comum não conseguem escrever comentário via API.
- Estados de conteúdo apenas texto, apenas imagem, ambos, vazio, loading, erro, imagem indisponível; mídias com descrição acessível.
- Compartilhamento usa link canônico do post; prévia sem informação privada.

A Home é contexto do clube (ADR 0008); fica acessível por Meu clube ou por cartão/resultado/link no Explorar. Retorno ao contexto global preserva estado, sem barras simultâneas. PostCard reutilizado no Explorar com identidade de origem e autorização de comentário no clube do post.
