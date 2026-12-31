# Índice de relatórios de execução
Relatórios completos persistem nos comentários dos PRs de código. Este índice e os estados das tarefas vivem somente na árvore documental. Não copiar logs sensíveis nem confundir evidência reportada com reexecução independente.

| Tarefa | Código | Evidência | Estado |
|---|---|---|---|
| P02-001 | a07a79ae6193f3e18efb94d79a2e08c17b5719b3 | [Docker real e 8/8](https://github.com/alvesph/clubefa/pull/4#issuecomment-7972779921) | Aceita por PH |
| P02-002 | 0254b39834dc2308db0260ad75f351b6d1c14411 | [Correções e revalidação](https://github.com/alvesph/clubefa/pull/4#issuecomment-7978300879) | Revisão técnica aceita |
| P02-002 | 0254b39834dc2308db0260ad75f351b6d1c14411 | [Ambiente para PH](https://github.com/alvesph/clubefa/pull/4#issuecomment-7978504563) | PH confirmou visual e teste com leitor de tela em 23/12/2026; sem relatório detalhado do teste manual |

| P02 — integração | aaafcae5b27a21d8c5e7c144b29faf625fd25628 | [Merge, integridade e ambiente](https://github.com/alvesph/clubefa/pull/4#issuecomment-7978848030) | Integrado em main com autorização PH |

| P03-001 — integração | 392c8fd211f9af1774ec83a3e592af04029b415b | [PR #6](https://github.com/alvesph/clubefa/pull/6#issuecomment-8000382012) | Integrada |
| P03-002 — integração | a01a72278427997592a0049a3686b3e775a21a90 | [42 execuções](https://github.com/alvesph/clubefa/pull/8#issuecomment-8001492218) · [merge](https://github.com/alvesph/clubefa/pull/8#issuecomment-8001568667) | Integrada; testes pré-merge reportados |

| P03-003 — integração | b692dda0c6f333381dba83f23f3e128296a1f986 | [70 execuções reportadas](https://github.com/alvesph/clubefa/pull/10#issuecomment-8002343925) · [merge](https://github.com/alvesph/clubefa/pull/10#issuecomment-8010537566) | Integrada; suíte não repetida pós-merge |

| P03-004 — laboratório | 875165d9d875b7364d8f85ce4d9f79c95737b54e | [PR #15](https://github.com/alvesph/clubefa/pull/15) · [pendências](https://github.com/alvesph/clubefa/blob/feat/auth-keycloak/auth-lab/PENDENCIAS.md) · [GitGuardian](https://github.com/alvesph/clubefa/pull/15#issuecomment-8055487230) | Histórico, substituído pelo checkpoint final abaixo; draft; 75 execuções Compose reportadas, sem falhas ou ignoradas; 10 HIGH em três imagens auxiliares; A03–A09/A11 e alerta de credenciais abertos. Sem merge/aceite. Ensaio anterior não repetido integralmente; nenhuma reexecução independente por ChatGPT. |

SHA documental usado nos três primeiros relatórios: d6525447d2e1519a0a40b871fd94ca547d75c6f6. Gate 2 aceito no escopo da fundação, placeholders até ativos autorizados. Merge posterior explicitamente autorizado e realizado no PR #4; relatório usou docs/ai c617e0335ce900804ab2cbf659b55196b7c60baa. A suíte completa foi executada antes do merge, não repetida integralmente depois; árvore idêntica e health local confirmado. Dívidas: otimização de chown, avisos de bundle/ESLint/allowScripts, ativos finais e revisão de acessibilidade contínua. A evidência de telemetria se limita a sinais testados localmente, sem Collector ou exportadores externos. [Status](../../PROJECT_STATUS.md).


## Checkpoint de revisão — 26/12/2026

| Tarefa | Código | Evidência | Estado |
|---|---|---|---|
| P03-004 — revisão de encerramento 26/12 | `7eaccd139118b82097ce4625373b57c004bf1c75` | [PR #15](https://github.com/alvesph/clubefa/pull/15) · [gate consolidado Copilot](https://github.com/alvesph/clubefa/pull/15#issuecomment-8109979388) · [aceite manual PH](https://github.com/alvesph/clubefa/pull/15#issuecomment-8109937779) · [registro do laboratório](https://github.com/alvesph/clubefa/blob/7eaccd139118b82097ce4625373b57c004bf1c75/auth-lab/PENDENCIAS.md) | Candidato com c40fc38 integrado e correções do harness/A15; gate técnico reportado aprovado; A11 8/8; GitGuardian aprovado conforme relatório e parecer; Claude favorável condicionado, sem verificação independente do gate. PH aprovou adiamentos condicionados; formalização canônica e merge confirmados: [encerramento](https://github.com/alvesph/clubefa/pull/15#issuecomment-8110059891), main `5d4d9780cb0b1794bee83150f7cfe465b63a9299`, docs/ai `1c738fd6d582f29b0f411ecddc49500309b5374a`; árvores idênticas aos candidatos. Sem reexecução por ChatGPT. |

## Checkpoint P03-004A — 27/12/2026

| Tarefa | Código | Evidência | Estado |
|---|---|---|---|
| P03-004A | `a25f7fe9712fd548c295f5626f799317adf068f3` | [Aceite PH](https://github.com/alvesph/clubefa/pull/19#issuecomment-8132339387) · [PR #19](https://github.com/alvesph/clubefa/pull/19) | Gate consolidado e complemento reportados aprovados; PH confirmou visual, NVDA, zoom; Claude revisão condicionada; evidências anteriores de backend/restore identificadas por SHA. |
| P03-004A final | `7a7dfd7fd0451b3cbc082f12f3b0ad113f6a6105` | [Correções e validação dirigida](https://github.com/alvesph/clubefa/pull/19#issuecomment-8133488105) · [GitGuardian](https://github.com/alvesph/clubefa/pull/19/checks?check_run_id=161387060213) · [Encerramento](https://github.com/alvesph/clubefa/pull/19#issuecomment-8133618912) | Merge autorizado e confirmado `98343b6b6b82ba3f59b6cce9ab7647f16529cb4d`, árvore idêntica ao candidato. Docs de execução `9ca9ef025a3346471072e77f4d6f14670b59330a`. Sem reexecução independente por ChatGPT; gate 3 ainda aberto, sem deploy/dados reais. |

## Checkpoint P03-005 — 31/12/2026

| Tarefa | Código | Evidência | Estado |
|---|---|---|---|
| P03-005 — aceite funcional | `eb3a503e4b5950e6b2f301359dfc8fdf8236112d` | [Laboratório e Chromium](https://github.com/alvesph/clubefa/pull/25#issuecomment-8198261311) · [Retorno PH](https://github.com/alvesph/clubefa/pull/25#issuecomment-8200006013) | Funcional aceito; UX definitiva não aprovada |
| P03-005 — gate final | `ed440ec71f79d77ecd5b7ee0495197687cb9ceac` | [PR #25](https://github.com/alvesph/clubefa/pull/25) · [checkpoint](../tasks/P03-005.md) | Compose e restore aprovados conforme relatório Copilot (17 identidade, 15 tenancy); GitGuardian reportado aprovado. Evidência anterior não afetada de `ecc59610aaf5364c14128bd7c3474e47826c74da`. Claude favorável condicionado. PH aprovou quatro verificações manuais de acessibilidade em 31/12. Sem reexecução por ChatGPT, merge de código pendente. |
| P03-005 — integração | `16e01f9d9b80e02f3bf67735a645963a513fc5d7` | [Encerramento](https://github.com/alvesph/clubefa/pull/25#issuecomment-8256461659) · [GitGuardian](https://github.com/alvesph/clubefa/pull/25/checks?check_run_id=164024415603) · [PR #27](https://github.com/alvesph/clubefa/pull/27) | Merge autorizado e confirmado em main; 47 patches idênticos ao candidato; documentação `106a65949b1541486bd996ef018d577ff6d49328`; aceite funcional/acessibilidade, sem aprovação estética definitiva; sem reexecução pós-merge. Escopo sintético, Gate 3 aberto. |
