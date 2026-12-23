# ADR 0018 — Identidade, persistência e isolamento
Data: 23/12/2026. Estado: PROPOSTO, em discussão P03-000. Não autoriza código. Fundamento: main aaafcae5b27a21d8c5e7c144b29faf625fd25628, PostgreSQL 17, Node 24, NestJS, Next.js e npm workspaces existentes. Sem serviço gerenciado, Redis, infraestrutura de e-mail real ou instalação de dependências neste ADR.

## Identidade — alternativas e recomendação condicional
- Better Auth integrado ao NestJS: candidato preferencial pelo formato biblioteca e uso do PostgreSQL; mantém menos processos. Possui documentação de integração NestJS mantida pela comunidade, integração Expo e 2FA. Validar middleware/compatibilidade, versões estáveis mantidas, licenças, vulnerabilidades, hooks e testes de todos os fluxos antes de decidir. A documentação de 2FA ressalva que métodos sem credencial como OAuth, magic link e passkey não são bloqueados pela política padrão; não permitir login privilegiado sem MFA comprovado na sessão. Inicialmente somente e-mail/senha verificados; social e passkeys são evolução subordinada ao mesmo gate, não padrão.
- Keycloak self-hosted: candidato alternativo com OIDC, fluxos configuráveis, fatores e recuperação; exige processo/serviço adicional, operação, backup e upgrade próprios. Conhecimento prévio de PH reduz aprendizado, não elimina custo operacional. Avaliar se a biblioteca não cumprir gate.
- IdP SaaS: não adotar no MVP; reconsiderar com custos e requisitos. Não fabricar protocolo de autenticação/senha/MFA no domínio.
- Interface de identidade isolada e estável; UserAccount do ClubeFã, vínculo provider/subject único, autorização e papéis de clube no domínio. Não duplicar senha no modelo de aplicação; nenhum vínculo automático por coincidência de e-mail. Troca futura de provedor é projeto de migração (identidades, vinculação segura, eventual redefinição de credenciais e renovação de sessões), não simples alteração de variável.

## Sessão, acesso privilegiado e desenvolvimento
- Web mesmo origin por roteamento/proxy interno; cookies de sessão HttpOnly, Secure em ambiente TLS, SameSite e proteção CSRF/origin adequada. Sessão persistida e revogável no servidor, sem cache de cookie que atrase revogação; verificar vínculo ativo/capability por operação. Não guardar token de sessão em localStorage. Mobile após web com mecanismo seguro validado, OIDC Authorization Code + PKCE quando IdP OIDC; não inventar fluxo.
- E-mail verificado, limitação por tentativas e recuperação com token curto de uso único, mensagens genéricas contra enumeração. MFA obrigatório staff/operação; TOTP e códigos de recuperação controlados candidatos, reautenticação em ações críticas, testar login, convite, recuperação, alteração de fator, revogação e contas sociais futuras. Torcedor comum MFA opcional. Nenhum endpoint dev com bypass de autenticação.
- Mail adapter local exclusivamente dev/test (inbox isolado ou captura em harness sem público, nunca log de tokens); entrega real e custo/credenciais/antifraude antes de piloto. Não armazenar tokens em relatórios. Configuração por ambiente com falha fechada. Nenhum envio real no MVP local.
- Sessões e TTLs, política de conta/idade/consentimento, recuperação do titular e bootstrap/revogação de operadores permanecem para aprovação detalhada. Não declarar conformidade jurídica.

## Persistência — proposta
PostgreSQL compartilhado existente. Drizzle ORM/Kit com driver PostgreSQL atual (verificar compatibilidade), estável e pinado, migrations SQL versionadas/revisadas, inclusive SQL customizado para constraints/políticas. Alternativas Prisma/TypeORM ou SQL + ferramenta de migrations: comparar maturidade, previsibilidade, compatibilidade com transações, pool e auditoria; não exigir mudança do driver existente sem motivo. Proibir schema sync/push automático em ambientes persistentes, usar job/comando explícito de migration com usuário separado e controle de versão. Alterações aditivas e testes em DB descartável e restore/migração compatível antes de piloto. Backups e impacto de rollback documentados.

## Isolamento — proposta
- Banco compartilhado, contas globais/catálogo global separados de tabelas privadas por tenant. Autorizar actor/tenant/capability no backend, filtrar por tenant em repository e constraints/FKs compostas quando necessário, inclusive relacionamentos e mídia; não confiar em input de tenant.
- RLS em tabelas privadas de tenant como segunda barreira, DENY por padrão, políticas explícitas SELECT/INSERT/UPDATE/DELETE e transação com contexto derivado de autorização real e escopo local à transação, não sessão persistente do pool. Não usar superuser, owner ou BYPASSRLS em runtime; FORCE RLS em tabelas aplicáveis, migration role separado. RLS não resolve sozinho autorização nem é fronteira contra SQL arbitrário com o mesmo usuário runtime; consultas parametrizadas, grants mínimos e teste de concorrência/reuso de pool obrigatórios. Não ativar indiscriminadamente em tabelas globais.
- Projeções públicas específicas e allowlist, sem bypass genérico. Operações globais próprias com política/escopo explícitos e auditar; nenhum operador recebe acesso global apenas pelo papel de clube. Testes sem contexto, tenant A/B, ID/slug alterado, replay, concorrência, sessão revogada, grant indevido, conexão reutilizada, role runtime e acesso de proprietário.
- Alternativas: apenas guard/repository (menor esforço mas falha de filtro pode expor dados), DB/schema por tenant (maior isolamento operacional, complexidade não justificada agora). Reconsiderar com dados e exigências concretas.

## Verificação institucional
Catálogo público canônico; solicitação de inclusão e de propriedade são coisas distintas. Revisão humana com evidências privadas/mínimas e verificação independente dos canais institucionais. Aprovação transacional de único tenant oficial e titular; pending não abre editor, domínio de e-mail não comprova titularidade, não há selo por pagamento. Operador com capacidade global de revisão específica, MFA e bootstrap controlado, revogação e auditoria. Transferência/disputa/recuperação requer procedimento separado; retenção e direitos/licenças aprovados antes de dados reais. Fixture sintética de dois clubes no dev; sem importação de ativos reais.

## Gate P03-000
PH aprova alternativas e limites, versão estável compatível e política de sessão/privacidade/recovery/operador acordadas, matriz de permissão e contratos revistos. Se necessária prova de compatibilidade, pedir autorização de tarefa isolada não produtiva e registrar resultado; não instalar ou iniciar P03-001 por conta própria. Rollback antes de implementar consiste em revisar esta proposta. Após implementação, rollback por fatia e migração compatível, revogação de sessões em caso de mudança de identidade e restore exercitado quando aplicável.

## Fontes de avaliação (consultadas 23/12/2026)
- https://better-auth.com/docs/integrations/nestjs
- https://better-auth.com/docs/integrations/expo
- https://better-auth.com/docs/plugins/2fa
- https://better-auth.com/docs/concepts/session-management
- https://better-auth.com/docs/concepts/email
- https://www.keycloak.org/docs/latest/server_admin/index.html
- https://www.keycloak.org/high-availability/single-cluster/concepts-memory-and-cpu-sizing
- https://orm.drizzle.team/docs/kit-custom-migrations
- https://www.postgresql.org/docs/17/ddl-rowsecurity.html

Nenhuma afirmação de integração testada, versionamento definitivo ou custo medido do ClubeFã. Revisar as versões e advisories no momento da aprovação.
