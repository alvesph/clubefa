# ADR 0009 — Placares oportunos e análise tática interativa pós-jogo
Data: 2026-12-22. Status: direção aprovada por PH; contratos, fornecedor, custo e SLO são propostas/gates futuros.

## Decisão
MVP mantém cadastro manual e aspectos básicos, sem consumir API externa. Preparar extensão de identidade canônica, proveniência, freshness e capacidades de partida; nenhum tracking ou infraestrutura avançada antecipada. Após base, priorizar placares/eventos quase em tempo real para o produto competitivo, validar cobertura/custo/qualidade/licença antes de contratar, compartilhar ingestão por partida/lote do backend em vez de cada torcedor. Não prometer cobertura/latência até medir. Diferencial é acompanhar jogo integrado ao clube, conteúdo oficial, torcida, palpites gratuitos e análise.

Análise tática é evolução posterior, preferencialmente pós-jogo: detalhe da partida via Agenda/Jogos/Explorar/Home, sem nova aba inferior, escalação e estatísticas, campo renderizado por dados estruturados, interação com jogador e painel de dados individuais, heatmaps/posição/ações quando suportados. Sem PNG solto como experiência, sem confundir evento espacial, formação nominal e tracking, sem heatmap inventado ou tracking ao vivo nesta fase. Fonte, versão, qualidade e disponibilidade/atraso honestos. Possível premium é hipótese futura, não requisito de cobrança; palpites seguem gratuitos.

## Consequências e alternativas
Adiar integração real e processamento próprio de vídeo/GPU; não criar portal de notícias ou nova infraestrutura. Reutilizar Agenda, identidades, AppShell, componentes de partidas e dados públicos autorizados. Medir latência, cobertura, custo e adoção; exigir ADR/gate para fornecedor, direitos comerciais/redistribuição, políticas de cache/retention, apuração, SLA e budget. No MVP campos opcionais apenas quando necessários, sem código da feature antecipado. Regras detalhadas do layout/pipeline/entitlements a validar quando chegar a fase. Docs/AI somente; sem deploy, contato de fornecedor ou alteração de main.

[Central da partida](../product/match-analysis.md) · [Arquitetura](../architecture/match-data-and-analysis.md) · [Integrações](../architecture/sports-integrations.md).
