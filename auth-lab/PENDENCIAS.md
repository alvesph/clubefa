# P03-004 · Registro de pendências

Referência documental 8d71a7934895e2b3821e29d2754b5f5c4f46ad49. Plano 542b1e4. Somente laboratório descartável. A aprovação do gate técnico exige todos os bloqueadores resolvidos e revisão de PH.

| ID | Descrição | Severidade | Estado | Critério de aceite | Evidência da correção ou lacuna | Bloqueia |
|---|---|---|---|---|---|---|
| A01 | Introspecção e renovação concorrente | Alta | Corrigido | Validar aud, renovar uma vez e rejeitar replay | d64b8c7, Chromium --refresh, versão 1 e sealed nulo no logout | Não |
| A02 | Login e tema nativo | Alta | Corrigido | Mesma paleta, foco, tamanhos e CTA Entrar | Chromium em duas preferências de sistema. Entrar, ícones, teclado e recarga. Contraste CTA 7,30 Light e 5,90 Dracula. Larguras 320/390/768/1440 e zoom CSS 200% e 400% em ambas as origens | Não |
| A03 | MFA recente e step-up | Crítica | Bloqueado | Evidência assinada de TOTP novo, vinculada a operação e sessão, janela de 300 s, rotação de sessão e promoção sintética revogável | TOTP nativo testado. Nenhum grant ou rota privilegiada. O fluxo normal não atesta o instante do fator | Sim |
| A04 | Recuperação de MFA | Crítica | Bloqueado | Prova independente de e-mail, uso único, duas revisões distintas, revogação e novo desafio | Reset desativado no realm e negado no proxy. Sem processo de suporte aprovado | Sim |
| A05 | Bootstrap administrativo | Alta | Parcial | Administração temporária local removida, admin nominal com MFA e recuperação comprovada | maintenance.sh no IdP real. Cliente temporário excluído, nova emissão negada. Sem administrador nominal permanente ou recuperação operacional | Sim |
| A06 | Abuso e não enumeração | Alta | Parcial | Bloqueio temporário no IdP, respostas neutras e limites na borda | Admin REST confirmou proteção habilitada com fator 5 e espera mínima 60 s. Sem comprovação de lockout e não enumeração em todas as rotas diretas | Sim |
| A07 | Rotação de chaves | Alta | Parcial | Nova chave válida, sobreposição e recusa da chave retirada | Admin REST confirmou troca de kid RS256 com chave anterior preservada. Login após rotação passou. Recusa de chave retirada em JWKS local sintético, sem retirada no realm | Sim |
| A08 | Logout interno e revogação | Crítica | Parcial | Logout do IdP revoga por sid antes do próximo acesso, JWT inválido rejeitado, replay inócuo | Logout administrativo real encerrou as sessões e o navegador rejeitou o cookie. Há eventos em replay. Falta distinguir causalmente a mensagem interna da introspecção e repetir o mesmo evento end-to-end | Sim |
| A09 | Advisories de imagens e dependências | Alta | Aberto | Repetir scans sem HIGH ou CRITICAL pendente, sem ignorar CVEs | npm audit 0. Trivy 0.77.0, linux/amd64, 0 CRITICAL e 10 ocorrências HIGH nas três imagens. Detalhes abaixo | Sim |
| A10 | CA de teste | Alta | Corrigido | TLS estrito, orientação Windows e WSL e remoção de confiança | Chromium com CA no NSS temporário, sem exceções TLS. Procedimento no README. Windows ainda requer validação manual | Não |
| A11 | Aceite visual | Alta | Aguarda PH | Light, Dracula, zoom, teclado e NVDA aprovados | Roteiro no README. Automação não substitui avaliação por PH | Sim |
| A12 | ThemeToggle compartilhado | Média | Corrigido | Preferência inicial do SO, persistência, ação acessível, redução de movimento e tema no IdP | Moon no claro, Sun no escuro. Teste Chromium com Espaço, Tab, Enter, recarga e dois temas no Keycloak. Story ThemePreference | Não |

### Imagens e risco residual

Varredura de 24/12/2026 com Trivy 0.77.0 e bases de vulnerabilidades e Java atualizadas. Escopo de três imagens auxiliares, com inventário de pacotes e binários Go. O teste não cobre todas as imagens de desenvolvimento. A contagem é por pacote afetado, sem afirmar explorabilidade.

- [Mailpit v1.35.1](https://github.com/axllent/mailpit/releases/tag/v1.35.1) passou de três HIGH para zero após copiar apenas o executável para scratch.
- [Caddy v2.11.9](https://github.com/caddyserver/caddy/releases/tag/v2.11.9) passou de 22 para nove HIGH após retirar o sistema base. Permanecem CVE-2026-116587, CVE-2026-116591, CVE-2026-78661, CVE-2026-97044 (dois pacotes), CVE-2026-97048, CVE-2026-97049, CVE-2026-97050 e CVE-2026-97053 no binário.
- [Keycloak 26.8.4](https://github.com/keycloak/keycloak/releases/tag/26.8.4) mantém [CVE-2026-91403](https://access.redhat.com/security/cve/CVE-2026-91403) no java-21-openjdk-headless.

Não há exceções para CVEs. Manter somente loopback, sem contas reais. Revalidar fornecedor, digest e compatibilidade antes de qualquer troca de binários. A recuperação privilegiada e o step-up permanecem bloqueados conforme o plano 542b1e4.
