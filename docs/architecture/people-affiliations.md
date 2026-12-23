# Identidade de pessoas e vínculos esportivos

Status: direção de produto alinhada; modelagem conceitual proposta para revisão antes de schema/code. Atletas e equipe não são registros exclusivos de um tenant nem usuários de login por definição.

## Modelo lógico (candidato)
- Person: identificador estável, nome público e informações públicas verificadas/autorizadas; governança global da plataforma, com dados minimizados. Manter identidade privada/reivindicações fora da projeção pública quando necessárias.
- Club: tenant existente. Squad: clubId, categoria esportiva, temporada (e competição quando necessário), identificador estável; não confundir time/clube e categoria.
- ClubAffiliation: personId, clubId, squadId/temporada conforme função, classificação e cargo/posição, número de camisa opcional no contexto do jogador, período/precisão, fonte/proveniência e estado editorial; regras de vigência e sobreposição a definir. Staff pode atuar em múltiplas categorias; não impor unicidade indevida de pessoa por clube/temporada ou impedir vínculos simultâneos legítimos. Histórico de transferências preserva pessoa e encerra/cria vínculo, não sobrescreve carreira.
- UserAccount: conta de acesso independente. Futuro PersonClaim relaciona usuário/pessoa por fluxo verificado e auditável, sem conceder admin, staff ou sócio automaticamente.
- MemorialPersonLink e dados de trajetória podem referenciar identidade canônica quando confirmada, sem apagar biografias/ocorrências históricas específicas de clubes. Estatística (futura) associada a pessoa, partida/temporada/clube e fonte, não número global sem contexto.

## Isolamento e governança
Vínculos, detalhes publicados pelo clube, imagens e permissões são escopados por clube; Person é exceção explicitamente governada, não acesso global livre de escrita. Resolver identidade antes de reaproveitar, pesquisar só atributos publicáveis, criar sugestão de correção/merge se duplicata suspeita; nunca mesclar automaticamente por nome/foto. Operador pode editar apenas vínculo/dados próprios, não editar globalmente biografia de outro clube nem expor dados públicos de perfil sem base autorizada. Remoções, correções, transferência e relacionamento compartilhado devem preservar integridade e política de privacidade; resolver acesso de itens privados/arquivados ao formar timeline. Autorização no backend por ator/tenant/ação/objeto, auditável; idempotência e constraints após definição do schema. Não coletar ou publicar saúde, endereço, telefone, documento, detalhes contratuais/salariais ou dados de menores sem finalidade/autorizações específicas; MVP limita-se à informação esportiva publicável. Direitos de uso de foto e fontes obrigatórios conforme política a aprovar.

## Entrega incremental
1. Elenco manual, vínculos temporais e lista pública/gestão; personId estável e esquema preparado, sem reivindicação/perfil social.
2. Perfil básico e trajetória apenas dados verificados; integração Memorial e referências autorizadas do Mural.
3. Estatísticas externas adaptadas pelo backend, governança de identidade e reivindicação de perfil em ADR separado. Sem presumir fornecedor ou direitos.
Testes: dois clubes, mesma pessoa/vínculos diferentes, homônimos, transferência, temporada/posição, número alterado, vínculo futuro/encerrado, draft, permissão negada, busca pública e ausência de mídia. Testar concorrência e prevenção de alteração cruzada; não declarar conformidade jurídica.
