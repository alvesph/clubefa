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

| P03-004 — laboratório | 875165d9d875b7364d8f85ce4d9f79c95737b54e | [PR #15](https://github.com/alvesph/clubefa/pull/15) · [pendências](https://github.com/alvesph/clubefa/blob/feat/auth-keycloak/auth-lab/PENDENCIAS.md) · [GitGuardian](https://github.com/alvesph/clubefa/pull/15#issuecomment-8055487230) | Draft; 75 execuções Compose reportadas, sem falhas ou ignoradas; 10 HIGH em três imagens auxiliares; A03–A09/A11 e alerta de credenciais abertos. Sem merge/aceite. Ensaio anterior não repetido integralmente; nenhuma reexecução independente por ChatGPT. |

SHA documental usado nos três primeiros relatórios: d6525447d2e1519a0a40b871fd94ca547d75c6f6. Gate 2 aceito no escopo da fundação, placeholders até ativos autorizados. Merge posterior explicitamente autorizado e realizado no PR #4; relatório usou docs/ai c617e0335ce900804ab2cbf659b55196b7c60baa. A suíte completa foi executada antes do merge, não repetida integralmente depois; árvore idêntica e health local confirmado. Dívidas: otimização de chown, avisos de bundle/ESLint/allowScripts, ativos finais e revisão de acessibilidade contínua. A evidência de telemetria se limita a sinais testados localmente, sem Collector ou exportadores externos. [Status](../../PROJECT_STATUS.md).


## Checkpoint de revisão — 26/12/2026

| Tarefa | Código | Evidência | Estado |
|---|---|---|---|
| P03-004 — revisão de encerramento 26/12 | 2ca8d4b9a59fe639f0859171bd43837f9d24a4de / c40fc389f03f3cf645c117776ee357fa37ab5261 (Copilot, ainda não integrado na consulta) | [PR #15](https://github.com/alvesph/clubefa/pull/15) · [branch QA](https://github.com/alvesph/clubefa/tree/copilot/p03-004-lab-evidence) · pareceres Codex/Claude recebidos de PH | Integração condicionada; A13 falso positivo confirmado por PH, check histórico falho; duas correções do harness, A11 e aprovação dos gates pendentes. Nenhum teste reexecutado por ChatGPT. |
