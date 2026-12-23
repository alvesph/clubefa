# Analytics — Insights do clube e Operação ClubeFã
Status: direção de produto aprovada por PH em 22/12/2026; definições métricas e contratos abaixo são candidatos para validação antes de código.

## Dois ambientes web
- Insights do clube: contexto de clube explícito e menu Visão geral, gestão de módulos, Equipe e acessos (somente autorizados). Titular/administrador e analista de leitura conforme [papéis](roles.md). Agregados somente do clube autorizado. Nenhum dado global ou perfil comportamental individual.
- Operação ClubeFã: área interna separada, sem escudo do tenant, acesso específico e MFA. Menu Visão geral, Uso do app, Jornadas, Clubes, Saúde da plataforma e Auditoria conforme permissão; não aparece para staff do clube. Métricas globais agregadas, sem drill-down em identidade de torcedores.
- Dashboard responsivo, tema light/Dracula, período 7/30/90 dias (30 padrão), comparação com período anterior equivalente; resumo, evolução, módulos e tabela de conteúdo. Drill-down agregado por módulo/tipo, somente se autorizado. Sem construtor livre de relatórios, exportação bruta ou dashboards por usuário no MVP.
- Exibir período, unidade, fonte/atualização e definição acessível; ausência/sem permissão/atraso não equivale a zero. Comparação sem base anterior = indisponível. Rótulos, tabelas acessíveis e estado de erro parcial, vazio, carregamento. Dados ilustrativos não são fatos.

## Indicadores iniciais
| Escopo | Indicador | Definição candidata |
|---|---|---|
| Clube | Torcedores | União deduplicada de apoio declarado (ClubSupport) e sócios ativos no fim do período, conforme roles.md; caso sócio sem apoio a validar; excluir interesses/acompanhamento |
| Clube | Sócios ativos | Pessoas com associação verificada vigente no fim do período |
| Clube | Torcedores engajados | Torcedores declarados/sócios conforme definição de torcida, únicos autenticados com interação válida no período; usuários engajados gerais são métrica distinta |
| Clube | Interações | Ações válidas distintas de torcer, cartão, comentário criado, compartilhamento iniciado (identificado como tal) e voto de campanha válido; separar tipos e não contar retries, remoção ou troca como novo engajamento |
| Clube | Impressões e alcance | Exposições qualificadas de conteúdo; alcance = atores distintos com exposição; sem misturar anônimo/logado sem definição |
| Clube | Taxa de interação | Interações válidas / impressões elegíveis, mesmo escopo e período; não representa percentual de pessoas; N/D se denominador zero |
| Plataforma | Usuários ativos | Usuários únicos autenticados com atividade qualificada no período (DAU/WAU/MAU por janela; não somar distintos diários) |
| Plataforma | Clubes ativos | Clubes publicados com atividade de produto qualificada no período |
| Plataforma | Sessões | Sessões únicas registradas; timeout/atribuição a definir |
| Plataforma | Retenção D7 | Coorte de primeira atividade qualificada que retorna no dia 7; somente coortes maduras, não média de DAU |
| Plataforma | Acesso por módulo | Visualizações qualificadas por módulo, não usuários únicos |
| Plataforma | Jornada | Mesma coorte/sessão e sequência abrir app → visualizar clube → interagir; percentuais sobre início e volume absoluto |
| Técnica | Saúde | Sessões sem falha, latência p95 com janela/fonte, erros; telemetria operacional à parte |

Gráficos: evolução diária com unidade comum, ranking por módulo, publicações por interações e/ou taxa quando houver impressões; comparação por exposição, não volume sozinho. Cartões amarelo/vermelho são avaliações, não apoio positivo; manter categorias separadas. Voto de campanha não é voto de reação. Evitar mostrar dados de votação privada/resultado parcial em conflito com regulamento. Não somar séries distintas nem inferir que compartilhamento iniciado foi concluído.

## Evolução e aceite
Coletar dados de exposição/posição/versão da ordenação desde o início do feed; começar com regra simples documentada, sem ML. Medir retenção, diversidade, avaliação negativa e retorno; não otimizar só cliques ou polarização. No MVP manter quatro cards por ambiente, evolução e distribuição/tabela ou funil simples. Componentes extensíveis por catálogo de métricas versionado (ID, unidade, escopo, definição, agregação, atualização, versão). Acesso e leitura cross-tenant negados mesmo com URL direta, filtro/ID adulterado ou cache; dados operacionais apenas permissão interna. Testar deduplicação, limites, fuso, períodos sem dados, coortes, agregações distintas e revogação. Sem monetização comportamental, perfil individual, ML ou ferramentas BI externas agora.

[Arquitetura](../architecture/product-analytics.md) · [Design System](../design/design-system.md)

## Referência visual
[Insights e Operação](../../assets/references/analytics-club-platform.png), mockup ilustrativo; não usar números como fixtures coerentes sem cálculo.

## Explorar e Jogos
Distinguir torcida, interesse editorial, acompanhamentos, palpites gratuitos e associação; não misturar com engajamento positivo de publicação. Monitorar exposição/origem (global ou perfil), CTR/engajamento por exposição, descoberta de clubes e cobertura de conteúdos, acompanhamentos e conversão a torcida apenas como métricas candidatas agregadas. Não expor preferências/palpites individuais, separar contagem de partidas por identidade canônica, registrar evento mínimo e rankingVersion. Ver [Explorar](explore.md) e ADR 0008.

## Central da partida (futuro)
Medir abertura de detalhe, utilização de acompanhamento, retorno durante/após partida e, quando existir análise pós-jogo, seleção de atleta/camada e adoção agregada. Análise esportiva não é analytics de torcida nem telemetria técnica. Sem coletar coordenadas brutas ou saúde/treino de atleta no pipeline de product analytics; não confundir acerto de palpite com métrica de jogador. Definições e instrumentação somente na fase correspondente (ADR 0009).

## Free e Premium (ADR 0010)
Insights básicos úteis em Free; histórico/comparação ampliada, detalhamento de conteúdo/campanha e relatórios agregados são capacidades premium candidatas. Separar RBAC/tenant de entitlement por plano, mesma metodologia de contagem, operação global sem vínculo ao plano; sem PII ou listas de usuários em exportação. Não definir janelas/limites agora. Relatórios de patrocinador agregados quando autorizados. Ver docs/product/monetization.md e docs/architecture/entitlements-and-sponsorship.md.
