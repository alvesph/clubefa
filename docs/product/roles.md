# Papéis, associação e privacidade

Separar identidade global, autorização administrativa por clube e associação esportiva. Não usar um único role global para tudo.

| Ator | Acesso inicial |
|---|---|
| Visitante | Consultar conteúdo público permitido |
| Usuário autenticado (com ou sem torcida declarada) | Explorar conteúdo público, registrar interesses, acompanhar jogos, palpitar gratuitamente e interagir conforme permissão |
| Sócio-torcedor ativo | Benefícios validados para aquele clube; comentar |
| Proprietário do clube | Titular do espaço, gerencia equipe, configurações e acessos, conteúdo e Insights do clube |
| Administrador do clube | Gestão delegada de conteúdo/configurações operacionais e Insights; sem transferir propriedade, administrar acessos ou cobrança por padrão |
| Editor / operador de mídia | Criar/editar/publicar conteúdo permitido no clube; não modera por padrão |
| Moderador do clube | Revisar denúncias, ocultar/restaurar comentários e conteúdo sinalizado conforme política; sem publicar posts oficiais, editar configurações ou acessar Insights por padrão |
| Analista (somente leitura) | Consultar Insights agregados do clube; sem modificar conteúdo ou acessos |
| Operador da plataforma | Operação multi-tenant de menor privilégio, auditada, sem acesso arbitrário a informações privadas |

Sócio é estado/vínculo com o clube, não uma permissão de staff nem premium da plataforma. VIP é possível plano de associação futuramente, ainda não aprovado. Não criar automaticamente VIP ou selo. Associação precisa fonte de verificação e estados definidos (proposta: pending, active, expired, revoked); usuário não autodeclara status. Usuário pode declarar torcida por múltiplos clubes, escolher principal para atalho Meu clube e acompanhar jogos/interesses de outros sem declarar apoio. Torcer (ClubSupport), interesses (UserInterest), MatchFollow e associação são vínculos distintos (ADR 0008).

## Contadores e visibilidade
Sócios contidos no total de torcedores do clube conforme direção anterior; contagem sem duplicatas e metodologia explícita (proposta: união de ClubSupport ativo e sócios ativos, validar caso de sócio sem declaração). Interesse, acompanhamento de partida e reação de post nunca contam como torcida. Preferências e palpites são privados por padrão. Exibição de @ e avatar de sócio em destaque somente mediante consentimento/preferência pública, com revogação; nunca publicar pagamentos, e-mail, telefone ou documentos. Selo de associação não significa identidade verificada globalmente.

## Pendências
Mecanismo de validação da associação, detalhes técnicos de identidade e recuperação/transferência de propriedade (direção definida pelo ADR 0011), política de denúncias e moderação, limites e direitos de cada plano, possibilidade de leitura pública de comentários, política de consentimento e exclusão.

## Equipe e acessos — delegação no MVP
Direção aprovada por PH em 22/12/2026: dono pode delegar moderação e níveis de visualização a outras pessoas. Matriz de papéis predefinidos abaixo é proposta inicial (não hierarquia automática, sem editor arbitrário de políticas ou RBAC global).
 
| Capacidade | Proprietário | Admin | Editor/mídia | Moderador | Analista |
|---|---|---|---|---|---|
| Dados administrativos operacionais necessários | Sim | Sim | Escopo conteúdo | Escopo moderação | Não |
| Editar/publicar conteúdo normal permitido | Sim | Sim | Sim | Não | Não |
| Moderação (revisar denúncia, ocultar/restaurar) | Sim | Sim | Não | Sim | Não |
| Insights agregados (club.analytics.read) | Sim | Sim | Não | Não | Sim |
| Configurações operacionais do clube | Sim | Sim | Não | Não | Não |
| Convites, alteração/revogação de acessos | Sim | Não | Não | Não | Não |
| Propriedade, cobrança/dados financeiros | Titular, regras próprias futuras | Não | Não | Não | Não |
| Operação global / analytics de plataforma | Não | Não | Não | Não | Não |

Papéis são templates de capacidades explícitas por ClubStaffAssignment, não um número de nível nem um role do usuário global. MVP: um papel por vínculo usuário/clube; combinação de papéis, escopos por módulo, concessões granulares e delegação de gestão de equipe ficam para revisão futura. Capacidades propostas club.staff.manage, club.content.write, club.content.publish, club.content.moderate, club.settings.write, club.analytics.read; ações críticas de campanha (selecionar/homologar), membros e cobrança exigem permissões específicas e decisão de política — nunca inferir de content.publish. Dados públicos continuam sujeitos a regras de torcedor. Não confundir moderador com acesso de sócio ou direito de voto.
 
### Fluxo web: Configurações → Equipe e acessos
1. Proprietário acessa lista de nome/@ ou identificador autorizado, papel, status e última alteração de acesso; não mostrar PII desnecessária.
2. Convidar colaborador pelo identificador/e-mail em fluxo privado; escolher um papel e conferir resumo de capacidades; convite single-use, escopado ao clube e destinatário verificado, expiração e cancelamento, sem acesso até aceitar com conta autenticada. Nunca compartilhar senha.
3. Lista pendente/ativo/revogado; alterar papel ou revogar com confirmação, efeito servidor imediato (revalidar vínculo em chamadas seguintes, invalidar cache/sessões de staff apropriadas). Não permitir autoelevação, convidar como proprietário, transferir por fluxo de convite, remover último proprietário ou modificar titular sem fluxo específico.
4. Registrar ator, clube, alvo, ação, estado anterior/novo, timestamp e motivo quando aplicável. Moderador acessa fila de denúncias e ações permitidas, não apaga irrevogavelmente evidência; ocultar/restaurar auditáveis. Estado de conteúdo e motivos conforme política; não usar cartões de avaliação como sanção. A UI oculta menus não autorizados, mas servidor nega acesso direto. Nenhum convite concede permissão de plataforma.

Critérios: testar mesmo usuário moderador em A e analista em B, convite expirado/reutilizado/errado, revogação e cache, tentativa de escalada/último dono, acesso direto a Insights por moderador, isolamento de denúncias e auditoria; não conceder permissões extras ao aceitar convite. Fluxos detalhados de titularidade, recuperação e moderação pendentes; ADR 0011 define catálogo, aprovação humana e MFA obrigatório de staff/operação, com reautenticação para ações críticas.

## Planos comerciais e papéis
ADR 0010: Plano Free/Premium atribuído ao perfil/tenant do clube, distinto de ClubMembership e ClubStaffAssignment. Premium não concede role, moderador continua sem Insights por padrão, segurança/moderação não pagas. Capacidade de gerenciar patrocínio ou exportar relatório exige autorização explícita e escopo, não conceder papel ao anunciante. Ver docs/product/monetization.md.

## Catálogo e titularidade (ADR 0011)
Titular é concedido apenas após reivindicação aprovada pela plataforma sobre clube canônico; existência no catálogo, conta verificada, interesse ou associação não dão acesso de gestão. Clube já reivindicado usa convite do proprietário ou revisão de disputa. Revisores de evidência têm capacidade interna própria, distinta de operador analytics e staff. Ver [cadastro](onboarding-and-club-registry.md).

Consultar [matriz de permissões](../security/permission-matrix.md) como detalhamento candidato; divergência ou grant novo exige aprovação, deny-by-default.
