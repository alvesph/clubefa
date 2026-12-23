# ADR 0018 — Identidade, persistência e isolamento
Data: 23/12/2026. Estado: ACEITO por PH em 23/12/2026 para a direção arquitetural local da P03. Autoriza somente seguir a P03-001 conforme escopo quando instruída no Codex; demais fatias requerem aceite específico. Fundamento: main aaafcae5b27a21d8c5e7c144b29faf625fd25628, PostgreSQL 17, Node 24, NestJS, Next.js e npm workspaces existentes. Sem serviço gerenciado, Redis, infraestrutura de e-mail real ou instalação de dependências neste ADR.

## Identidade — Keycloak self-hosted aprovado por PH em 23/12/2026
- Decisão: Keycloak como IdP separado do monólito de negócio, OIDC, e-mail verificado e políticas MFA. PH priorizou maturidade e segurança, aceita custo operacional do serviço adicional. Segurança depende de configuração e testes, não do nome do produto. Better Auth integrado ao NestJS avaliado e não escolhido; não instalar ambas as opções.
- Em Docker Compose, um container Keycloak, um realm para a plataforma inicialmente, clientes separados por finalidade (web/API e mobile futuro conforme desenho OIDC), não um realm por clube. Reutilizar a instância PostgreSQL existente em desenvolvimento, com banco lógico e credenciais distintos para Keycloak; separar backups e privilégios. A API não consulta tabelas internas do IdP. Não compartilhar credenciais do runtime/migration.
- Fixar imagem/versão estável compatível com PostgreSQL 17 após verificar advisories; não usar latest. Provisionamento declarativo/reproduzível de realm/clientes/políticas sem segredos no Git, sem exportar usuários reais. Console administrativo restrito a operadores; bootstrap admin local controlado, não credencial padrão. Modo dev somente loopback; modo produção/TLS, proxy, hostname, rotação e restore antes de piloto.
- Keycloak autentica; o domínio ClubeFã autoriza clubes e ações. Não duplicar roles por clube no realm nem usar claim JWT como único mecanismo de revogação de staff. MFA de sessão efetivamente verificado, inclusive staff recém-promovido, reautenticação para ações críticas e bloqueio quando IdP/session indisponível conforme policy. Definir validação issuer/audience/assinatura/expiração, janela de token curto e estratégia de revogação (introspecção/estado de sessão para exigência imediata) e testar antes da implementação.
- IdP SaaS: não adotar no MVP; reconsiderar com custos e requisitos. Não fabricar protocolo de autenticação/senha/MFA no domínio.
- Interface de identidade isolada e estável; UserAccount do ClubeFã, vínculo provider/subject único, autorização e papéis de clube no domínio. Não duplicar senha no modelo de aplicação; nenhum vínculo automático por coincidência de e-mail. Troca futura de provedor é projeto de migração (identidades, vinculação segura, eventual redefinição de credenciais e renovação de sessões), não simples alteração de variável.

## Sessão, acesso privilegiado e desenvolvimento — direção aprovada por PH
- Web mesmo origin por roteamento/proxy interno; cookies de sessão HttpOnly, Secure em ambiente TLS, SameSite e proteção CSRF/origin adequada. Sessão persistida e revogável no servidor, sem cache de cookie que atrase revogação; verificar vínculo ativo/capability por operação. Não guardar token de sessão em localStorage. Web e mobile futuro: OIDC Authorization Code + PKCE, state/nonce, redirects estritamente validados; cliente web confidencial server-side/BFF aprovado como direção, cliente mobile público futuro em browser do sistema e storage seguro. Não armazenar refresh token no browser JS; definir e testar logout/revogação e proteção CSRF.
- E-mail verificado, limitação por tentativas e recuperação com token curto de uso único, mensagens genéricas contra enumeração. MFA obrigatório para todo staff e operação; TOTP e códigos de recuperação controlados candidatos a validar na P03-004, reautenticação em ações críticas, testar login, convite, recuperação, alteração de fator, revogação e contas sociais futuras. Torcedor comum MFA opcional. Nenhum endpoint dev com bypass de autenticação.
- SMTP local de teste do Keycloak (captura isolada) ou adapter validado exclusivamente dev/test (inbox isolado ou captura em harness sem público, nunca log de tokens); entrega real e custo/credenciais/antifraude antes de piloto. Não armazenar tokens em relatórios. Configuração por ambiente com falha fechada. Nenhum envio real no MVP local.
- TTLs, configuração da sessão, biblioteca OIDC compatível, métodos MFA/recovery e comportamento de logout/introspecção são critérios de revisão técnica antes de liberar P03-004; política de conta/idade/consentimento antes de dados reais, recuperação do titular e bootstrap/revogação de operadores antes de P03-007/008. Não bloquear modelagem sintética P03-001 por detalhes de fluxos não implementados. Não declarar conformidade jurídica.

## Backend — NestJS mantido, aprovado por PH
A fundação aceita já usa NestJS/TypeScript, módulos/guards/contratos, npm, OTel e Docker testados. Decisão de continuidade: manter NestJS para CRUD, autorização, calendário, mural e gestão; evitar refazer a P02 e preservar o compartilhamento de contratos e tooling TypeScript. Go também é viável, com binário compilado e concorrência por goroutines, potencialmente menor custo de runtime a medir; ambos aceitam OIDC e PostgreSQL. Go não escolhido neste MVP. Qualquer mudança posterior exigirá ADR separado, revisão de toolchain, persistência, contratos, OTel e testes; não criar segundo backend. Sem evidência de benchmark, não afirmar superioridade de desempenho ou segurança. Go pode ser avaliado futuramente para ingestão/workers somente quando medição justificar extração, sem microserviço antecipado.

## Persistência — Drizzle aprovado por PH
PostgreSQL compartilhado existente. Drizzle ORM/Kit com driver PostgreSQL atual (verificar compatibilidade), estável e pinado, migrations SQL versionadas/revisadas, inclusive SQL customizado para constraints/políticas. Alternativas Prisma/TypeORM ou SQL + ferramenta de migrations avaliadas e não escolhidas agora; não exigir mudança do driver existente sem motivo. Proibir schema sync/push automático em ambientes persistentes, usar job/comando explícito de migration com usuário separado e controle de versão. Alterações aditivas e testes em DB descartável e restore/migração compatível antes de piloto. Backups e impacto de rollback documentados.

## Isolamento — RLS e autorização no servidor aprovados por PH
- Banco compartilhado, contas globais/catálogo global separados de tabelas privadas por tenant. Autorizar actor/tenant/capability no backend, filtrar por tenant em repository e constraints/FKs compostas quando necessário, inclusive relacionamentos e mídia; não confiar em input de tenant.
- RLS em tabelas privadas de tenant como segunda barreira, DENY por padrão, políticas explícitas SELECT/INSERT/UPDATE/DELETE e transação com contexto derivado de autorização real e escopo local à transação, não sessão persistente do pool. Não usar superuser, owner ou BYPASSRLS em runtime; FORCE RLS em tabelas aplicáveis, migration role separado. RLS não resolve sozinho autorização nem é fronteira contra SQL arbitrário com o mesmo usuário runtime; consultas parametrizadas, grants mínimos e teste de concorrência/reuso de pool obrigatórios. Não ativar indiscriminadamente em tabelas globais.
- Projeções públicas específicas e allowlist, sem bypass genérico. Operações globais próprias com política/escopo explícitos e auditar; nenhum operador recebe acesso global apenas pelo papel de clube. Testes sem contexto, tenant A/B, ID/slug alterado, replay, concorrência, sessão revogada, grant indevido, conexão reutilizada, role runtime e acesso de proprietário.
- Alternativas: apenas guard/repository (menor esforço mas falha de filtro pode expor dados), DB/schema por tenant (maior isolamento operacional, complexidade não justificada agora). Reconsiderar com dados e exigências concretas.

## Verificação institucional
Catálogo público canônico; solicitação de inclusão e de propriedade são coisas distintas. Revisão humana com evidências privadas/mínimas e verificação independente dos canais institucionais. Aprovação transacional de único tenant oficial e titular; pending não abre editor, domínio de e-mail não comprova titularidade, não há selo por pagamento. Operador com capacidade global de revisão específica, MFA e bootstrap controlado, revogação e auditoria. Transferência/disputa/recuperação requer procedimento separado; retenção e direitos/licenças aprovados antes de dados reais. Fixture sintética de dois clubes no dev; sem importação de ativos reais.

## Gate P03-000
PH aprovou Keycloak, NestJS, Drizzle/SQL migrations, PostgreSQL RLS e OIDC com sessão server-side, MFA staff/operação e e-mail local. Direção arquitetural aceita e P03-001 elegível sob instrução explícita no Codex. A matriz de permissões e contratos permanecem baseline candidato para refinamento por tarefa; nenhum grant novo aprovado implicitamente. Verificação de compatibilidade/licença/advisories de Drizzle/driver antes de alteração da P03-001; imagem Keycloak estável compatível, biblioteca OIDC, política completa de sessão/TTLs/MFA/recuperação e comportamento comprovado revogação/indisponibilidade antes de P03-004 com acesso real. Introspecção quando exigida e checagem de sessão/vínculo a cada operação protegida; falhar fechado, sem depender de JWT antigo. Validar mecanismo efetivo (não presumir que logout invalida automaticamente tokens); usar OIDC Authorization Code + PKCE, state e nonce conforme RFC 9700. Verificação institucional e bootstrap antes de respectivas tarefas; política de idade/privacidade/evidência, e-mail externo e hardening antes de piloto com pessoas reais. Não instalar dependências nem executar código neste ADR. Se incompatibilidade ou decisão irreversível, parar e pedir aceite. Após implementação, rollback por fatia e migração compatível; sem rollback destrutivo automático.

## Fontes de avaliação (consultadas 23/12/2026)
- https://better-auth.com/docs/integrations/nestjs
- https://better-auth.com/docs/integrations/expo
- https://better-auth.com/docs/plugins/2fa
- https://better-auth.com/docs/concepts/session-management
- https://better-auth.com/docs/concepts/email
- https://www.keycloak.org/docs/latest/server_admin/index.html
- https://www.keycloak.org/securing-apps/oidc-layers
- https://www.rfc-editor.org/rfc/rfc9700.html
- https://www.keycloak.org/server/db
- https://www.keycloak.org/server/containers
- https://www.keycloak.org/server/configuration-production
- https://docs.nestjs.com/guards
- https://docs.nestjs.com/fundamentals/dynamic-modules
- https://go.dev/doc/effective_go
- https://www.keycloak.org/high-availability/single-cluster/concepts-memory-and-cpu-sizing
- https://orm.drizzle.team/docs/kit-custom-migrations
- https://www.postgresql.org/docs/17/ddl-rowsecurity.html

Nenhuma afirmação de integração testada, versionamento definitivo ou custo medido do ClubeFã. Revisar as versões e advisories no momento da aprovação.
