# ADR 0010 — Fundações visuais, web-first e monetização inicial
Data: 2026-12-22. Status: direção aprovada por PH; baseline visual e técnico a validar no scaffold, políticas comerciais detalhadas pendentes.

## Decisão
Manter estética clean, paletas Light/Dracula aprovadas, tokens semânticos, Inter e Lucide como baseline, ícones próprios de futebol licenciados. Componentes reutilizáveis e estados, responsividade, foco/contraste/movimento reduzido. Microinterações curtas; agitar discretamente punho uma vez ao Torcer, sem efeito exagerado ou sucesso falso; não multiplicar animações por tela. Validar visual e estados pelo Storybook web; primeiro web público/admin responsivos, depois app nativo, tokens e contratos compartilhados sem reutilizar DOM. Docker Compose local para web/API/DB/catalogo, sem hosting, cloud, API externa ou serviço extra agora. Código em branch feat partindo da main, docs via worktree, docs/ai sem executáveis.
 
Planos Free e Premium por clube, Insights básicos úteis no Free, histórico/comparação/detalhes/relatórios avançados como propostas Premium, sem prejudicar segurança/moderação/privacidade. RBAC e entitlement independentes no backend. Publicidade nativa discreta identificada, patrocínios/parcerias diretas, receita clube/plataforma separada; sem adtech programático, anúncios invasivos, pagamento ou contratação agora. Sem preços/percentuais/limites aprovados. Não monetizar palpites.
 
## Consequências e gate
Baseline de medidas/duração/cores semânticas complementares e regras propostas precisa validar contraste, acessibilidade, licenças e funcionamento real antes da produção; não afirmar testes não executados. Fase seguinte scaffold web local em PR separado, nenhuma build/deploy nesta atualização. Detalhes de monetização, autenticação, DB/package manager/versões e hosting continuam pendentes conforme ADR 0001, validar regulação/consentimento e contratos antes de ativar campanhas comerciais.
 
[Fundações](../design/foundations-and-motion.md) · [Desenvolvimento local](../engineering/local-development.md) · [Monetização](../product/monetization.md) · [Entitlements](../architecture/entitlements-and-sponsorship.md).
