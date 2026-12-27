# ClubeFã — Web Foundation
Scaffold web-first (0.1.0, não release), Next.js/NestJS/PostgreSQL local, npm workspaces, Docker Compose, Storybook. Não é aplicação de negócio; telas/estados são laboratório de componentes, sem times reais, autenticação ou dados de produção.
 
Planejamento: PR #3, SHA documental `2a170d3e22a331e9d677ca7185f91e8ab7e0848e`; manter documentação separada. 

## Docker local
Requisitos Docker Engine + Compose v2, portas localhost 3000/3001/6006 livres.
Para validar a P03-001 sem alterar um ambiente existente, use `bash scripts/test-compose.sh`. O script gera senhas temporárias e usa projeto, rede, portas e banco próprios.

Em um **ambiente novo**, prepare o .env local a partir de .env.example com três senhas distintas, aleatórias e URL-safe (POSTGRES_PASSWORD, RUNTIME_PASSWORD e MIGRATION_PASSWORD). Preserve o arquivo local. O entrypoint do PostgreSQL cria as roles somente em volume vazio. Em volumes anteriores à P03, não recrie serviços nem aplique SQL sem autorização específica, backup e preparação das roles. As credenciais de bootstrap da P02 não servem para o novo runtime.
```sh
docker compose config --quiet
docker compose build
docker compose up -d --wait db
# Exportar MIGRATION_DATABASE_URL do migrator conforme a seção de persistência.
: "${MIGRATION_DATABASE_URL:?URL de migration obrigatória}"
docker compose run --rm --no-deps -T -e DATABASE_URL= -e MIGRATION_DATABASE_URL api npm run db:migrate -w @clubefa/api && unset MIGRATION_DATABASE_URL && docker compose up -d --wait
docker compose ps
docker compose --profile storybook up --build -d storybook
```
- Web: http://localhost:3000
- API liveness: http://localhost:3001/api/v1/health/live
- API readiness: http://localhost:3001/api/v1/health/ready (consulta PostgreSQL)
- Storybook: http://localhost:6006
- DB apenas rede Compose; volume nomeado persistente. Nunca publicar o conteúdo do .env nem a saída de configuração com segredos.
- Logs: `docker compose logs -f api web`. Parar: `docker compose --profile storybook down` (preserva volume; não usar -v sem intenção explícita).
- OTel desligado por default, logs JSON stdout. Ativação de teste local: OTEL_SDK_DISABLED=false e OTEL_TRACES_EXPORTER=console, OTEL_METRICS_EXPORTER=console; sinal log continua stdout. Sem Collector, exportador externo, auth ou API comercial.
 
## Verificação sem Docker
Node 24 e npm 11; `npm ci`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`. API precisa DATABASE_URL; web precisa API_INTERNAL_URL no runtime. `npm run storybook` para catálogo. Health live não depende de DB; readiness retorna 503 se DB inacessível. 
Não há CI/deploy/hosting. Imagens base com tag de versão para desenvolvimento, digest imutável e política de backup/restore são gates antes do piloto. Nenhum dado real.

Mídia: somente placeholders neutros/ícones licenciados neste scaffold. Catálogo real de clubes/estádios sem escudos/fotos até comprovação de direitos; política proposta no commit documental.

Ativos de biblioteca: licenças Inter (SIL OFL 1.1) e Lucide (ISC) preservadas em apps/web/public/licenses. Não contém escudos, fotografias externas ou marca visual de clubes.

Validação local do scaffold: `npm run typecheck`, `npm run lint`, `npm test` (7 básicos + 1 PostgreSQL opcional, HTTP/trace console inclusive), `npm run build` e `node scripts/smoke-web.cjs`. PostgreSQL 17.12 real validado fora de Docker (readiness 200/503/200 durante parada e retorno, persistência após reinício); pares de contraste fundamentais aprovados; smoke Chromium 320/390/768/1440 aprovado com navegador local temporário. Não substituem execução Docker nem revisão manual de acessibilidade/Storybook; gate fase 2 permanece pendente até rodar Compose em host Docker. Storybook pode reportar avisos de bundle do próprio catálogo/ diretivas de cliente, sem falha de build.

## Gate do Docker (projeto descartável)
No WSL com Docker ativo, execute `bash scripts/test-compose.sh`. Usa projeto Compose exclusivo, DB de teste, portas 13000/13001/16006 (sobrescrever com GATE_WEB_PORT/GATE_API_PORT/GATE_STORYBOOK_PORT se necessário), não usa .env normal e remove somente containers/volume do projeto temporário ao terminar. Verifica build, health real, frontend, Storybook e reinício/persistência. O comando não faz deploy. Em host sem Docker, opcionalmente execute `CLUBEFA_TEST_DATABASE_URL=postgresql://... npm test` com banco de teste explícito para validar readiness real (consulta read-only); sem a variável o teste é pulado.

Smoke responsivo (opcional, local): `npm ci`, `npx playwright install chromium` e, com web/API/banco de teste ativos, `npm run test:browser`. Valida 320/390/768/1440 px, light/Dracula, ausência de overflow horizontal, teclado, loading e campo de formulário. Não é certificação WCAG nem substitui testes manuais do Storybook. O binário do navegador de teste não é baixado no Dockerfile. Sem instalação global; Playwright é dependência dev versionada.

## Verificações da fundação (P02-002)

- Depois de `npm run build`, executar `node scripts/smoke-web.cjs`. Usa uma API fictícia em loopback e testa disponibilidade, falha e sinais locais com o SDK desligado e ligado. A instrumentação é explícita, restrita às operações de saúde e à consulta de prontidão da web. Não passar dados reais aos testes.
- Os builds da API e da web geram o mesmo identificador a partir das entradas de código, configuração e lockfile. Conferir o cabeçalho `X-Build-Id` em ambos os health checks. O gate Compose compara os IDs sem alterar o JSON. O ID identifica o conjunto de fontes e não substitui o digest da imagem.
- CI mínimo acordado para PRs de código inclui typecheck, lint, testes e build. O gate Compose local é obrigatório. Nenhum pipeline configurado nesta etapa.
- Dívida técnica de Docker — medir e reduzir o custo do `chown -R` na camada compartilhada (389 s na primeira validação), preservando permissões de execução sem root, lockfile e isolamento.
- Com Playwright e Chromium instalados, web, API, banco de teste e Storybook ativos, rodar `npm run test:browser` e `node scripts/smoke-storybook.cjs`. Para portas alternativas em loopback, definir `CLUBEFA_WEB_URL` e `CLUBEFA_STORYBOOK_URL`. O smoke de telemetria web pode aguardar até 75 s pelo ciclo do exportador de console.

## Persistência global de identidade (P03-001)

- `npm ci` e `npm run build -w @clubefa/api` preparam a API. O runtime usa DATABASE_URL com a role clubefa_runtime, sem DDL, escrita ou leitura de contact_email. A readiness verifica conexão, role e metadados obrigatórios da identidade. Retorna 503 se faltarem tabelas, colunas, tipos compatíveis, nulabilidade, permissões de leitura previstas, chaves primárias, FK, unicidade externa, check nomeado de status ou triggers de metadados. Não lê dados pessoais nem o histórico do Drizzle. Não detecta toda divergência possível, como alterações internas de funções ou expressões de checks.
- Para alterar o schema, gerar offline com `npm run db:generate -w @clubefa/api -- --name nome_da_alteracao` e revisar SQL e metadados em apps/api/migrations. Revisar também schemas, triggers e grants customizados. Não editar migrations já aplicadas nem usar push.
- Para um banco novo autorizado, fornecer MIGRATION_DATABASE_URL da role clubefa_migrator somente ao processo de migration. Na rede Compose o host da URL é db. Com a variável exportada no shell de operação, usar `docker compose run --rm --no-deps -T -e DATABASE_URL= -e MIGRATION_DATABASE_URL api npm run db:migrate -w @clubefa/api`. Remover a variável do shell ao terminar. O histórico do Drizzle fica separado em drizzle. A API não executa essa etapa no startup.
- O gate descartável aplica novamente o SQL pelo mecanismo versionado, confere o hash do histórico e roda tests/identity.integration.cjs antes e depois do restart. Dados sintéticos existem somente no teste. O override de esbuild em @esbuild-kit/core-utils evita a versão transitiva afetada por GHSA-67mh-4wv8-2f99. Rever quando o Kit retirar o loader legado.

### Atualização P02 → P03-002 e retorno à P02

Ensaio reproduzível com Docker e Bash na raiz do repositório. Use imagens locais de confiança. Para gerar a imagem P02 a partir da main histórica e testar a revisão atual, execute

```bash
git archive aaafcae5b27a21d8c5e7c144b29faf625fd25628 | docker build --target api -t cf-p02-api -
docker build --target api -t cf-p03-api .
bash scripts/test-identity-upgrade.sh cf-p02-api cf-p03-api
```

O script exige o Build ID P02 `61783a175a62f35220fe`. Também aceita a imagem API gerada pelo gate Compose como segundo argumento. Usa rede interna sem portas publicadas e três volumes anônimos PostgreSQL 17. Remove os recursos do ensaio e o dump temporário na saída normal. A P02 não tinha tabelas de negócio. A prova usa `gate_probe(42)` do gate antigo e uma tabela sintética com sequência, texto acentuado e nulo. As falhas induzidas pelo script são exclusivas do ensaio.

**Procedimento operacional em cópia, somente com autorização específica**

1. Registre versões, imagens P02, configuração e inventário de bancos, owners, roles, extensões e permissões. Suspenda gravações e mantenha a origem intacta. Registre contagens, hashes ordenados e posições das sequências. O dump de um banco não inclui roles globais. Interrompa se houver dependências sem plano de restauração, roles novas já existentes ou outros consumidores afetados pela revogação de privilégios de PUBLIC.
2. Em diretório restrito com `umask 077`, execute `pg_dump -Fc -U "$POSTGRES_USER" -d "$POSTGRES_DB" > p02.dump` na origem. Gere `sha256sum p02.dump > p02.sha256` e valide `pg_restore --list p02.dump`. Proteja e retenha uma cópia cifrada fora do host junto do checksum confiável. Não publique dumps ou senhas.
3. Prepare cluster PostgreSQL 17 separado, volume novo, mesmo banco vazio e owners equivalentes, sem inicializador P03. Confirme o destino em cada conexão. Confira `sha256sum -c p02.sha256` e execute no destino `pg_restore --exit-on-error --single-transaction -U "$POSTGRES_USER" -d "$POSTGRES_DB" p02.dump`. Reconcilie os dados com a origem antes de continuar.
4. Exporte senhas distintas e aleatórias no shell restrito. No container PostgreSQL restaurado com POSTGRES_USER, POSTGRES_DB e POSTGRES_PASSWORD configurados, execute uma única vez a partir do host `docker exec -i -e RUNTIME_PASSWORD -e MIGRATION_PASSWORD "$DESTINO" bash -s < scripts/init-identity.sh`. O entrypoint não repete essa etapa em volume existente. Revise os grants. Antes da migration, a API P03 com clubefa_runtime deve responder live 200 e ready 503.
5. Na rede isolada do destino, forneça a URL do migrator apontando para a cópia somente ao job `docker run --rm --network "$REDE" -e MIGRATION_DATABASE_URL "$IMAGEM_API" npm run db:migrate -w @clubefa/api`. Remova as variáveis sensíveis do shell. Confira três entradas (identity, clubs e auth) em drizzle.__drizzle_migrations com o migrator, live e ready 200 com o runtime e reconciliação após reinício. Só direcione tráfego após aceite e sem divergências.

**Rollback** — mantenha gravações suspensas. Em caso de falha, isole a cópia P03 e preserve seu histórico. Retome a origem intacta com imagem e configuração P02 ou repita o passo 3 em outro volume limpo e conecte a API P02 à restauração. Exija live e ready 200 e repita a reconciliação antes de liberar tráfego. Se houve escritas após a troca, preserve também o estado novo e interrompa o retorno até reconciliar os deltas com aprovação. Não apague volumes, tabelas ou histórico de migrations.

## Catálogo e tenant canônico (P03-002)

O módulo interno Clubs possui o schema clubs. A migration aditiva 0001_clubs mantém 0000_identity intacta. Aplique pelo job explícito acima, somente em destino autorizado. A readiness inspeciona metadados das três tabelas e constraints essenciais. A API não recebe privilégios sobre o schema. Não há endpoint, serviço de ativação ou acesso oficial.

A chave canônica interna é opaca e comparada exatamente. Homônimos são permitidos. A função reviewCandidates sugere revisão por referência idêntica ou nome/alias normalizado com mesma localização e modalidade. Não funde registros. Ausência de tenant representa entrada não reivindicada. O banco recebe apenas slugs já normalizados em ASCII, sem gerar ou corrigir valores. Violações 23505 identificam o conflito pela constraint. Suspensão ou retirada preserva a reserva. A data de verificação é uma pré-condição estrutural de active. Aprovação institucional e sua vigência exigirão o fluxo futuro. Apenas o placeholder neutral foi autorizado.

O gate descartável executa tests/clubs.integration.cjs antes e depois do reinício, inclusive concorrência em conexões distintas. No rollback para P03-001, interrompa os escritores, restaure a imagem anterior e preserve o schema aditivo e o histórico. Não remova migrations aplicadas. Antes de retomar, confira health e reconcilie as identidades. O ensaio de retorno à P02 em cópia separada continua disponível acima.

Na P03-002 o Nest não registra nem exporta ClubsRepository. Apenas o teste de integração descartável instancia o repositório com uma interface de consulta Drizzle explícita. A conexão de migration nunca é injetada na API. A integração com o runtime depende de uma política de acesso aprovada e implementada.

A constraint club_verification exige verifiedAt para status active. Esses campos são invariantes estruturais e não autorizam gestão, publicação ou selo. Aprovação institucional vigente, MFA, titularidade e auditoria dependem das tarefas posteriores.

## P03-003 — isolamento de tenants

Inventário no commit base a01a722. identity.user_account e identity.external_identity são globais. clubs.registry_entry é o catálogo global. clubs.club identifica o próprio tenant. clubs.club_branding contém somente o placeholder neutro. As tabelas de clubs continuam sem acesso pelo runtime. O histórico drizzle é operacional. Nenhuma dessas tabelas representa dados privados de negócio dentro de um tenant. Não há migration, alteração de grants ou RLS de produção nesta fatia. A readiness existente consulta metadados e independe do harness.

TenancyModule exporta apenas TenantTransactions. A política da API não possui identidade autenticada nem permissões, portanto nega todas as operações antes de obter uma conexão. O adaptador interno futuro deverá resolver a identidade autenticada e o vínculo vigente do mesmo ator e tenant, considerando revogação e requisitos da ação. Não aceitar papel ou vínculo do cliente. Nem status, data de verificação ou slug concedem acesso. TenantExecutor expõe somente tenantId e action imutáveis. A composição do serviço é fixa no código. Não há provider Nest, parâmetro de requisição, variável ou flag para escolher Authority, grants ou fábrica de repositórios. Alterar essa composição exige mudança de código e revisão.

A porta interna RepositorySql.query(sql, values) é exclusiva de repositórios internos auditados, vinculados pela infraestrutura à mesma transação. Controllers, DTOs, callbacks de aplicação e entradas externas nunca devem receber a porta ou definir a estrutura SQL. Manter o SQL no repositório, parametrizar valores, filtrar pelo tenant e expor somente operações de domínio revisadas. Não repassar cliente, pool ou callbacks de SQL. A separação de módulos e a revisão de imports não isolam código malicioso que já execute no processo. Aguardar todas as consultas antes de sair do callback. Nunca compartilhar o executor, executar SQL recebido externamente ou mudar o contexto manualmente.

O executor usa BEGIN e set_config local parametrizado para ator, tenant e ação na mesma conexão. Commit ou rollback encerram o escopo. Falha de rollback descarta a conexão. Os eventos tenant.transaction registram apenas resultado, sem PII, parâmetros ou erros SQL. Não substituem auditoria institucional. GUCs são configuráveis pelo próprio runtime. RLS não protege contra execução arbitrária de SQL por essa role. A política de aplicação e o controle de acesso ao executor são indispensáveis. Superusers e roles BYPASSRLS também não são contidos por FORCE.

Execute bash scripts/test-compose.sh. O diretório tests/tenancy fica fora da imagem e é montado somente para testes. A tabela de prova, as permissões CRUD e os atores sintéticos existem apenas no projeto descartável. A prova usa ENABLE e FORCE, políticas por comando e chaves compostas. Uma escrita que também consulta linhas precisa da política de SELECT para localizar as linhas do próprio escopo. A abrangência de leitura e escrita será definida por recurso quando houver tabelas privadas reais. Para cada nova tabela privada, revisar explicitamente grants, políticas, constraints, joins, erros e testes de isolamento antes de permitir uso.

Para retornar à P03-002 basta restaurar a imagem anterior e conferir health e dados. Não há SQL a desfazer. Não usar o volume de desenvolvimento para ensaios.

## P03-004 · Laboratório local de autenticação

Use somente fixtures locais. O projeto `cf-p004-lab` usa seu próprio PostgreSQL e a autoridade certificadora local do Caddy. Não use o arquivo .env de desenvolvimento. Os comandos abaixo pressupõem Bash, Docker Compose e UID 1000. Em uma nova sessão de terminal defina a função novamente.

```bash
auth_lab() {
  docker compose --env-file .auth-lab/compose.env -p cf-p004-lab -f compose.auth.yaml "$@"
}
```

Primeira inicialização em diretório sem .auth-lab e com volumes novos do laboratório, exclusivamente. O provisionamento falha se os arquivos já existirem. A importação do Keycloak ignora um realm existente. Alterar o JSON não atualiza um realm já importado.

```bash
bash auth-lab/prepare.sh
auth_lab run --rm -T provision
auth_lab build kit browser edge smtp
auth_lab up -d db edge smtp kit
bash auth-lab/fonts.sh
auth_lab up -d idp
auth_lab exec -T kit npm run build -w @clubefa/api
bash auth-lab/migrate.sh
auth_lab cp edge:/data/caddy/pki/authorities/local/root.crt .auth-lab/root.crt
chmod 600 .auth-lab/root.crt
auth_lab up -d api web browser
```

Rotina com os volumes existentes

```bash
auth_lab up -d db edge smtp kit
bash auth-lab/fonts.sh
auth_lab up -d idp api web browser
auth_lab --profile tools ps
auth_lab --profile tools stop
# Para reconstruir e iniciar novamente
auth_lab build kit browser edge smtp
auth_lab up -d db edge smtp kit
bash auth-lab/fonts.sh
auth_lab up -d idp api web browser
```

Preserve os volumes e .auth-lab juntos. O diretório privado inclui segredos e o JSON de importação. Nunca envie esses arquivos, mensagens do Mailpit ou capturas de URLs de callback. Importar somente o certificado público .auth-lab/root.crt em perfil de navegador exclusivo de teste, após comparar a impressão digital com `openssl x509 -in .auth-lab/root.crt -noout -fingerprint -sha256`. Remover a confiança ao terminar. Não ignorar avisos TLS.

### Validação por PH

1. Abra https://app.localhost:8443/entrar e use as duas linhas de .auth-lab/acesso.txt como usuário e senha. Mailpit fica em http://127.0.0.1:8025. O login em https://id.localhost:8443 segue a escolha Light ou Dracula enviada pela aplicação. O tema só lê a preferência visual.
2. Confira os dois temas, zoom de 200%, largura de 320 px, foco visível, Tab, Shift+Tab e Enter. Com NVDA no Windows, use H para títulos, F para campos e B para botões. Verifique nomes, ordem, erro e anúncio da confirmação de sessão.
3. Abra duas abas. Verifique a sessão, saia em uma aba e retorne à outra. Recarregar não deve recuperar a sessão. Verifique também o aviso em /entrar?erro=acesso.

### Verificações reproduzíveis

Aguarde a disponibilidade de web, API e IdP. Copie o Playwright do kit sempre que recriar o navegador. O primeiro login com --otp verifica o e-mail via Mailpit. Execuções posteriores usam a conta já verificada. Execute os ensaios de falha sem outros usuários no laboratório.

```bash
auth_lab exec -T kit tar cf - node_modules/playwright node_modules/playwright-core | auth_lab exec -T browser tar -C /tmp -xf -
auth_lab cp auth-lab/browser.cjs browser:/tmp/browser.cjs
auth_lab exec -T browser node /tmp/browser.cjs
auth_lab exec -T browser node /tmp/browser.cjs --otp
auth_lab exec -T browser node /tmp/browser.cjs --negative
auth_lab exec -T browser node /tmp/browser.cjs --refresh
bash auth-lab/faults.sh
bash auth-lab/restore-test.sh
```

Veja o [registro de pendências da P03-004](auth-lab/PENDENCIAS.md). **A P03-004 não está concluída.**

- **Sessão e autorização:** o resolvedor de tenant consulta a sessão a cada avaliação. Não há vínculos nem grants de gestão; somente a sessão normal está habilitada. Cadastro permanece bloqueado.
- **MFA e recuperação:** TOTP é apenas fator de login normal. Step-up privilegiado foi adiado, não corrigido; recuperação de senha, MFA ou conta permanece desabilitada até existir processo aprovado e executável.
- **Administração:** não há custodiante nomeado. O console público permanece fechado; bootstrap administrativo é temporário e local.
- **Senhas e imagens:** a política nativa permanece sem extensão. A lacuna de bloqueio por primeiro nome não foi corrigida e impede uso com dados reais. Imagens atuais ficam isoladas em loopback, sem troca ou rebuild nesta fase.
- **Abuso:** o IdP possui proteção contra força bruta e os limites BFF por endereço são compartilhados no loopback; não há garantia equivalente em todas as rotas diretas. A equivalência temporal não foi comprovada e permanece risco residual.
- **Aceite visual e bloqueios:** a revisão básica foi aprovada por PH em 25/12/2026; NVDA e zoom nativo continuam pendentes e impedem fechar A11. A13 aguarda confirmação externa do GitGuardian; A14 continua com a lacuna de política de senha não corrigida.

### Atualização e retorno

Antes de trocar imagens confira digests e advisories, restaure os dois bancos em isolamento e teste o novo realm em volume novo. O ensaio de restore cria cópias sem acesso público, revoga sessões na cópia de domínio e fecha ambas para conexões. Não aponta serviços para as cópias. Nunca reabrir um backup com sessões antigas. Antes de restaurar serviço, invalidar também sessões no IdP, rotacionar segredos e exigir novo login. Para voltar à base anterior, parar o laboratório, manter os volumes isolados e usar a imagem anterior sem SESSION_DATABASE_URL. A migration 0002 é aditiva. Não executar downgrade de Keycloak no banco atualizado nem remover tabelas.

### Confiança TLS temporária na P03-004

A CA do laboratório pode assinar outros nomes. Prefira um perfil Firefox descartável e exclusivo para testes. Não use lojas de máquina ou políticas corporativas. Importe somente o certificado público. Nunca copie o volume ca, arquivos .key, o realm ou .auth-lab inteiro. Não prossiga diante de divergência de impressão digital, data, cadeia ou nome DNS.

No WSL2, na raiz do repositório, confira o SHA-256 do certificado diretamente no serviço e no arquivo local. Os dois devem coincidir.

```bash
auth_lab cp edge:/data/caddy/pki/authorities/local/root.crt - | tar -xO | openssl x509 -noout -fingerprint -sha256
openssl x509 -in .auth-lab/root.crt -noout -fingerprint -sha256 -dates
curl --cacert .auth-lab/root.crt -fsS -o /dev/null https://app.localhost:8443/entrar
curl --cacert .auth-lab/root.crt -fsS -o /dev/null https://id.localhost:8443/realms/clubefa/.well-known/openid-configuration
```

No WSL não há necessidade de alterar a confiança global. O Chromium automatizado cria uma base NSS temporária e a remove ao sair. Para um navegador Windows, abra no Explorer o caminho mostrado por `wslpath -w "$PWD/.auth-lab/root.crt"`. Copie somente esse arquivo para a pasta Downloads com o nome clubefa-lab.crt. Confira no PowerShell o hash do certificado DER, ignorando os dois-pontos ao comparar.

```powershell
$arquivo = Join-Path $HOME 'Downloads\clubefa-lab.crt'
$ca = [System.Security.Cryptography.X509Certificates.X509Certificate2]::new($arquivo)
[BitConverter]::ToString([System.Security.Cryptography.SHA256]::Create().ComputeHash($ca.RawData)).Replace('-',':')
$ca.Thumbprint
```

No Firefox do perfil de teste, abra Configurações → Privacidade e Segurança → Certificados → Ver certificados → Autoridades. Importe esse certificado para identificação de sites. Ao concluir, exclua a autoridade correspondente e descarte o perfil.

Se optar pelo Chrome ou Edge do Windows, a confiança afeta todo o usuário. Depois de conferir o hash, verifique se a CA já existia. Só se a entrada estiver ausente e você aceitar esse alcance, importe-a temporariamente. Guarde a impressão digital para remover apenas a entrada que você criou.

```powershell
$destino = "Cert:\CurrentUser\Root\$($ca.Thumbprint)"
if (Test-Path $destino) { throw 'CA já existente. Não altere essa entrada.' }
Import-Certificate -FilePath $arquivo -CertStoreLocation Cert:\CurrentUser\Root
```

Após a revisão, na mesma sessão, remova a entrada criada, confira o resultado False, feche as janelas e descarte a cópia pública.

```powershell
Remove-Item -LiteralPath $destino -Confirm
Test-Path $destino
```

Use o encaminhamento localhost do WSL2. Os dois nomes .localhost precisam resolver para loopback. Verifique `Test-NetConnection 127.0.0.1 -Port 8443`. Se falhar, confira o encaminhamento WSL e os serviços. Não exponha portas na LAN, não troque o issuer por IP e não abra exceções de certificado. Navegadores com loja própria exigem importação e remoção no respectivo perfil. Referências da Microsoft sobre [rede WSL](https://learn.microsoft.com/windows/wsl/networking) e [certificados](https://learn.microsoft.com/powershell/module/pki/import-certificate).

### Preferência de tema

A web usa o mesmo ThemeToggle em todos os cabeçalhos. Sem preferência salva, acompanha o sistema, inclusive mudanças durante a visita. A escolha manual em cf-theme prevalece, inclusive após recarregar e entre abas da mesma origem. A lua Lucide oferece “Ativar tema escuro” e o sol “Ativar tema claro”. O ícone é decorativo e o botão tem nome, tooltip, foco e alvo mínimo de 44 px. Sem animação quando o sistema pede movimento reduzido. Em um perfil temporário, confira os dois modos do sistema antes da primeira escolha e depois alterne com Espaço e Enter.

O BFF envia somente light ou dark como preferência visual ao iniciar o redirecionamento. O tema nativo do provedor mantém a preferência na aba durante os desafios. Cookies de sessão e Web Storage não são compartilhados entre as origens. Mudar a preferência em outra aba durante um desafio não altera o formulário já aberto. Um futuro cliente móvel deve seguir a mesma precedência, semântica de ação, contraste e acessibilidade usando controles e armazenamento nativos.

### Manutenção exclusiva do laboratório

O job de [bootstrap temporário](https://www.keycloak.org/server/bootstrap-admin-recovery) usa o namespace de rede do IdP, sem portas administrativas publicadas. Só execute com o único nó local, sem log de shell, em janela reservada para testes. O script para o nó, cria uma conta de serviço temporária com segredo gerado fora do Git, sobe o mesmo nó e exclui o cliente após o ensaio. Não encerre o job no meio. Se interrompido, restrinja o acesso, confira a existência do cliente cf-local-maintenance e retome o script com o mesmo arquivo privado. Só descarte o segredo depois de confirmar a remoção. Invalidar o cliente impede novos tokens. Não distribuir tokens já emitidos.

- `bash auth-lab/maintenance.sh` verifica políticas. O parâmetro --repair-otp completa a configuração TOTP do volume de teste antigo. Novos volumes recebem o algoritmo diretamente no realm.
- `bash auth-lab/maintenance.sh --rotate` gera outra chave RS256, preservando a anterior durante a sobreposição. Não repetir sem necessidade. A API usa jose 6.3.1 com cache JWKS padrão de 10 min; a retirada da chave antiga requer verificar validade de tokens, cache dos consumidores e sessões.
- `bash auth-lab/maintenance.sh --rotation-drill` cria uma sobreposição totalmente sintética, confirma o JWKS real e desativa a chave anterior. Use somente no laboratório descartável.
- `bash auth-lab/bruteforce.sh` cria uma conta sintética aleatória, valida o bloqueio direto do Keycloak após cinco senhas erradas e o desbloqueio depois da janela configurada. O teste limpa a conta e as credenciais temporárias; execute apenas sem outros usuários no laboratório.
- `bash auth-lab/timing.sh` mede 20 pares de respostas inválidas para conta sintética existente e inexistente, com uma conta existente única por par e ordem balanceada/aleatorizada. Reporta a mediana das diferenças dentro dos pares. É somente diagnóstico: não define limite de aceitação e limpa as contas e credenciais temporárias.
- `bash auth-lab/http-limits.sh` valida por HTTP os limites de login (10/11) e callback (30/31) e remove apenas as pendências e buckets sintéticos do contêiner efêmero. Pode ser repetido sem aguardar a expiração dos buckets.
- Para o limitador BFF e replay PostgreSQL em rollback: `auth_lab exec -T api node <auth-lab/replay.cjs`. Confirma limite de 10 chamadas por bucket e nega a 11ª; usa somente linhas sintéticas na transação isolada.
- Com o Chromium preparado e a fixture torcedor-lab sem sessões, rode `bash auth-lab/backchannel.sh`. O ensaio aguarda a revogação no banco antes de consultar a sessão.

## P03-004A — documentos e privacidade no laboratório

Apenas textos e identidades de teste. A migration aditiva `0003_legal` não publica conteúdo.
Em laboratório novo, `auth-lab/migrate.sh` carrega `auth-lab/legal.sql` com a role de migration.
Não executar contra o volume de desenvolvimento. Não há publicação por HTTP, decisão de base
legal, prazo de retenção real ou coleta de pedidos. A conta continua técnica.

### Validação dirigida

Usar uma cópia isolada do projeto, com nome, volumes, segredos e portas exclusivos.
Os scripts do laboratório usam o projeto local `cf-p004-lab` por padrão. Se já houver um
laboratório ativo, não reutilizar esse nome nem seus arquivos privados. Na cópia de teste,
alinhar o nome do projeto nos scripts e no comando Compose. Manter as origens internas
HTTPS e usar perfil de navegador separado. Não aceitar exceções de TLS.

1. Seguir a preparação P03-004 até a migration. Antes de iniciar a API, executar
   `bash auth-lab/legal-test.sh` com o kit compilado. O script requer a base lab sem
   conexões, cria uma cópia nova legal_test e recusa reutilização. Os testes de concorrência,
   cópia de evidência, perda de privilégios e publicação usam exclusivamente essa cópia.
2. Iniciar os serviços e copiar Playwright como na P03-004. Com a primeira conta ainda
   pendente e o helper auth_lab do laboratório, executar uma vez:

```bash
auth_lab cp auth-lab/browser.cjs browser:/tmp/browser.cjs
auth_lab cp auth-lab/legal-browser.cjs browser:/tmp/legal-browser.cjs
auth_lab cp auth-lab/ux.cjs browser:/tmp/ux.cjs
auth_lab exec -T browser node /tmp/browser.cjs --ux
auth_lab exec -T browser node /tmp/browser.cjs --legal
```

3. Para aceite manual, usar uma conta sintética pendente. Abrir /entrar, ler os documentos
   em português e inglês, testar /legal?view=rights sem login. Em /cadastro, escolher o idioma
   e iniciar a simulação sem informar dados pessoais. Autenticar somente no Keycloak.
   Com documentos pendentes, revisar em /legal?view=review, recusar e confirmar cada documento
   separadamente. Pular a opção em /legal?view=options. Em /legal, conceder e retirar a preferência.
   Conferir o histórico e o logout em duas abas. Verificar Light e Dracula, foco, Tab,
   Shift+Tab, Enter, zoom nativo de 200% e 400% e leitura com NVDA. Conferir que o idioma
   da variante e o texto apresentado batem com a evidência.
4. O teste de versão publica uma revisão editorial com mínimo conservado e uma material
   com mínimo atualizado. Reproduzir visualmente em cópia privada com a tela antiga aberta.
   O envio antigo deve responder 409, mostrar o aviso e recarregar o texto sem aceitar.

### Jornada visual e diagnóstico de origem

Usar realm novo e isolado para carregar os idiomas do arquivo de importação. A importação
não altera automaticamente realms existentes. A aplicação envia apenas pt-BR ou en-US em
`ui_locales`. A escolha local é visual. Não existe preferência de idioma de conta nesta
fatia. A URL histórica usa `variant` para apontar ao texto exato sem trocar o idioma da UI.

A origem da aplicação continua `https://app.localhost:8443`. Uma porta de host diferente
muda o Origin do navegador. POST direto por 18443 com CSRF válido resultou em 403 e corpo
vazio JSON. Não substituir o cabeçalho no proxy. Mapear o destino de rede dos dois nomes
mantendo as URLs autorizadas no navegador. Para o laboratório UX em 28443, após validar
e confiar na CA pública exclusiva do ensaio conforme o procedimento acima, abrir um perfil
isolado no Windows. Não reutilizar o perfil dos demais laboratórios.

```powershell
& "$env:ProgramFiles\Google\Chrome\Application\chrome.exe" `
  "--user-data-dir=$env:TEMP\ClubeFa-UX21" `
  "--host-resolver-rules=MAP app.localhost:8443 127.0.0.1:28443, MAP id.localhost:8443 127.0.0.1:28443" `
  "https://app.localhost:8443/entrar"
```

Antes do login confirmar o seletor de idioma, o tema Paper ou Dracula Vintage e a CA do
laboratório. Se o navegador ignorar a regra, interromper o ensaio. Não aceitar exceções TLS.
Fechar o perfil e remover a confiança dessa CA ao final. As capturas públicas de --ux ficam
em /tmp/ux no browser. Não publicar telas com credenciais, cookies, tokens ou dados reais.

### Contratos e limites

A API usa /api/v1/legal. GET /documents lista as revisões em vigor. GET /documents/:key/:revision
recebe locale pt-BR ou en-US e identifica o idioma realmente devolvido. A publicação atômica
insere a release e variantes antes de mover o ponteiro. A revisão material avança o mínimo.
O hash é SHA-256 do texto exato em UTF-8. Todos os textos são sintéticos e renderizados como texto.

GET /me/status, /me/history e /me/consents exigem sessão e retornam no-store. Histórico tem
20 itens por página com offset e next. POST /me/acceptances e /me/consents recebem csrf,
idempotency_key UUID e action, com document_text_id ou purpose_version_id respectivamente.
Repetir a mesma requisição usa a mesma chave. Escolhas em versões antigas e conflitos retornam 409.
Sem sessão, 401. Origem ou CSRF inválido, 403. Entrada inválida, 400. Banco indisponível, 503.
O gate interno protectedOperation verifica a sessão, CSRF e requisitos na transação da
operação dependente e responde legal_pending (403) se necessário. Só repositórios internos
auditados podem receber a transação. Nenhuma rota de negócio foi criada. O runtime é fronteira
de confiança. RLS é defesa adicional, não protege contra comprometimento do próprio runtime.
O contexto legal é global e incompatível com o contexto de tenant. Nenhuma concessão por
clube, modalidade, campanha, mídia, assinatura ou patrocínio deriva dessas escolhas.

Retenção restrita ao laboratório descartável. A evidência não inclui IP, e-mail, cookies,
tokens ou corpo da requisição. Antes de uso real, definir retenção e descarte, inventário
por finalidade, canal verificado de direitos e autorizações por conteúdo e tenant em seus
gates próprios. Não há envio externo, rastreamento opcional ou recebimento de dados reais.

Rollback por imagem anterior com operações dependentes bloqueadas. Preservar tabelas,
histórico e versões. Não retroceder ponteiros ou reativar finalidades antigas. Restaurar
somente em cópia fechada, revogar sessões, desativar finalidades e reconciliar retiradas
posteriores ao backup antes de qualquer reabertura. O ensaio restore-test.sh desativa as
finalidades na cópia. Uma nova versão exige escolha nova. Manter documentação, direitos,
suporte e logout acessíveis durante a contingência.
