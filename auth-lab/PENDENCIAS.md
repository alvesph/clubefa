# P03-004 · Registro de pendências

Referência aprovada 69de3eba2d30acc33bd239ab2136cdf01997848c. Checkpoint do PR #16 edfd100f3e1e3b24e9f4894289457c0b5aca62d4 consultado separadamente. Plano 542b1e4. Somente laboratório descartável. A aprovação do gate técnico exige todos os bloqueadores resolvidos e revisão de PH.

| ID | Descrição | Severidade | Estado | Critério de aceite | Evidência da correção ou lacuna | Bloqueia |
|---|---|---|---|---|---|---|
| A01 | Introspecção e renovação concorrente | Alta | Corrigido | Validar aud, renovar uma vez e rejeitar replay | d64b8c7, Chromium --refresh, versão 1 e sealed nulo no logout | Não |
| A02 | Login e tema nativo | Alta | Corrigido | Mesma paleta, foco, tamanhos e CTA Entrar | Chromium em duas preferências de sistema. Entrar, ícones, teclado e recarga. Contraste CTA 7,30 Light e 5,90 Dracula. Larguras 320/390/768/1440 e zoom CSS 200% e 400% em ambas as origens | Não |
| A03 | MFA recente e step-up | Crítica | Bloqueado | Evidência assinada de TOTP novo, vinculada a operação e sessão, janela de 300 s, rotação de sessão e promoção sintética revogável | TOTP nativo testado. Nenhum grant ou rota privilegiada. O fluxo normal não atesta o instante do fator | Sim |
| A04 | Recuperação de MFA | Crítica | Bloqueado | Prova independente de e-mail, uso único, duas revisões distintas, revogação e novo desafio | Reset desativado no realm e negado no proxy. Sem processo de suporte aprovado | Sim |
| A05 | Bootstrap administrativo | Alta | Parcial | Administração temporária local removida, admin nominal com MFA e recuperação comprovada | maintenance.sh no IdP real. Cliente temporário excluído, nova emissão negada. Sem administrador nominal permanente ou recuperação operacional | Sim |
| A06 | Abuso e não enumeração | Alta | Parcial | Bloqueio temporário no IdP, respostas neutras e limites na borda | Admin REST confirmou fator 5 e espera mínima 60 s. Contador BFF recusou a 11ª operação no PostgreSQL. Sem comprovação de lockout e não enumeração em todas as rotas diretas | Sim |
| A07 | Rotação de chaves | Alta | Parcial | Nova chave válida, sobreposição e recusa da chave retirada | Admin REST confirmou troca de kid RS256 com chave anterior preservada. Login após rotação passou. Recusa de chave retirada em JWKS local sintético, sem retirada no realm | Sim |
| A08 | Logout interno e revogação | Crítica | Corrigido | Logout do IdP revoga por sid antes do próximo acesso, JWT inválido rejeitado, replay inócuo | backchannel.sh comprovou revogação e limpeza no banco antes da consulta HTTP. replay.cjs repetiu JWT sintético assinado com PostgreSQL real e rollback. Teste de assinatura em tests/auth.test.cjs | Não |
| A09 | Advisories de imagens e dependências | Alta | Aberto | Repetir scans sem HIGH ou CRITICAL pendente, sem ignorar CVEs | npm audit 0. Trivy 0.77.0, linux/amd64, 0 CRITICAL e 10 ocorrências HIGH nas três imagens. Detalhes abaixo | Sim |
| A10 | CA de teste | Alta | Corrigido | TLS estrito, orientação Windows e WSL e remoção de confiança | Chromium com CA no NSS temporário, sem exceções TLS. Procedimento no README. Windows ainda requer validação manual | Não |
| A11 | Aceite visual | Alta | Aguarda PH | Light, Dracula, zoom, teclado e NVDA aprovados | Roteiro no README. Automação não substitui avaliação por PH | Sim |
| A12 | ThemeToggle compartilhado | Média | Corrigido | Preferência inicial do SO, persistência, ação acessível, redução de movimento e tema no IdP | Moon no claro, Sun no escuro. Teste Chromium com Espaço, Tab, Enter, recarga e dois temas no Keycloak. Story ThemePreference | Não |
| A13 | GitGuardian 44255109 | Alta | Falso positivo no código | Conferir duas ocorrências sem divulgar valores | compose-check.sh, detalhes abaixo. Triagem externa pendente | Não |
| A14 | Política de senha | Alta | Falha reproduzida | Bloquear também nome, usar corpus local aprovado, comprovar UX e hashing | Primeiro nome aceito pelo IdP. Corpus apenas de prova | Sim |
| A15 | Verificação de e-mail e recuperação | Alta | Parcial | Confirmação obrigatória, reenvio limitado, expiração e replay, recuperação em 15 min com revogação | verifyEmail ativo e claim verificada no BFF. Reset desabilitado. TTL configurado não comprova fluxo completo | Sim |

### Checkpoint do PR #16

O [comentário do GitGuardian](https://github.com/alvesph/clubefa/pull/15#issuecomment-8055487230) associa duas ocorrências do mesmo incidente ao compose.auth.yaml em 4a7d40b. As duas URLs nas linhas 28 e 29 usam interpolação obrigatória, assim como os outros nove campos sensíveis. O comentário não indica coordenadas individuais. Nenhuma senha literal foi encontrada nesse arquivo. O diretório privado gerado por prepare.sh não está na árvore. Não houve supressão, reescrita ou encerramento externo do alerta.

Em laboratório já provisionado, após recriar o IdP para montar a lista, execute na raiz com a função auth_lab do README. O comando de política retorna falha enquanto persistir a lacuna de nome. O ensaio de backchannel substitui a execução manual em dois terminais descrita anteriormente. Requer ausência de sessão ativa da fixture e nenhum uso simultâneo do laboratório.

```bash
bash auth-lab/compose-check.sh
auth_lab exec -T api node <auth-lab/replay.cjs
bash auth-lab/backchannel.sh
bash auth-lab/maintenance.sh --policy
```

O teste de senha usa uma fixture temporária desativada na API administrativa do Keycloak e verifica o status HTTP, sem enviar senha ao NestJS. Recusou 14 e 129, aceitou 15 e 128, espaços e acentos, recusou item da lista local, username e e-mail. Aceitou primeiro nome. Não houve teste de truncamento por autenticação, colagem ou autofill. Credencial sintética observada com Argon2id v1.3, memória 7168 KiB, cinco iterações e paralelismo um. Não equivale a aprovação de dimensionamento. A lista de laboratório não é um corpus de senhas comprometidas.

Decisões de PH antes de ampliar o escopo

- A14. Avaliar um provedor de política revisado no Keycloak para barrar nome ou aguardar suporte nativo comprovado. Definir origem, licença e atualização offline do corpus. Sem extensão instalada.
- A03–A05. Manter privilégios fechados. Avaliar fluxo nativo dedicado com prova de fator recente ou aprovar estudo de extensão no IdP. A recuperação exige processo de dupla revisão e fator independente. O cliente temporário não substitui a administração nominal.
- A09. Aguardar imagens corrigidas dos fornecedores ou aprovar avaliação de rebuild reproduzível com dependências corrigidas. Sem substituição das versões aprovadas.
- A15. Não habilitar recuperação antes de comprovar uso único, revogação de todas as sessões e preservação do segundo fator. O TTL de 900 s é o padrão de ações iniciadas pelo usuário.

### Imagens e risco residual

Varredura de 24/12/2026 com Trivy 0.77.0 e bases de vulnerabilidades e Java atualizadas. Escopo de três imagens auxiliares, com inventário de pacotes e binários Go. O teste não cobre todas as imagens de desenvolvimento. A contagem é por pacote afetado, sem afirmar explorabilidade.

- [Mailpit v1.35.1](https://github.com/axllent/mailpit/releases/tag/v1.35.1) passou de três HIGH para zero após copiar apenas o executável para scratch.
- [Caddy v2.11.9](https://github.com/caddyserver/caddy/releases/tag/v2.11.9) passou de 22 para nove HIGH após retirar o sistema base. Permanecem CVE-2026-116587, CVE-2026-116591, CVE-2026-78661, CVE-2026-97044 (dois pacotes), CVE-2026-97048, CVE-2026-97049, CVE-2026-97050 e CVE-2026-97053 no binário.
- [Keycloak 26.8.4](https://github.com/keycloak/keycloak/releases/tag/26.8.4) mantém [CVE-2026-91403](https://access.redhat.com/security/cve/CVE-2026-91403) no java-21-openjdk-headless.

Não há exceções para CVEs. Manter somente loopback, sem contas reais. Revalidar fornecedor, digest e compatibilidade antes de qualquer troca de binários. A recuperação privilegiada e o step-up permanecem bloqueados conforme o plano 542b1e4.
