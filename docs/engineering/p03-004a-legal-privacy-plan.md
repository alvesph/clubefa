# P03-004A — Plano técnico candidato: Legal & Privacy

**Proposta para aprovação de PH; não autoriza código, migração, deploy ou coleta real.** Referência de código: main `5d4d9780cb0b1794bee83150f7cfe465b63a9299`; documentação canônica `1c738fd6d582f29b0f411ecddc49500309b5374a`; proposta reconciliada no PR #13. A P03-004 foi integrada exclusivamente em escopo sintético. Gates de retorno seguem normativos. Ler [tarefa](../tasks/P03-004A.md), [ADR 0019](../adr/0019-legal-privacy.md) e [Legal & Privacy](../product/legal-and-privacy.md). Este é um desenho técnico, não parecer jurídico ou texto público final.

## 1. Compatibilidade com as decisões posteriores

- Uma conta global e uma organização/tenant independentemente de modalidade, equipe/gênero ou vínculo; aceite global não cria vínculo com clube, consulados, amadores ou grupos. Termos específicos de tenant/clubes/mídia e campanhas serão modelados na fatia dependente, sem autorização implícita. Preservar [visão Football First](../product/vision.md) e [modelo fundamental](../data-model/foundation.md).
- [Internacionalização e marca](../product/brand-and-internationalization.md): suportar release de documento e variante de idioma separadas desde o schema, allowlist pt-BR/en-US, texto sintético e labels nesses idiomas; fallback explícito para pt-BR, nunca apresentar texto não lido como aceito. Proposta de fatia mínima de internacionalização para estas telas: dicionário compartilhado simples com chaves estáveis e locale explícito, sem dependência nova; validar essa escolha com PH antes de UI. Não duplicar conta nem alterar identificadores ou locale de segurança. A estratégia transversal (bibliotecas, preferências persistentes, e-mails, todas as telas) permanece a planejar antes das fatias dependentes; se exigida como pré-condição, resolver a ordenação antes de começar UI. Nome ClubeFã provisório, reutilizar marca existente, sem decisão INPI ou ativo externo.
- [Monetização](../product/monetization.md) e [entitlements](../architecture/entitlements-and-sponsorship.md): direitos, privacidade e segurança nunca dependem de Free/Premium, associação, incentivo ou Agitar; consentimento opcional não concede acesso a dados do torcedor a outro tenant/patrocinador. Sem cobrança, anúncios, SDK, analytics comportamental ou catálogo financeiro nesta fatia.
- [Ciclo de vida](../security/privacy-and-retention.md): evidência mínima, versionada, retenção por política futura, retirada/restore sem resurrectar consentimento. Não implementar soft delete, desativação, exportação ou anonimização operacionais aqui nem trocar estados atuais da conta; preservar P03-009.
- Infraestrutura: PR #14, ainda em proposta, prevê Valkey, pg-boss/outbox, CI/CD e VPS; nesta fatia PostgreSQL é fonte de verdade, sem cache positivo para gate nem fila para aplicar consentimento/revogação. Preparar contratos versionados e erros estáveis sem instalar serviços.
- Design System: PRs #17 (login/cadastro) e #18 (Retro Sports Editorial, Light Paper/Dark Dracula Vintage, SportLoadingIndicator e ClubIdentityStrip) ainda não integrados. Reusar componentes, tokens semânticos, superfície de autenticação centralizada, Inter/Lucide, teclado, zoom e reduced motion. Não hardcode novos valores candidatos nem fazer fork CSS, não criar loading com cor de clube em fluxo global. Antes de promover aparência visual nova, reconciliar os dois PRs e validar tokens/contraste no gate próprio; se não promovidos nesta fatia, usar tokens executáveis atuais sem bloquear a futura migração.

## 2. Arquitetura e schema candidatos

Módulo global LegalPrivacy no NestJS, mesmo RuntimePool e PostgreSQL do domínio. A identidade técnica atual é `identity.user_account.id`; usar ator derivado de `authenticatedActor()` e sessão revalidada, não accountId enviado pelo cliente. Manter Keycloak e auth_session isolados, sem mudança de TTL, grants de tenant ou política de senha. Drizzle schema candidato `legal_privacy`, migração nova aditiva após 0002 e ajuste explícito do schemaFilter; não editar migrações anteriores.

| Tabela lógica candidata | Campos e invariantes |
|---|---|
| document | id, key estável (terms, privacy_notice), escopo global fixo nesta fatia |
| document_release | id, document_id, revision numérica/estável, materiality, published_at, effective_at, status/estado controlado por publicação; versão e conteúdo publicados não sobrescrevíveis |
| document_text | id, release_id, locale (pt-BR/en-US), conteúdo textual sanitizado/sem HTML arbitrário, hash SHA-256 do texto exato, unique(release_id, locale); variante imutável depois de publicada |
| document_requirement | document_id, versão exibida atual e versão mínima exigível; chaves estrangeiras coerentes com documento, mudança de ponteiro apenas pelo migrator/fixture autorizado |
| acceptance_event | id, actor account_id, document_text_id, action (terms_accepted / notice_acknowledged), occurred_at UTC do servidor, chave idempotente/constraint de unicidade; relação com release por variante; histórico append-only |
| consent_purpose_version | id, purpose_key global versionado, rótulo/descrição por locale, versão ativa controlada por fixture, finalidade sintética; sem ativação de integração externa |
| consent_event | id, account_id, purpose_version_id, ação grant/revoke, timestamp servidor, sequência/dedup por conta/finalidade (ordenamento determinístico); append-only; default não concedido |

Preferir sete tabelas pequenas acima a tabela genérica de autorizações. Não criar tabela operacional PrivacyRequest nesta fatia: canal simulado e contrato candidato, nenhum pedido real ou documento anexado. Não armazenar IP bruto, user-agent, e-mail, tokens ou corpo de requisição como prova. Retenção para fixtures locais somente, sem TTL legal inventado; antes de dados reais, aprovar finalidade/prazo/acesso e descarte de provas e histórico. Não apagar provas em rollback.

Publicação: migrator/fixture autorizada, sem console ou endpoint de administração. Versão e conteúdo textual exato preservados; publicação em transação consistente com os ponteiros. Reedição material gera release nova e atualiza mínimo exigível; atualização editorial não material pode avançar versão exibida sem invalidar aceite anterior compatível, decisão registrada por publicador; sem equivalência automática entre traduções divergentes. Mudança de finalidade/versão de consentimento não herda grant. Testes com duas versões, duas contas e duas organizações sintéticas.

Privilégios candidatos: `clubefa_migrator` DDL/publicação controlada; `clubefa_runtime` leitura dos documentos publicados e ponteiros, leitura/INSERT dos próprios eventos, sem UPDATE/DELETE de histórico, sem publicação/DDL/role migrator/BYPASSRLS. Sem acesso de clubefa_bff ou tenant aos registros legais globais. Usar RLS de defesa em profundidade nos eventos por contexto de conta definido dentro de transação a partir do ator validado; negar sem contexto, limpar ao fim, testar pooling/reuso e roles. A API é fronteira de confiança, não afirmar isolamento contra runtime comprometido. Se o grant efetivo exigir alteração mais ampla, parar e apresentar decisão. Verificar runtime readiness sem relaxar checagens existentes.

## 3. Contratos HTTP candidatos

Prefixo já adotado pela API (`/api/v1` via proxy/BFF); nomes relativos abaixo são propostas, não novos contratos públicos finais.

| Método/rota | Autorização/efeito |
|---|---|
| GET /legal/documents | Público: catálogo de documentos vigentes e variantes disponíveis |
| GET /legal/documents/:key/:revision?locale= | Público: somente versão publicada, conteúdo exato e hash; sem drafts nem PII |
| GET /legal/me/status | Sessão válida: situação legal derivada, versões exibidas/mínimas necessárias; no-store |
| POST /legal/me/acceptances | Sessão válida + CSRF e Origin conforme P03-004; body limitado a document_text_id, ação e chave idempotente; conta e horário pelo servidor; versão atual revalidada |
| GET /legal/me/history | Sessão válida: histórico próprio paginado, no-store |
| GET /legal/me/consents | Sessão válida: opções sintéticas e estado derivado, no-store |
| POST /legal/me/consents | Sessão válida + CSRF/Origin; grant/revoke para finalidade vigente, idempotência e ordenamento |

Reusar mecanismo de autenticação/CSRF existente em ponto comum revisado, sem copiar segredo/token ou relaxar validação. 401 sem sessão, 403 acesso funcional pendente (código estável, distinto de autorização tenant), 409 versão mudou/duplicata conflitante, 400 entrada inválida e 503 falha de armazenamento; resposta neutra e sem PII. GETs próprios sem mutação. Não retornar conteúdo privado/cacheável. Direitos/suporte/documentos/logout/aceite/retirada não dependem de situação legal vigente; exigências próprias de autenticação/CSRF continuam. Rotas de direitos são orientação simulada, não recepção de dados reais.

Gate legal separado de sessão, RBAC e entitlement. Revalidar requisito atual e evidência válida em cada operação dependente; para mutação, verificar no mesmo limite transacional da operação e coordenar concorrência com publicação de ponteiro; não liberar com sessão antiga ou cache. Em indisponibilidade, negar operação dependente e manter leitura pública/fluxos permitidos quando tecnicamente disponíveis. Não criar grants reais nem rota de negócio pública apenas para teste; provar deny/allow legal isoladamente com fixtures e rota/serviço de teste não publicado, enquanto autorização tenant independente continua deny-by-default. Integração futura de cada rota de negócio passa pelo gate, nunca confiar na interface. Serializar operações concorrentes por conta/finalidade e ponteiros de requisito; repetir mesma ação não gera evidência duplicada, ação divergente com mesma chave dá conflito. Testar publicação concorrente, duas abas, revoke concorrente e mudança de versão.

## 4. UX e escopo de telas

- Links de Termos e Aviso legíveis em /entrar, antes do redirecionamento OIDC. Não habilitar auto-registro, novos formulários de senha ou recuperação. Páginas públicas de leitura centralizadas, versão/idioma/vigência/aviso de fixture e navegação por teclado.
- Após login com conta fictícia: tela explícita de pendência e leitura/aceite dos Termos e ciência separada do Aviso (não é consentimento genérico); recusa permite sair/ler/solicitar orientação, não concluir cadastro. Versão mudou: mostrar versão nova, não reutilizar aceite. Nenhuma caixa pré-marcada.
- Página própria de Privacidade: histórico, opções sintéticas default off, conceder/retirar com simetria e feedback de servidor, links de orientação de direitos sem submissão de PII. Não instalar SDKs opcionais ou novos menus globais. Após aceite, manter sessão técnica sem abrir gestão ou cadastro real.
- Estados de loading, erro, pendente, versão nova, recusa, falha fechada; largura 320/390/768/1024/1440/1920, zoom nativo 200/400%, NVDA, teclado, foco, contraste e reduced motion; UI baseada em DS executável, sem comprometer revisão visual futura.

## 5. Gate finito e responsabilidades

Codex: implementação e testes direcionados, uma branch `feat/legal-privacy-foundation` criada da main autorizada; migrations aditivas e schema snapshot; sem alteração de docs/ai, sem dados reais, sem habilitar P03-005, sem novas dependências sem decisão. Identificar eventual impacto no harness auth e proxy, corrigir somente o necessário ao fluxo aprovado. Copilot: `copilot/p03-004a-validation` a partir do candidato publicado; typecheck/lint/test/build, gate Compose descartável com PostgreSQL e Keycloak real, autorização e grants/constraints, concorrência/versões/CSRF/rollback aditivo, consentimento/retirada, sessões existentes/revogação, UI e ausência de PII nos logs; reutilizar evidências P03-004 para testes não afetados, identificando SHA, repetir regressões relevantes. Preservar volumes dev. Claude: revisão independente única no encerramento (somente leitura). PH: aceite manual e autorização de merge; sem nova bateria integral sem falha concreta, alteração relevante ou exigência oficial.

## 6. Decisões de PH antes de código

Aprovar este schema/contratos candidatos, privilégio/fluxo de publicação, versões/materialidade, estados de consentimento, retenção restrita a fixture sem prazo real inventado, limites do canal simulado, estratégia mínima pt-BR/en-US ou fatia transversal antecedente, e uso de DS executável até promoção dos tokens. Integrar PR #13 em docs/ai por autorização própria. Se qualquer ponto técnico ou jurídico relevante exigir decisão, não habilitar funcionalidade dependente. A aprovação deste plano nunca autoriza publicação real, cadastro funcional, implantação de infraestrutura ou liberação de riscos adiados.
