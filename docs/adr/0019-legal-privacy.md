# ADR 0019 — Legal & Privacy como capacidade transversal

**Estado:** direção aprovada por PH em 23/12/2026; desenho técnico detalhado, textos finais e critérios legais do piloto pendentes.

## Contexto
ClubeFã terá contas globais, clubes multi-tenant, mídia, analytics e monetização. Autenticação válida não equivale a aceite contratual, ciência de tratamento, consentimento ou licença de imagem. Uma caixa global de aceite não resolve LGPD nem direitos de terceiros.

## Decisão
Módulo transversal Legal & Privacy no monólito modular, core de segurança e privacidade que não pode ser desativado para contornar gate; não acrescentar infraestrutura. Documentos públicos versionados, aceite de Termos separado da ciência do Aviso de Privacidade e dos consentimentos opcionais granulares/revogáveis; trilha mínima e acesso próprio; políticas e licenças de mídia específicas. Keycloak mantém autenticação; aplicação impõe gate legal no servidor, sem confundir com RBAC/RLS ou estado de conta. Direitos, suporte, leitura legal e logout não ficam condicionados a novo aceite. P03-004 continua prova técnica sintética; inserir P03-004A antes de P03-005, com decisão própria de implementação. Ver [especificação](../product/legal-and-privacy.md) e [tarefa](../tasks/P03-004A.md).

## Alternativas
Aceite único no IdP: rejeitado por acoplar consentimento, termos e identidade sem granularidade e controle de versões. Plataforma de consentimento externa: adiada; custo/complexidade sem necessidade no MVP. Implementar todos os fluxos jurídicos e mídia agora: rejeitado; fundação e gates primeiro, evolução por domínio.

## Consequências
Mais uma fatia curta antes do cadastro funcional, com migrations/testes e revisão de segurança próprios. Mantém escopo local, sem produção nem dados reais. Textos, base legal por finalidade, idade, retenção, fornecedor, procedimentos de direitos e licenças ainda exigem decisão/revisão profissional antes do piloto. Não declarar certificação ou conformidade por aceite técnico.
