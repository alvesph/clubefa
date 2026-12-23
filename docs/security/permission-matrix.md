# Matriz de autorização — baseline fase 3
Proposta detalhada a validar com PH antes da implementação. Deriva da [matriz de papéis](../product/roles.md), ADR 0011/0012. Permissões nomes candidatos e explícitos; deny by default. P = proprietário OWNER, A = admin, E = editor/mídia, M = moderador, L = analista. U = usuário autenticado (conta global), V = visitante, R = revisor interno especificamente autorizado. A associação esportiva não concede staff; entitlement não concede role. Um usuário pode possuir papeis distintos em A/B; não hierarquia numérica nem soma entre clubes.

| Operação/recurso | V/U | P | A | E | M | L | R |
|---|---|---|---|---|---|---|---|
| Consultar catálogo mínimo publicado | V/U sim | sim | sim | sim | sim | sim | sim |
| Ler/editar próprio perfil, próprias sessões | U próprio | próprio | próprio | próprio | próprio | próprio | próprio |
| Enviar/ver próprio pedido de inclusão/claim | U próprio | próprio | próprio | próprio | próprio | próprio | próprio |
| Revisar inclusão/claim e decidir | não | não | não | não | não | não | somente capability e MFA |
| Ler evidência privada de claim | U apenas própria conforme política | não por role | não | não | não | não | escopo de revisão explícito, acesso auditado |
| Ler dados administrativos necessários | não | sim | operacional | conteúdo | moderação | apenas Insights | não por role de revisão |
| Gerir identidade/configuração de marca (club.settings.write) | não | sim | sim | não | não | não | não |
| Listar equipe/convites, convidar/alterar/revogar (club.staff.manage) | não | sim | não | não | não | não | não |
| Aceitar convite válido | U, identidade destinatária e MFA | idem | idem | idem | idem | idem | idem |
| Transferir titular, aprovar disputa/suspender clube | não | política própria futura | não | não | não | não | somente capability específica e fluxo revisado, nunca por revisão comum |
| Publicação normal (club.content.write/publish) | não | sim | sim | sim | não | não | não |
| Moderação (club.content.moderate) | não | sim | sim | não | sim | não | não |
| Insights agregados (club.analytics.read) | não | sim | sim | não | não | sim | não |
| Gestão de associação, campanha crítica, cobrança, API comercial | não por padrão | depende de permissão específica futura | não por padrão | não | não | não | não |
| Operação global analytics | não | não | não | não | não | não | não por papel de revisão |

"Sim" para staff exige: tenant ativo/verificação vigente, vínculo ativo no tenant alvo, role com capability explícita, MFA, recurso pertence ao tenant, módulo habilitado/compatível, entitlement quando exigido, estado editorial e step-up quando crítico. Operações fora da fase 3 aparecem só como restrições futuras; não criar endpoints/capabilities de módulos ausentes. R é capacidade platform.registry.review / platform.claim.review candidata; decisão de concessão e revogação de operador exige procedimento interno aprovado, não acesso por domínio de e-mail, claim enviado, self grant ou papel padrão. Analytics global tem capacidade própria. Dados públicos não significam autorização de alteração; negar existência de rascunho/evidência privada.

## Avaliação servidor
1. Validar sessão e identidade, nível de autenticação, revogação; não confiar em role/tenant/plan do body/cliente.
2. Resolver tenant do recurso/rota canônica, aplicar escopo e status efetivos, vincular ao ator; operações próprias e globais requerem policy específica.
3. Validar feature/capability instalada/habilitada/dependências e entitlement, role/capability, política da ação, ownership/estado e step-up/MFA. Não usar ordenação de papel ou menu como segurança.
4. Consulta e mutação filtradas/constraints na persistência, deny by default, fail closed se autorização/cache indisponível. Não deduzir titularidade de slug, associação ou interesse.
5. Auditar ações críticas (ator, ação, alvo, escopo, resultado, timestamp e motivo seguro), sem documentos/tokens/PII. Revogar vínculo/feature/sessão revalida acesso no servidor seguinte.

## Casos adversariais
- U staff em dois clubes (moderador A, analista B), tentar GET/POST de A/B trocando ID/slug/query/body e mídia/joins; listar/exportar somente projeção permitida.
- Convite errado/expirado/consumido/cancelado, ator revogado, tentativa OWNER/autoelevação e remoção do último titular; concorrência e replay não duplicam vínculo.
- Claim pendente/inclusão recusada não abre editor, aprovação concorrente não gera dois tenants; revisor sem capacidade não lê evidência. MFA/fator/sessão vencidos negados, recuperação não contorna MFA.
- Módulo/tenant suspenso, role revogada, cache antigo, entitlement ausente; URL direta nega mesmo se UI antiga mostrar botão. Análise em QA/endpoints locais e fixtures; nunca testes contra terceiros sem autorização.
