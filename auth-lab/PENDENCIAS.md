# P03-004 · Registro de pendências

**P03-004 NÃO está concluída.** A11 ainda aguarda validação de NVDA e zoom nativo; A13 teve triagem concluída e A14 segue aberto. O gate técnico exige resolver os bloqueadores aplicáveis e obter revisão de PH.

| Situação | Itens |
|---|---|
| Corrigidos (6) | A01, A02, A07, A08, A10, A12 |
| Parciais (3) | A06 (risco temporal residual), A11 (NVDA e zoom nativo pendentes), A15 |
| Adiados — decisão, não correção (4) | A03, A04, A05, A09; aguardam registro em `docs/ai` e retorno nos respectivos gates |
| Triagem concluída (1) | A13 |
| Aberto (1) | A14 |

Referência aprovada 69de3eba2d30acc33bd239ab2136cdf01997848c. Checkpoint do PR #16 edfd100f3e1e3b24e9f4894289457c0b5aca62d4 consultado separadamente. Plano 542b1e4. Somente laboratório descartável.

| ID | Descrição | Severidade | Estado | Critério de aceite | Evidência da correção ou lacuna | Bloqueia |
|---|---|---|---|---|---|---|
| A01 | Introspecção e renovação concorrente | Alta | Corrigido | Validar aud, renovar uma vez e rejeitar replay | d64b8c7, Chromium --refresh, versão 1 e sealed nulo no logout | Não |
| A02 | Login e tema nativo | Alta | Corrigido | Mesma paleta, foco, tamanhos e CTA Entrar | Chromium em duas preferências de sistema. Entrar, ícones, teclado e recarga. Contraste CTA 7,30 Light e 5,90 Dracula. Larguras 320/390/768/1440 e zoom CSS 200% e 400% em ambas as origens | Não |
| A03 | MFA recente e step-up | Crítica | Adiado — decisão, não correção | Não habilitar step-up privilegiado nem grants de staff nesta fase. TOTP permanece somente como fator de login normal. Antes de qualquer operação privilegiada, retornar para prova vinculada a ator, sessão e operação, janela de 300 s e promoção sintética revogável | 25/12/2026: PH decidiu diferir. O fluxo não atesta recência de fator e não há grant/rota privilegiada implementada. A decisão ainda aguarda registro em `docs/ai` | Retornar antes de operação privilegiada |
| A04 | Recuperação de MFA | Crítica | Adiado — decisão, não correção | Recuperação permanece desabilitada. Antes de habilitá-la, exigir prova independente, fator/código de uso único, duas revisões humanas distintas, revogação de todas as sessões e novo desafio/fator | 25/12/2026: PH decidiu diferir até existir processo aprovado e executável. A decisão ainda aguarda registro em `docs/ai` | Retornar antes de recuperação ou acesso privilegiado |
| A05 | Bootstrap administrativo | Alta | Adiado — decisão, não correção | Não nomear titular nesta fase; manter console público fechado e bootstrap temporário local. Antes de qualquer operação privilegiada, nomear custodiante, comprovar MFA/recuperação e revisar o acesso | 25/12/2026: PH decidiu não nomear custodiante agora. Admin REST no master retornou zero titulares diretos habilitados e zero com OTP; o cliente temporário foi removido. A decisão ainda aguarda registro em `docs/ai` | Retornar antes de operações privilegiadas |
| A06 | Abuso e não enumeração | Alta | Parcial — aceite funcional com risco temporal residual | Bloqueio temporário no IdP, respostas neutras e limites na borda | `bruteforce.sh` revalidado em 25/12/2026: bloqueio direto após cinco senhas erradas e retomada após a janela de 60 s. `http-limits.sh` revalidado: 10/11 no início de login e 30/31 no callback; o limite BFF de 10/11 foi coberto por `replay.cjs`. O ensaio temporal usa uma conta sintética única por par, uma tentativa inválida por conta e ordem balanceada/aleatorizada. Em 20 pares, status e mensagem permaneceram iguais, sem bloqueio; mediana das diferenças emparelhadas (existente menos inexistente) de 3,1 ms, com faixa de -560,3 a 1231,3 ms. PH aceitou os critérios funcionais em 25/12/2026. Equivalência temporal não foi comprovada e permanece explicitamente como risco residual; os 95,9 ms registrados antes eram diferença entre medianas de grupos, não uma estimativa pareada, e foram descartados. Recuperação permanece desabilitada; reenvio foi coberto em A15 | Risco temporal residual registrado; sem equivalência temporal comprovada |
| A07 | Rotação de chaves | Alta | Corrigido | Nova chave válida, sobreposição e recusa da chave retirada | `tests/auth.test.cjs` usa o consumidor real com JWKS local e um token sintético de uma hora: a chave retirada continua aceita enquanto o cache está fresco e é rejeitada após simular 600001 ms e atualizar o JWKS; a sucessora continua válida. `maintenance.sh --rotate` executou uma rotação real no Keycloak: a chave ativa mudou e as anteriores permaneceram publicadas. `maintenance.sh --rotation-drill` confirmou sobreposição RS256 no JWKS real, desativou apenas a chave anterior e verificou sua ausência sem sessões ativas. jose 6.3.1 usa cache JWKS padrão de 600000 ms. O `rotation-drill` não usa tokens de produção nem a chave ativa anterior do realm. | Não |
| A08 | Logout interno e revogação | Crítica | Corrigido | Logout do IdP revoga por sid antes do próximo acesso, JWT inválido rejeitado, replay inócuo | backchannel.sh comprovou revogação e limpeza no banco antes da consulta HTTP. replay.cjs repetiu JWT sintético assinado com PostgreSQL real e rollback. Teste de assinatura em tests/auth.test.cjs | Não |
| A09 | Advisories de imagens e dependências | Alta | Adiado — decisão, não correção | Não trocar ou reconstruir imagens nesta fase. Manter loopback e sem dados reais. Antes de promoção ou piloto, revalidar advisories por digest, compatibilidade, scan e rollback aprovado | 25/12/2026: PH decidiu manter versões/digests atuais isolados. Trivy 0.77.0 encontrou 0 CRITICAL e 10 ocorrências HIGH nas três imagens auxiliares. A decisão ainda aguarda registro em `docs/ai` | Retornar antes de dados reais ou piloto |
| A10 | CA de teste | Alta | Corrigido | TLS estrito, orientação Windows e WSL e remoção de confiança | Chromium com CA no NSS temporário, sem exceções TLS. Procedimento no README. Windows ainda requer validação manual | Não |
| A11 | Aceite visual | Alta | Parcial | Light, Dracula, zoom nativo, teclado, leitor de tela e estados visuais revisados | PH aprovou a revisão visual básica em 25/12/2026. [16 capturas antes e depois](evidence/README.md) continuam disponíveis. NVDA e zoom nativo permanecem pendentes e impedem o fechamento do gate visual | Sim — A11 não pode ser fechado sem NVDA e zoom nativo |
| A12 | ThemeToggle compartilhado | Média | Corrigido | Preferência inicial do SO, persistência, ação acessível, redução de movimento e tema no IdP | Moon no claro, Sun no escuro. Teste Chromium com Espaço, Tab, Enter, recarga e dois temas no Keycloak. Story ThemePreference | Não |
| A13 | GitGuardian 44255109 | Alta | Triagem concluída | Confirmar classificação pelo responsável e conferir o check | PH confirmou no painel oficial “Ignored — Not a secret (false positive)”. Duas interpolações obrigatórias no Compose. Check histórico abaixo | Não para triagem |
| A14 | Política de senha | Alta | Aberto — lacuna não corrigida | Não ampliar a política nesta fase. Manter o bloqueio atual sem extensão e registrar como dívida até haver suporte nativo ou decisão futura. Corpus de comprometimento deve ser licenciado, versionado e atualizado offline | 25/12/2026: PH decidiu manter bloqueado. `--policy` recusou 14/129, lista local, username e e-mail e aceitou 15/128/unicode; o primeiro nome continuou aceito com HTTP 204 em vez de 400. Nenhuma extensão foi instalada | Sim para uso de dados reais; não para laboratório atual |
| A15 | Verificação de e-mail e recuperação | Alta | Parcial | Confirmação obrigatória, reenvio limitado, expiração e replay; recuperação em 15 min só após aprovação | Evidência histórica de expiração contestada pelo Copilot e substituída pelo ensaio A15 abaixo. Confirmação válida mudou para verdadeiro. Reenvio imediato não duplicou a mensagem em 1,5 s; após 30 s, --resend recebeu nova mensagem e manteve a sessão fechada. Replay sem nova sessão. Recuperação permanece desabilitada por decisão de 25/12/2026 | Sim para recuperação futura |

### Checkpoint do PR #16

O [comentário do GitGuardian](https://github.com/alvesph/clubefa/pull/15#issuecomment-8055487230) associa duas ocorrências do mesmo incidente ao compose.auth.yaml em 4a7d40b. As duas URLs nas linhas 28 e 29 usam interpolação obrigatória, assim como os outros nove campos sensíveis. O comentário não indica coordenadas individuais. Nenhuma senha literal foi encontrada nesse arquivo. O diretório privado gerado por prepare.sh não está na árvore. PH confirmou a classificação no painel oficial. O [check histórico do PR #15](https://github.com/alvesph/clubefa/runs/160137830479) em 2ca8d4b permanece em failure. Não há check registrado em c40fc38. A triagem está encerrada, sem alegar check verde. Conferir o resultado do candidato final e reabrir a investigação somente com evidência nova.

Em laboratório já provisionado, após recriar o IdP para montar a lista, execute na raiz com a função auth_lab do README. O comando de política retorna falha enquanto persistir a lacuna de nome. O ensaio de backchannel substitui a execução manual em dois terminais descrita anteriormente. Requer ausência de sessão ativa da fixture e nenhum uso simultâneo do laboratório.

```bash
bash auth-lab/compose-check.sh
auth_lab exec -T api node <auth-lab/replay.cjs
bash auth-lab/backchannel.sh
bash auth-lab/maintenance.sh --policy
bash auth-lab/bruteforce.sh
bash auth-lab/timing.sh
bash auth-lab/http-limits.sh
```

Em 25/12/2026, no laboratório descartável já ativo:

- `npm run typecheck` e `npm run lint` passaram.
- `npm test` passou: 13 testes aprovados, zero falhas e um teste PostgreSQL opcional ignorado por ausência de CLUBEFA_TEST_DATABASE_URL.
- `tests/auth.test.cjs` comprovou com o consumidor API e um JWKS local que a chave anterior pode continuar aceita durante o cache padrão de 10 minutos e deixa de ser aceita após expiração/refresh.
- `maintenance.sh --rotate` confirmou rotação real no Keycloak com sobreposição; a chave anterior permanece publicada. `maintenance.sh --rotation-drill` confirmou no JWKS real que a primeira chave foi desativada e deixou de ser publicada, com a sucessora ativa e nenhuma sessão sintética ativa.
- `backchannel.sh` confirmou que a revogação foi persistida antes da próxima requisição e que o cookie anterior foi rejeitado.
- `--neutral` confirmou respostas iguais para duas fixtures negativas.
- `--negative` confirmou redirect, Origin/CSRF, CORS e endpoints administrativos/reset/registro negados.
- `bruteforce.sh` confirmou bloqueio direto no Keycloak após cinco senhas erradas e retomada após os 60 s configurados; usou e removeu uma conta sintética aleatória sem criar sessão no BFF.
- `timing.sh` passou com contas descartáveis: 20 contas existentes únicas, uma tentativa inválida por conta, ordem balanceada/aleatorizada e cleanup confirmado. Status e mensagem permaneceram iguais, sem bloqueio. A mediana das diferenças emparelhadas foi 3,1 ms; as diferenças variaram de -560,3 a 1231,3 ms. A métrica de 95,9 ms registrada inicialmente era a diferença entre medianas dos grupos, não a estimativa pareada, e foi descartada. PH aceitou o fechamento funcional de A06; a ausência de comprovação temporal fica como risco residual, sem alegação de equivalência.
- `http-limits.sh` comprovou os limites dos endpoints HTTP: início de login 10/11 (11ª retorna 429) e callback 30/31 (31ª não consome a pendência). O wrapper passou em duas execuções consecutivas; cada execução remove as pendências e somente os buckets de limite do IP sintético efêmero.
- `replay.cjs` confirmou limite BFF de 10 chamadas por bucket e negação da 11ª, além de logout assinado e replay; o ensaio reverte a transação do PostgreSQL ao terminar.
- `faults.sh` confirmou falha fechada do IdP, indisponibilidade do store, restauração, suspensão e reativação da fixture.
- `restore-test.sh` criou cópias isoladas dos dois bancos, revogou as sessões da cópia do domínio e manteve as conexões fechadas.
- `--policy` confirmou novamente a falha para o primeiro nome, com HTTP 204 em vez de 400.

O teste de senha usa uma fixture temporária desativada na API administrativa do Keycloak e verifica o status HTTP, sem enviar senha ao NestJS. Recusou 14 e 129, aceitou 15 e 128, espaços e acentos, recusou item da lista local, username e e-mail. Aceitou primeiro nome. Não houve teste de truncamento por autenticação, colagem ou autofill. Credencial sintética observada com Argon2id v1.3, memória 7168 KiB, cinco iterações e paralelismo um. Não equivale a aprovação de dimensionamento. A lista de laboratório não é um corpus de senhas comprometidas.

Decisões de PH antes de ampliar o escopo

- A06. 25/12/2026, PH aceita os critérios funcionais de bloqueio, respostas neutras e limites de borda. A equivalência temporal não foi demonstrada; manter esse ponto como risco residual, sem reabrir o gate funcional nem alegar ausência de canal temporal.
- A14. 25/12/2026, manter o bloqueio atual e não instalar extensão. A lacuna de nome do usuário permanece documentada; dados reais exigem suporte nativo revisado ou decisão futura de um provedor/licença/corpus offline.
- A03. 25/12/2026, opção A aprovada: não habilitar step-up privilegiado nesta fase. Manter somente o TOTP já testado como fator normal de login. A prova recente, a janela de 300 s e a promoção sintética revogável ficam documentadas como melhoria futura, antes de qualquer privilégio real.
- A04. 25/12/2026, recuperação desabilitada nesta fase até existir processo aprovado e executável.
- A05. 25/12/2026, nenhum custodiante nominal nesta fase. Manter o console público fechado e o bootstrap administrativo temporário local. Nomear titular e comprovar MFA/recuperação antes de operações privilegiadas.
- A09. 25/12/2026, manter versões/digests atuais em laboratório loopback, sem dados reais e sem rebuild. Corrigir/promover imagens somente após versão/digest novo, scan, compatibilidade e rollback aprovados.
- A15. Não habilitar recuperação antes de comprovar uso único, revogação de todas as sessões e preservação do segundo fator. O TTL de 900 s é o padrão de ações iniciadas pelo usuário.

### Imagens e risco residual

Varredura de 24/12/2026 com Trivy 0.77.0 e bases de vulnerabilidades e Java atualizadas. Escopo de três imagens auxiliares, com inventário de pacotes e binários Go. O teste não cobre todas as imagens de desenvolvimento. A contagem é por pacote afetado, sem afirmar explorabilidade.

- [Mailpit v1.35.1](https://github.com/axllent/mailpit/releases/tag/v1.35.1) passou de três HIGH para zero após copiar apenas o executável para scratch.
- [Caddy v2.11.9](https://github.com/caddyserver/caddy/releases/tag/v2.11.9) passou de 22 para nove HIGH após retirar o sistema base. Permanecem CVE-2026-116587, CVE-2026-116591, CVE-2026-78661, CVE-2026-97044 (dois pacotes), CVE-2026-97048, CVE-2026-97049, CVE-2026-97050 e CVE-2026-97053 no binário.
- [Keycloak 26.8.4](https://github.com/keycloak/keycloak/releases/tag/26.8.4) mantém [CVE-2026-91403](https://access.redhat.com/security/cve/CVE-2026-91403) no java-21-openjdk-headless.

Não há exceções para CVEs. Manter somente loopback, sem contas reais. Revalidar fornecedor, digest e compatibilidade antes de qualquer troca de binários. A recuperação privilegiada e o step-up permanecem bloqueados conforme o plano 542b1e4.

### Estudos para decisão de PH · sem adoção

**A03 — prova de MFA recente.** Preferência por uma prova isolada com os mecanismos [nativos de autenticação e níveis de garantia](https://www.keycloak.org/docs/latest/server_admin/). Exigir novo desafio interativo e vincular a transação a ator, sessão, operação, nonce e instante do fator confirmado pelo IdP. ACR, AMR, iat ou auth_time isolados não demonstram o instante do TOTP. Se o fluxo não fornecer a prova, a alternativa é um autenticador e mapper no Keycloak, com revisão específica de SPI e migração a cada versão. Não criar validador de OTP no BFF. Testar fronteira de 300 s, relógio divergente, troca de ator, cookie SSO, replay, recuperação, concorrência e revogação antes de qualquer grant.

**A04 — recuperação.** Opção inicial para estudo com segundo fator já registrado ou código nativo de recuperação de uso único, suspensão e duas aprovações humanas independentes, com registro de evidências e separação entre solicitante e revisores. A alternativa é automatizar o bloqueio por fluxo auditável quando houver modelo de suporte aprovado. As duas opções exigem revogação de todas as sessões e códigos, notificação, novo vínculo TOTP e autenticação completa. O código não comprova step-up. Testar dupla utilização concorrente, mesmo revisor duas vezes, expiração, fator perdido e tentativa apenas por e-mail. Manter fechado até existir processo executável.

**A09 — imagens.** Preferir versões corrigidas e assinadas pelos fornecedores com novos digests, teste de compatibilidade e comparação por CVE. Não há versão substituta validada neste PR. Alternativa sujeita a autorização separada para [build do Caddy](https://caddyserver.com/docs/build) e [imagem do Keycloak](https://www.keycloak.org/server/containers) com base e toolchain fixadas, revisão de patches transitivos, manifesto de dependências, SBOM, origem verificável, duas compilações independentes, scan e rollback. O rebuild transfere ao projeto o custo de manter correções Go e JDK. Uma base mínima não remove um achado compilado no executável.

**A14 — senhas.** A combinação nativa da versão 26.8.4 falhou para primeiro nome. Aguardar suporte nativo exige manter o bloqueio. Alternativa para avaliação é uma única [extensão de política no IdP](https://www.keycloak.org/docs/latest/server_development/index.html) para nome e variantes aprovadas, mantendo Argon2id e as verificações atuais no provedor. Exige matriz de compatibilidade da SPI, testes por atualização e revisão de manuseio de Unicode e de dados ausentes. Nunca normalizar a senha armazenada para fazer a comparação. Corpus de comprometimento local com origem e licença aprovadas, assinatura, versão, atualização offline, limites de memória e teste de lista ausente ou corrompida. Não enviar senhas a terceiros. Verificar nomes compostos, variantes de caixa, acentos, espaços, 14/15/128/129, colagem, autofill, ausência de truncamento e logs. Nenhuma extensão ou alteração de política aplicada nesta revisão.

### Procedimento de revisão visual e segurança

Usar o [laboratório descrito no README](../README.md#p03-004--laboratório-local-de-autenticação) com o navegador de teste preparado. O cache de tema do Keycloak está desligado apenas nesse Compose. A captura lê somente as telas públicas com os campos vazios. As escolhas Light e Dracula chegam ao IdP pela preferência visual do login. Não há segundo seletor dentro do formulário nativo.

- Antes de repetir os testes, copiar auth-lab/browser.cjs para /tmp/browser.cjs no serviço browser. Os argumentos --after e --otp --after registram as telas de entrada em /tmp/after e encerram antes de digitar dados. Os mesmos testes com --before documentaram a versão 36929ab. Não publicar perfis, traces ou mensagens do Mailpit.
- O argumento --neutral compara status e mensagem visível de duas fixtures negativas fixas. Não compara latência. O teste com --negative verifica controles de origem e redirect.
- A manutenção com --inspect-admin lista apenas contagens do papel admin direto no master. Não cobre papéis compostos ou delegações. --rotate altera a chave ativa preservando a anterior. --retire-probe cria uma chave passiva, verifica publicação, desabilita apenas essa chave e verifica ausência no JWKS, sem interromper assinaturas ativas. Não executar rotações por rotina.
- O ensaio --rotation-drill cria uma sobreposição de duas chaves RS256 em usuários sintéticos sem sessões, confirma a publicação da nova chave e da anterior, desativa apenas a primeira e verifica sua ausência no JWKS real.
- A API usa `jose@6.3.1`; `createRemoteJWKSet` mantém o cache por 600000 ms por padrão. Não retirar uma chave logo após removê-la do JWKS: preservar sobreposição durante a validade máxima do token e aguardar/inutilizar caches consumidores antes de confirmar recusa.
- --verify-lab prepara exclusivamente a fixture de TOTP sem sessões. Não utilizar durante uma demonstração. Usar os dois comandos A15 abaixo. Os modos de e-mail do navegador exigem o acompanhamento dos bancos pelo script. O tempo do link é aguardado em relógio real. Não registrar códigos, e-mails ou URLs. Um retorno sem sessão não comprova, sozinho, que nenhum efeito interno ocorreu.


### A15 — expiração de verificação de e-mail

**Evidência anterior contradita.** O registro anterior indicava “Expiração real em 900 s manteve email_verified falso”. Na validação de `0f9f9fb`, o Copilot observou confirmação e sessão no IdP sem sessão BFF. A ausência de sessão BFF isoladamente não comprova rejeição.

Reprodução no Keycloak 26.8.4 em Compose isolado, com uma mensagem nova, TOTP e nenhuma sessão autenticada anterior. O token tinha `iat=1798334369` e `exp=1798335269`. O registro online do IdP tinha `created_on=1798335257`, **12 s antes de exp**. O temporizador relativo do teste terminou antes do instante pretendido. Os relógios consultados no host, IdP e container do navegador ainda marcavam 1798335264 após a confirmação. A origem da diferença entre o temporizador e a hora civil não foi determinada. Não há evidência nessa reprodução de aceitação pelo IdP após exp.

O [verificador do Keycloak](https://github.com/keycloak/keycloak/blob/26.8.4/services/src/main/java/org/keycloak/services/resources/LoginActionsService.java#L570-L600) verifica atividade e assinatura. Em [JsonWebToken](https://github.com/keycloak/keycloak/blob/26.8.4/core/src/main/java/org/keycloak/representations/JsonWebToken.java#L93-L132) a tolerância se aplica ao início da validade. A expiração usa hora atual maior que exp.

**Novo ensaio.** O teste exige uma mensagem nova da fixture, verifica tipo, emissor, cliente, destinatário, subject e 900 s de validade. Consulta relógios do processo, da página e da resposta HTTP antes do clique. O primeiro despertar ainda deixou 15 s até o alvo exp + 3 s. No segundo ambiente descartável, a resposta e o navegador registraram exp + 4 s. O IdP exibiu expiração e o PostgreSQL confirmou os estados abaixo. Nenhuma alteração de relógio, política, imagem ou TTL.

| Etapa | E-mail verificado | Sessões IdP | BFF ativas | BFF total |
|---|---|---:|---:|---:|
| Antes e depois do link vencido | Não | 0 | 0 | 0 |
| Reenvio válido após cooldown | Sim | 1 | 1 | 1 |
| Logout e replay em contexto novo | Sim | 0 | 0 | 1 |

O reenvio imediato não duplicou o e-mail. Após 31 s houve uma segunda mensagem distinta. Cadastro e recuperação desabilitados, OTP preservado. A recuperação permanece fora deste ensaio.

Para repetir, usar o laboratório descartável do README com Playwright copiado para o browser e fixture de fator pendente, sem sessões. Executar na ordem abaixo, sem uso concorrente da fixture. O script compara o total do BFF com o valor inicial, inclusive quando já existem sessões antigas revogadas. O acesso aos bancos fica em transações somente leitura no container db.

```bash
bash auth-lab/email-check.sh --expiry
bash auth-lab/email-check.sh --resend
```

Rollback pelo revert isolado da correção A15. Não há migration ou mudança de runtime. Se revertido, o teste antigo sozinho continua insuficiente para o aceite.
