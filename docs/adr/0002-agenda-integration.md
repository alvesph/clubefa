# ADR 0002 — Agenda e fontes de dados
Data: 2026-12-22. Status: direção de produto aceita por PH; escolhas técnicas detalhadas propostas.

## Contexto
Clubes pequenos podem não ter cobertura externa; Agenda precisa reunir jogos, resultados e eventos próprios. Dependência direta do provedor no frontend prejudicaria disponibilidade, custo e flexibilidade.

## Decisão de produto
Agenda pública com filtros Todos/Jogos/Eventos, lista/calendário, próximos e resultados; administração web com formulário dinâmico e visibilidade de origem/status. Manual primeiro; preparar integração externa no backend, com armazenamento próprio e uma consulta unificada. O conceito visual dark Dracula aprovado está descrito em [Agenda](../product/agenda.md). Home usa o mesmo MatchCard e fonte de dados.

## Alternativas e consequências
A) somente manual: simples, mas exige atualizar jogos e resultados; adequado a MVP, não limitar modelo à origem manual.
B) frontend chama provedor: acoplamento, credenciais/cotas e indisponibilidade; rejeitado para esta direção.
C) adaptadores backend + persistência: flexibilidade, disponibilidade, maior necessidade de normalização e revisão; direção escolhida, integração efetiva futura.
D) importação sem revisão/override: menor esforço, risco de duplicatas/conflitos; não adotada como padrão implícito.
 
## Pendências
API/provedor/licença, cobertura e custo; frequência, status/precedência por campo, auto-publicação, idempotência e mecanismos de sync, notificações, mapeamento canônico entre clubes. Detalhes em [integrações](../architecture/sports-integrations.md); aprovar ADR do fornecedor antes de implementar. Não implica contratação de serviço nem atualização ao vivo no MVP.
