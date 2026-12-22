# Elenco — jogadores, comissão e equipe de apoio

Status: direção conceitual e lista vertical aprovadas por PH em 22/12/2026. Perfil individual e vínculos históricos preparados para evolução futura; detalhes técnicos e governança são propostas. Mockups fictícios, não elenco oficial.

## Organização e experiência pública
- Três seções: Jogadores (goleiros, defensores, meio-campistas, atacantes), Comissão técnica (treinador, auxiliares, preparadores, analistas etc.) e Equipe de apoio (fisioterapia, medicina, nutrição, rouparia e outras funções publicáveis). Funções em taxonomia controlada/extensível; não exibir informação clínica ou interna.
- Mobile usa AppShell: CompactClubHeader único, lupa contextual sem campo duplicado, BottomNavigation com Elenco ativo, tema light/Dracula. Não repetir AppBar global ou perfil completo. Web responsiva conserva padrões equivalentes.
- Lista vertical, um integrante por linha, nunca grade de cards de jogadores no padrão aprovado. PlayerListItem: retrato autorizado ou fallback, nome, posição, número da camisa quando atribuído, affordance para perfil se disponível. Agrupar por posição com rótulos úteis, ordenação estável e acessível. StaffListItem segue a mesma composição, com função/especialidade e sem número de camisa.
- Filtros por temporada e posição para jogadores; preparar categoria/equipe (profissional, feminino, base etc.) e função para staff conforme dados habilitados. Padrão: elenco atual publicado do clube/categoria/temporada selecionados. Se temporada/função desconhecida, não inventar. Busca via lupa do header, resultados com escopo de clube.
- Estados loading, vazio (inclusive grupo sem integrantes), erro, sem foto, sem número, nome longo e filtros sem resultado. Lista virtualizada/paginada quando volume justificar; não renderizar imagem gigante ou espaço excessivo por integrante. Não mostrar vínculo expirado como ativo.

## Administração web (proposta)
Operador autorizado pode pesquisar pessoa existente, cadastrar se necessário, criar vínculo ao próprio clube/equipe/temporada e função/posição, registrar número, datas e dados públicos, revisar/publicar e encerrar vínculo. Evitar duplicidade; homônimos não bastam para identificação/merge. Alterações de identidade global devem seguir fluxo de revisão central; clube não modifica vínculos, mídia ou histórico de outro clube. Não criar conta de usuário a partir de cadastro esportivo. Corrigir ou arquivar item sem apagar histórico legítimo; publicação e direitos de imagem verificados. Campos desconhecidos são opcionais; guardar fonte e precisão quando relevante. Administração de elenco não concede automaticamente acesso a painel/mídia, associação de sócio ou login.

## Perfil individual — evolução
- Preparar um identificador de pessoa estável, diferente do usuário autenticado e do vínculo. Perfil consultável pode conter retrato/biografia autorizados, função, posição e número no contexto do clube/temporada, carreira com vínculos verificados, estatísticas contextualizadas e conquistas associadas ao Memorial.
- Reutilizar PersonProfile em Elenco e Ídolos; dados históricos têm proveniência e não implicam que pessoa atua hoje. Avaliações relacionadas ao Mural podem vincular partida/atleta sem montar ranking punitivo ou expor informações privadas; integração futura sujeita a regras de moderação.
- Perfil de detalhe não repete AppBar/perfil do clube; cabeçalho contextual com Voltar, preservar navegação inferior conforme regra de detalhe não imersivo e restaurar lista/filtros. Não inventar abas vazias de estatística no MVP; habilitar quando dados existirem.
- Perfil não implica conta. Reclamação/reivindicação do próprio perfil e verificação do atleta são futura decisão (identidade, consentimento, conflitos e permissões). Nenhuma rede social/follow individual nasce automaticamente.

## Critérios de aceite
1. Lista vertical e agrupamentos corretos, componentes reutilizáveis jogadores/staff, filtro de temporada e posição funciona; nenhuma grade de jogadores no mobile.
2. Dados públicos pertencem ao clube/equipe/temporada; nomes, fotos, números e posição não inventados. Ausência de foto/número não quebra layout.
3. Uma pessoa pode manter identificador estável e ter múltiplos vínculos históricos; alterar número em vínculo A não muda B; encerramento não apaga carreira.
4. Staff de A não edita vínculos de B nem pessoa global sem autorização; consultas públicas não expõem identidade privada, drafts, dados de saúde, contatos ou credenciais, inclusive busca/export/cache.
5. Navegação, foco, estados e fontes acessíveis, alvos de toque e temas consistente com shell. Dados/nomes do mockup são exemplos.

## Pendências
Regras finais de taxonomia e categorias, cadastro/reconciliação de pessoas, escopo público mínimo, direitos de imagem (especialmente categorias de base), verificação e gestão futura da conta do atleta, dados externos/estatísticas, moderação de avaliações, modelo definitivo de persistência. Não implementar integralmente o perfil avançado ou contratar API antes de aprovação.

## Referência visual
[Elenco em lista e perfil futuro](../../assets/references/elenco-lista-perfil.png). A lista vertical e o shell comum têm precedência; a composição do perfil é exploratória, ajustar cabeçalho contextual e abas conforme dados disponíveis. [Observações](../../assets/references/README.md).
