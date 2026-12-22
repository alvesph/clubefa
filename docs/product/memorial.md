# Memorial — acervo histórico e Memórias

Status: estrutura e direção visual aprovadas por PH em 22/12/2026, com revisão de navegação mobile e remoção de busca duplicada. Mockups “Memorial ClubeFã: acervo e gestão” e “Memorial Porto Velho em três telas” são conceituais; nomes, anos, imagens e números não são evidências históricas. Detalhes de persistência e permissões abaixo são propostas antes da implementação.

## Objetivo e organização
Museu digital do clube, separado da comunicação atual da Home e do elenco ativo. Quatro áreas: Conquistas (títulos, prêmios, condecorações, medalhas e troféus), Acervo (objetos, uniformes, fotos, documentos, ingressos e mídia), Ídolos (jogadores históricos, técnicos, dirigentes, fundadores e outras personalidades), História (linha do tempo, fundação, acessos, partidas memoráveis, marcos). Classificar registros semanticamente: conquista é fato/reconhecimento; troféu/medalha podem ser objetos físicos vinculados a esse fato, não contam como novo título. Não classificar jogador/uniforme como conquista. Relações entre itens evitam duplicidade de registros e contadores. Um registro de título pode relacionar seus objetos, personalidades, partidas e fotos. Estatísticas somente de fontes verificadas; data desconhecida ou aproximada não deve ser fabricada.

## Visão pública — web e app
- AppShell mobile com CompactClubHeader, Memorial ativo em BottomNavigation, uma lupa contextual no topo e nenhum campo de busca duplicado. Ver docs/design/mobile-shell.md. Web adapta navegação, sem replicar shell nativo em desktop.
- Filtros Conquistas | Acervo | Ídolos | História; resumo de contadores quando úteis (não inventar números; títulos e honrarias são métricas distintas). Galeria editorial com foto/miniatura, nome, categoria e data; cards de ídolos e cronologia; filtros por período/categoria conforme volume e UX. Detalhe de registro com texto, mídias, fontes, vínculos e compartilhamento quando autorizado.
- Coleção vazia exibe estado neutro sem números ou imagens inventados. Datas imprecisas e créditos devidamente identificados. Histórico de pessoa não pressupõe que integra elenco atual; pode vincular a pessoa canônica se existir, sem duplicar dados.

## Memórias — exploração imersiva no app
- Bloco Memórias na visão de Memorial com prévias verticais e ação Explorar. Coleções temáticas propostas: camisas históricas, grandes conquistas, ídolos inesquecíveis. Itens são referências aos registros publicados, não cópias do acervo.
- Viewer em tela cheia com navegação vertical por gesto e alternativa explícita anterior/próximo acessível sem gesto, posição contextual (ex. 2 de 8), voltar, foto ou vídeo em destaque, título, data/categoria, breve contexto, ação “Ver registro” uniforme, salvar/compartilhar conforme fluxo validado. Voltar restaura lista/coleção/posição. Não copiar padrão de outras redes, nem usar o nome Reels ou interações de curtida. Sem likes/reação social/toolbar vertical neste módulo.
- ImmersiveLayout: oculta header global, lupa e bottom nav. Navegação mínima; texto e controles não encobrem objeto importante; preserve aspecto do objeto/foto, não forçar recorte para vertical. Imagem indisponível, carregamento, erro, fim da coleção e sem conexão têm estado claro. Vídeos com controles acessíveis, legenda/transcrição quando cabível, respeito a redução de movimento e sem áudio automático; carregamento sob demanda limitado. Sem autoplay infinito obrigatório ou contagem fictícia.
- Salvar é vínculo privado do usuário a registro publicado (proposta), não altera coleção pública; compartilhamento usa URL canônica pública, sem expor material rascunho/privado. Controle de curadoria, ordem, limite de vídeo, persistência de salvos e comportamento da biblioteca offline pendentes.

## Visão administração web
Listagem por tipo/categoria/ano/status (rascunho, revisar, publicado), permissão explícita e busca da administração conforme sua estrutura. Novo registro abre formulário dinâmico (drawer desktop, responsivo). Campos comuns: tipo, categoria, título/nome, data/período, descrição, mídia/alt/legenda/crédito, fonte, vínculos, visibilidade, status. Permite data exata, ano, intervalo ou desconhecida com precisão explícita; campos específicos para conquista (competição/temporada, premiação/instituição), objeto (identificação e proveniência), personalidade (função/posição, atuação, biografia, estatísticas verificadas), marco (acontecimento e contexto). Vínculos a registros próprios/autorizados; upload com validação e licença/autorização. Salvar rascunho > revisar > publicar; edição/correção e arquivamento auditáveis; não expor rascunhos. Permissões propostas: operador autorizado edita; publicar/arquivar e mudar identidade requerem capacidade específica.

## Estrelas e invariantes
ChampionshipStars no ClubProfileHeader deriva de configuração explícita aprovada pelo clube. Administrador pode vincular uma estrela a uma conquista confirmada e publicada, com significado, cor/posição aprovada e preview; não gerar estrela por título, prêmio ou objeto automaticamente. Se escudo oficial já incorpora estrelas, não sobrepor. Ao tocar estrela vinculada, abrir registro correspondente quando disponível; acessibilidade por rótulo, destino alternativo não gestual. Arquivamento do registro deve sinalizar vínculo e prevenir link quebrado (decisão operacional a definir); nunca inferir título. Relacionamentos e contadores não duplicam títulos por troféu físico.

## Aceite
- Público navega por quatro áreas e Memórias; classificação, datas, fontes e relações corretas; sem header duplicado, busca duplicada ou nav inferior no viewer.
- Registros publicados são os únicos visíveis publicamente, incluindo mídia, search, links, contadores, coleção e stars elegíveis; rascunho/revisão inacessíveis.
- Admin cria/edita/revisa por tipo, respeita permissão/tenant; não modifica objeto/estrela de outro clube ou injeta mídia/código arbitrário.
- Reação de mídia acessível, sem recorte indevido, foco/leitor/gestos alternativos; preservar posição ao retornar. Compartilhar não vaza PII ou registros privados.
- Mockups não validam fatos, data, fotos oficiais nem limite de arquivo mostrado: limites e direitos de publicação serão definidos antes do código.

## Referências visuais
[Memorial administrativo](../../assets/references/memorial-admin.png) e [Memórias imersivas](../../assets/references/memorias-viewer.png). Visões públicas antigas supersedidas por [shell revisado](../../assets/references/mobile-shell-home-agenda-memorial.png); consultar [ressalvas](../../assets/references/README.md).

## Integração com Elenco
Reutilizar PersonProfile e referência à Person canônica para ídolos com identidade confirmada, sem duplicar cadastro nem confundir atuação histórica com vínculo atual. Manter biografia e marcos do clube com fontes e visibilidade. Ver [Elenco](squad.md) e [vínculos esportivos](../architecture/people-affiliations.md).
