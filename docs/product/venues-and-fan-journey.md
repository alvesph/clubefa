# Estádios e trajetória do torcedor
Direção aceita por PH em 22/12/2026 (ADR 0016). Agenda MVP prevê identidade de estádio; perfil gerenciado e jornada pessoal são evolução posterior, não aumentar escopo do scaffold nem do MVP.

## Venues
Catálogo curado de locais esportivos conhecidos, fonte/identidade canônica, nome/aliases, cidade/UF, país e modalidade/tipo (estádio inicialmente; ginásios e arenas no futuro). Estádio independente de clube: pode receber vários clubes, partidas e eventos, ser gerido por clube, empresa, prefeitura ou outro responsável. Vínculo clube–estádio tem tipo/período/fonte, não implica propriedade ou poder de edição. Agenda manual seleciona catálogo quando disponível, permite local textual/a definir quando não houver correspondência; referência opcional e nome histórico preservado; inclusão/correção por curadoria, nunca autocriação de perfil oficial. Sem API externa no MVP.
 
Futuro: busca/seleção no catálogo, solicitação de inclusão/gestão revisada pela plataforma com evidência institucional e autoridade sobre local, titularidade única, sem duplicatas, MFA e staff escopado ao estádio. Não inferir papel de clube, sede ou clube mandante como dono do local. Perfil exibe identidade, história, imagens autorizadas, endereço público, capacidade com fonte, clubes associados/histórico, agenda publicada, informações de visita, memorial/galeria, contadores de visitas declaradas. Sem dado inventado ou selo vendido; mesma governança do catálogo de clubes adaptada (ADR 0011). Visitas guiadas/museu/eventos comerciais ficam para avaliação futura.

## FanJourney
Conta global tem histórico pessoal privado por padrão, com compartilhamento opt-in de totais ou itens permitidos (revogável). Ações futuras:
- Já estive aqui: autodeclara visita ao estádio; sem GPS, ingresso ou comprovação obrigatória.
- Estive neste jogo: autodeclara presença física em partida canônica realizada (não jogo futuro/cancelado); quando estádio conhecido associa visita e clubes participantes, sem duplicar registros. Se local não conhecido, não inventar visita.
- Assisti ao jogo: acompanhamento autodeclarado, pode ser remoto, sem somar presença física, visita ou clubes vistos presencialmente.
 
Exibir estádios distintos visitados, clubes distintos vistos jogar presencialmente, jogos assistidos/presenciais com rótulo claro e metodologia deduplicada (presença física pode contar como assistido, nunca dobrar o mesmo jogo). Permitir correção/remoção; recalcular projeções a partir das fontes, conservar visita manual ainda válida ao remover presença. Não equivale a torcida, associação, interesse ou verificação de presença. Sem localização precisa, rastreamento ou ranking competitivo no MVP; não expor histórico individual a clubes/operadores de estádio, só agregados autorizados com proteção de privacidade. Mapa, linha do tempo e conquistas pessoais ficam para evolução da feature.

## Navegação
Sem nova aba inferior. Explorar: descoberta/busca de estádio quando ativada; clube: vínculos em seção contextual; Agenda/Jogos: local de partida e link quando perfil disponível; Memorial: estádios históricos vinculados quando validados; Perfil pessoal: trajetória e contadores quando FanJourney ativo. Reusar shell, Card, Avatar, Button/Toggle, EmptyState e estados acessíveis, temas Light/Dracula; exibir nome do estádio como texto quando módulo de perfil desligado. Sem contadores fictícios, expor apenas fonte e estado publicado.

Ver [arquitetura](../architecture/venues-and-fan-journey.md).

## Imagens
Catálogo textual e placeholder até autoria/licença aprovada; estádio público não torna fotografia de terceiro livre. Ver [direitos](media-rights-and-catalog.md).
