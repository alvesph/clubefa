# Monetização — Free, Premium, publicidade e parcerias
Status: direção e divisão inicial aceitas por PH em 22/12/2026; preços, limites numéricos, percentuais, cobrança, provedores, direitos e rollout pendentes. MVP com fundação comercial simulada na fase 3B, sem contratação de integração de anúncios/cobrança. Não associar plano do clube ao status do sócio-torcedor ou ao staff do clube.

## Planos por perfil/tenant de clube
| Capacidade | Free | Premium |
|---|---|---|
| Perfil, Mural, Agenda, Elenco, Memorial | acesso base | acesso base |
| Contadores de torcida/sócios | sim | sim |
| Insights básicos (totais e engajamento) | sim | sim |
| Histórico de Insights | limitado (janela a definir) | ampliado |
| Comparação de períodos | básica/limitada | avançada |
| Desempenho de conteúdo/campanha | distribuição básica | detalhado, filtros permitidos |
| Exportação de relatório agregado | não | proposta |
| Relatório agregado para patrocinadores | não | proposta |

Indicadores básicos precisam ser úteis no Free; não apagar dados na troca de plano nem inventar métricas como teaser. Manter catálogo de métricas, metodologia e agregações consistentes em todos os planos. Entitlement de plano e permissão do ator/tenant são controles independentes e obrigatórios; moderador não recebe Insights por existência de Premium. Segurança, privacidade, moderação e isolamento não são benefícios pagos. Operação interna ClubeFã não depende do plano do clube. Sem exportação de PII ou listas de usuários; relatório patrocinador só agregado/permitido, suprimir grupos identificáveis. Downgrade preserva dados conforme política e restringe capacidade, não reduz integridade ou autorização. Futura análise tática premium é hipótese separada; palpites sempre gratuitos.
 
## Receitas
1. Assinaturas de clubes (Premium); preços e ofertas pendentes.
2. Publicidade/patrocínios da plataforma.
3. Parcerias do clube, com eventual participação do ClubeFã negociada futuramente. Receita do clube e da plataforma separadas; sem percentual, comissão ou contrato assumido.
 
## Formatos comerciais
- SponsoredCard: anúncio nativo integrado a feed, rótulo Publicidade/Patrocinado e identidade do anunciante inequívocas, um CTA, sem simular publicação oficial.
- SponsorBanner: card/banner compacto, horizontal em desktop e adaptação legível no mobile; dimensões/proporção por conteúdo, sem banner gigante no perfil do clube/fundo decorativo. Não inserir espaços vazios se não houver anúncio.
- CampaignSponsor / MatchSponsor: identificação contextual de parceiro autorizado em campanha/partida; não interferir em regulamento, resultado, avaliação, votação, palpite ou placar.
- PartnerOffer: benefício/discount com condições transparentes e link seguro, sem promessa inventada.
 
Posicionamento e frequência controlados pela plataforma, testar legibilidade e concentração, não intercalar anúncios em formulários, autenticação, votação ou ação focada; excluir anúncio invasivo, pop-up interstitial, autoplay, conteúdo que imite botão/alerta, categorias de alto risco e propaganda de apostas. Sem redes adtech/programáticas, tracking de terceiros, beacon, pixel ou perfil comportamental individual nesta etapa. Começar com patrocínio direto/manual, conteúdo aprovado, janela de exibição e escopo (global ou clube), sem layout/CSS/HTML executável e sem permissões administrativas concedidas a anunciante. Métricas agregadas de impressões/clicks válidos com identificação comercial, sem confundir com engajamento orgânico; transparência e privacy review antes de ativar. Frequency cap e regras de prioridade, anúncios no Premium, elegibilidade e direitos de imagem/marca pendentes; não bloquear a experiência do usuário por ausência de anúncio.
 
## Gate
Validar modelo comercial, plano e capacidades, políticas de anúncio/moderação, classificação/direitos, privacidade/consentimento, retenção, cobrança, contratos e cancelamento antes de ativar. Trabalhar com fixtures e feature flag de desenvolvimento inicialmente, sem pagamentos reais ou fornecedores externos. Ver [arquitetura](../architecture/entitlements-and-sponsorship.md) e [Design System](../design/foundations-and-motion.md).

## API comercial futura (ADR 0015)
Receita adicional independente de assinaturas de clubes e publicidade: planos de API por cliente/dataset/volume, Sandbox, Starter, Pro e Enterprise como hipóteses; sem precificação ou venda no MVP. API própria da aplicação não é API comercial. Licença/proveniência e direitos de distribuição são requisitos de cada dataset; nenhum dado privado ou terceiro sem permissão. Quotas, credenciais, metering/faturamento separados de analytics e entitlements de clube; ver [arquitetura API comercial](../architecture/public-api.md).

## Ampliação comercial aprovada por PH — 24/12/2026
Central de Monetização global: configurar por feature identificada, público pagador, tenant, plano, moeda, preço fixo/recorrente/avulso, comissão, franquia, isenção, desconto e vigência; permitir modelos híbridos e agendamento sem deploy. Cobrança por consumo e créditos completos são evolução. Segurança e privacidade nunca são monetizadas. Políticas versionadas, sem cobrança retroativa indevida, respeitando contratos e comunicação prévia.
 
Sócio-torcedor (ST): clube define planos, benefícios e mensalidades; plataforma define comissão negociável por clube, piso opcional e incentivos. Preferir split pelo provedor, sem custódia direta; validar taxas, base bruta/líquida, estornos, repasses, obrigações fiscais e legais antes de operação. Painel do clube no MVP do módulo ST: associados ativos/adimplentes, inadimplência, conversão, cancelamentos, receita, comissão, repasses, conciliação, metas e histórico; acesso granular ao próprio tenant. Carteirinha, benefícios e campanhas conforme fatias aprovadas; analytics avançado de retenção e automação posteriores.
 
Incentivos configuráveis por conversão, crescimento, volume e retenção: descontos de comissão, piso mensal opcional, isenções, créditos de promoção e capacidades premium. Base elegível definida pela plataforma, contas verificadas e vínculos válidos, pagamentos liquidados, deduplicação, janela e snapshot auditáveis; evitar manipulação, quedas artificiais de receita nas faixas e cobrança acima da arrecadação quando o piso for deduzido do split. Simular faixas marginais ou créditos antes de aprovar fórmula. Não fixar percentuais, metas ou piso nesta etapa.
 
Agitar (nome de trabalho; não usar “Turbinar”): promoção paga de publicações, eventos, campanhas, ST, ingressos e conteúdo autorizado, por duração/alcance/orçamento conforme regras futuras. Identificação comercial transparente, métricas separadas de orgânico, moderação, limites de frequência, sem garantia de alcance não validada. Contratos preparados na fundação; entrega da promoção e créditos em fatias posteriores.
