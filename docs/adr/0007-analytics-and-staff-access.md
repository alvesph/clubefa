# ADR 0007 — Analytics separado e acessos administrativos delegáveis
Data: 2026-12-22. Status: direção de produto aceita por PH; detalhes técnicos e matriz de permissões candidatos para validação antes de implementar.
 
## Decisão
Dois dashboards web: Insights por tenant e Operação interna global, leitura agregada com permissão explícita; componentes analíticos reutilizáveis em light/Dracula. Instrumentação de eventos versionados orientada a produto, separada da telemetria técnica e auditoria. Começar simples: API modular, banco relacional candidato PostgreSQL e worker periódico. Sem mensageria/warehouse/ML antecipados. Registrar exposição e versão de ranking para evolução mensurável.
 
Proprietário delega acesso com papéis locais predefinidos, incluindo Moderador e Analista de leitura; convite/revogação e auditoria, sem permissões globais implícitas. Menor privilégio e autorização servidor-side em todas as operações, inclusive agregados. Sem editor genérico de políticas no MVP.
 
## Consequências e pendências
Definir contrato, dedupe, coortes e retenção/privacidade antes do piloto; testes cross-tenant, revogação, convites e injeção de eventos. As definições e nomes dos papéis/componentes são propostas, não features implementadas. Detalhar titularidade, provedor de identidade, regras de moderação, ações específicas de campanha e billing em suas fases. Sem alterar main ou contratar infraestrutura.
 
Referências: [Analytics](../product/analytics.md), [arquitetura](../architecture/product-analytics.md), [papéis](../product/roles.md), [Design System](../design/design-system.md).
