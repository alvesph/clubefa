# Contratos da API da aplicação — baseline de planejamento
Proposta técnica para validar na fase 3, alinhada a NestJS/REST versionada e OpenAPI; não endpoints existentes. O scaffold PR #4 já expõe /api/v1/health/live e /api/v1/health/ready com status e version; preservar essa compatibilidade. Comercial futura separada conforme ADR 0015, sem exposição agora.

## Convenções
- Prefixo /api/v1; recursos em plural, IDs opacos, campos JSON camelCase, estado enumerado e timestamp ISO 8601 UTC; UI localiza em pt-BR. Definir IDs/normalização e limites no contrato, não depender do slug para autorização.
- Validar DTO/schema no servidor, rejeitar propriedades desconhecidas em writes sensíveis (mass assignment) e limites de page/body/upload; compartilhar tipos/validação quando útil sem transportar entidades ORM. Respostas allowlist por público/privado; campo privado não pode aparecer por erro, filtros, cache, export ou logs.
- Códigos HTTP: 200 leitura/atualização, 201 criação, 204 sem corpo quando aplicável; 400 input malformado, 401 sessão inválida, 403 operação negada quando existência conhecida/autorizada, 404 para objeto ausente ou invisível (não confirmar existência de recurso privado cross-tenant), 409 conflito concorrente/estado, 429 limite e Retry-After quando aplicável, 503 indisponível transitório. Não retornar 200 por falha. Auth/recuperação genéricas contra enumeração; rate limit não revela conta.
- Erro candidato para novos endpoints: objeto { "code": "INVITATION_EXPIRED", "message": "Convite indisponível.", "requestId": "opaque", "fieldErrors": [...] } apenas campos públicos seguros; sem stack, consulta, token, informação de outro tenant ou PII. Mensagem UI traduzível; decisões baseadas em code. Health legado permanece sem envelope novo.
- Paginação candidate cursor opaco vinculado ao filtro/scope com limite documentado; ordenação determinística, nextCursor nullable. Não listas ilimitadas. Mutação suscetível a replay: idempotency key ou chave de domínio, escopo e fingerprint validados, mesma requisição retorna resultado consistente; mesma chave com payload diferente conflito; não duplicar claim/role/audit. Transação e constraints prevalecem sobre UI.
- OpenAPI interno versionado/validado em PR, somente publicado conforme política; não expor admin/schema privado em prod sem autorização. Contratos aditivos primeiro, janela de compatibilidade mobile futura, migration/versionamento conforme ADR 0012. Autorização efetiva em cada operação. Sem nova API comercial, SDK ou gateway.

## Recursos candidatos na fase 3 (não implementar antes de task/ADR)
| Recurso/rota candidata | Atores e limites |
|---|---|
| GET /me, PATCH /me | autenticado, próprio perfil; sem role/tenant no payload de alteração |
| GET /me/sessions; DELETE /me/sessions/:id | próprias sessões; revogação segura, reautenticação conforme risco; auth provider define detalhes |
| GET /clubs/registry, GET /clubs/registry/:entryId | público, somente identificação factual mínima, verificação/estado público permitido; cursor/filtros |
| POST /club-inclusion-requests; GET /me/club-inclusion-requests | autenticado, solicitação própria, limites, sem criação de tenant |
| POST /club-ownership-claims; GET /me/club-ownership-claims | autenticado, claim próprio, prova privada via mídia restrita quando política aprovada; sem role |
| GET /platform/club-claims; POST /platform/club-claims/:id/decision | revisor interno específico, MFA, motivo e revisão; sem herdar de staff; não expor fila ao público |
| GET /clubs/:clubId/staff; POST /clubs/:clubId/staff-invitations | OWNER vigente, MFA/step-up para convite |
| POST /staff-invitations/accept | autenticação + token destinatário single-use + MFA; token no corpo, nunca log/query pública |
| PATCH /clubs/:clubId/staff/:assignmentId; DELETE ... | OWNER, não autoelevar, revogar imediato, protegido último owner/transferência |
| PATCH /clubs/:clubId/branding | staff com settings.write, validado conforme DS/licença |

Auth sign-in/callback/logout endpoints, sessão web/native e MFA seguem direção aceita no ADR 0018 (Keycloak OIDC, sessão server-side, MFA staff). Definir detalhes na P03-004; não implementar protocolo manual nem fixar rota de callback antes de aprovar configuração concreta. Operação de promoção/revogação institucional fora de escopo se política não aprovada. Estrutura de response e esquema por rota serão refinados por task em OpenAPI/contract executável na branch de código, sem adicionar implementação neste doc. 
