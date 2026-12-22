# Glossário de domínio ClubeFã
Fonte de nomenclatura semântica. Identificadores de código em inglês; interface em pt-BR. Modelos aqui são conceituais, não tabelas automaticamente autorizadas.

| Termo | Identificador conceitual / significado |
|---|---|
| Conta de usuário | UserAccount global, uma identidade da pessoa na plataforma; não pertence a um clube |
| Identidade externa | ExternalIdentity, identificador autenticado e estável por issuer/subject, não só e-mail |
| Perfil pessoal | atributos de apresentação, nome/@/avatar e preferências; público só conforme política |
| Clube no catálogo | ClubRegistryEntry, entidade canônica curada, ainda que não reivindicada |
| Clube gerenciado | Club, espaço institucional único vinculado ao catálogo; tenant isolado |
| Tenant | escopo de dados/autoridade do clube gerenciado; não é papel, usuário, slug ou parâmetro confiável por si |
| Solicitação de inclusão | ClubInclusionRequest, sugere entrada no catálogo, não confere gestão |
| Solicitação de gestão | ClubOwnershipClaim, reivindicação privada revisada da autoridade institucional |
| Titular / proprietário | vínculo ClubStaffAssignment OWNER, concedido por aprovação; não dono dos dados pessoais dos torcedores |
| Staff | equipe administrativa de um clube, papel por vínculo; não sócio nem role global |
| Operação ClubeFã | conjunto de capacidades internas explicitamente concedidas e auditadas, não herança de staff |
| Torcer (clube) | ClubSupport, declaração explícita de apoio; pode haver vários clubes |
| Meu clube | atalho/principal escolhido, não segunda conta nem necessariamente único apoio |
| Acompanhar | UserInterest ou MatchFollow, preferência de conteúdo/jogos distinta de apoio |
| Sócio-torcedor | ClubMembership validado e vigente para clube; comentar conforme política; não staff/premium |
| Premium | plano/entitlement comercial do tenant, separado de papéis e associação; não compra oficialidade |
| Torcer (publicação) | Reaction de apoio no post com punho; não estabelece ClubSupport |
| Cartões amarelo/vermelho | opções de reação de postagem de avaliação; não sanção, não punição de usuário |
| Agenda | calendário de partidas/eventos comuns; não confundir com Eventos/Campanhas |
| Eventos | destino condicional de campanha participativa publicada/visível |
| Memorial | acervo tipado de conquistas, história, objetos e pessoas; Memórias = projeção curada |
| Pessoa esportiva | Person, identidade histórica/atleta/staff esportivo; não implica UserAccount nem permissões |
| Estádio | VenueRegistryEntry, local esportivo independente do clube e vinculado à Agenda |
| Trajetória | FanJourney futuro, visita/presença/assistiu autodeclarados e privados por padrão |
| Palpite | ScorePrediction gratuito, sem aposta, odds ou dinheiro |
| Capability | disponibilidade funcional efetiva; verificar instalação, ativação, contexto/dependências |
| Permission | autorização de ato sobre recurso/escopo, separada de capability/entitlement |
| Entitlement | direito comercial de recurso/plano, não concede role |
| AuditEvent | trilha de ação privilegiada e decisão; não métrica de produto/log técnico |
| Product Analytics | eventos e agregados para uso/engajamento; não observabilidade nem medição faturável |
| API comercial | fachada futura para terceiros, dados autorizados e metering próprios; não API interna |

Quando interface usa o mesmo termo para ações distintas (Torcer clube/post, Acompanhar clube/partida), manter contexto e contrato separado. Não inventar novos nomes no código/UI sem revisar spec e ADR relevante.
