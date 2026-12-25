# A11 · Comparação visual

Capturas Chromium sem dados preenchidos ou barra de endereço. A referência anterior é 36929ab. As duas colunas usam a mesma resolução, escala e preferência manual. A página de entrada tem o controle no alto à direita. O provedor recebe a escolha pelo fluxo iniciado no BFF.

### app · light · 390 px

| Antes | Depois |
|---|---|
| ![Antes light-app-390.png](before/light-app-390.png) | ![Depois light-app-390.png](after/light-app-390.png) |

### idp · light · 390 px

| Antes | Depois |
|---|---|
| ![Antes light-idp-390.png](before/light-idp-390.png) | ![Depois light-idp-390.png](after/light-idp-390.png) |

### app · dark · 390 px

| Antes | Depois |
|---|---|
| ![Antes dark-app-390.png](before/dark-app-390.png) | ![Depois dark-app-390.png](after/dark-app-390.png) |

### idp · dark · 390 px

| Antes | Depois |
|---|---|
| ![Antes dark-idp-390.png](before/dark-idp-390.png) | ![Depois dark-idp-390.png](after/dark-idp-390.png) |

### app · light · 1280 px

| Antes | Depois |
|---|---|
| ![Antes light-app-1280.png](before/light-app-1280.png) | ![Depois light-app-1280.png](after/light-app-1280.png) |

### idp · light · 1280 px

| Antes | Depois |
|---|---|
| ![Antes light-idp-1280.png](before/light-idp-1280.png) | ![Depois light-idp-1280.png](after/light-idp-1280.png) |

### app · dark · 1280 px

| Antes | Depois |
|---|---|
| ![Antes dark-app-1280.png](before/dark-app-1280.png) | ![Depois dark-app-1280.png](after/dark-app-1280.png) |

### idp · dark · 1280 px

| Antes | Depois |
|---|---|
| ![Antes dark-idp-1280.png](before/dark-idp-1280.png) | ![Depois dark-idp-1280.png](after/dark-idp-1280.png) |

A captura posterior mede o centro horizontal da marca e do cartão e o centro vertical do conjunto. Desvio máximo observado abaixo de 0,01 px em 1280 × 800 e 390 × 844. O formulário preserva rolagem vertical em alturas pequenas. O contraste texto/fundo do botão foi 7,30 no Light e 5,90 no Dracula. A borda do controle teve 4,32 e 4,79. O anel de foco teve 7,30 e 4,89 contra a superfície.

Para validar, abra https://app.localhost:8443/entrar. Use Tab, Espaço e Enter no botão de tema e recarregue. Inicie a sessão e confira se o IdP conserva o tema, a leitura dos campos e o foco na senha. Verifique a mensagem de erro e o retorno ao app. Faça logout em duas abas. Repita com zoom nativo de 200% e 400% e com NVDA. No leitor, use H para títulos, F para campos e B para botões. Confirme os nomes do botão de tema e do controle de visibilidade da senha. A simulação por CSS não substitui zoom nativo e leitor de tela.

## TLS no Windows e WSL2

O curl no WSL recusou o emissor sem a CA local. Com a raiz do laboratório, a cadeia e os nomes app.localhost e id.localhost foram validados pelo OpenSSL e pelo Chromium. Isso reproduz uma causa possível do aviso. A integração do PowerShell com a sessão WSL retornou Exec format error. A loja Windows e o perfil de PH não foram inspecionados.

Confira a origem completa na barra do navegador. O Mailpit em HTTP de loopback é uma origem diferente. Se o aviso estiver no HTTPS do app ou do IdP, abra os detalhes do certificado e anote somente o código de erro, emissor, nome e datas. Nunca compartilhe a URL de retorno. Confira o relógio e a impressão digital da raiz com o [procedimento de confiança temporária](../../README.md#confiança-tls-temporária-na-p03-004). Uma raiz antiga de outro volume não valida certificados novos. Não instale o certificado folha como autoridade. Não desative validação TLS ou políticas de segurança. Remova a confiança temporária após o teste.
