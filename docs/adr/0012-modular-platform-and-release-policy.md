# ADR 0012 — Modularidade integral e política de releases
Data: 2026-12-22. Status: direção aceita por PH; convenções técnicas iniciais a validar no scaffold.

## Contexto e decisão
Equipes futuras devem desenvolver módulos separadamente e integrá-los ao produto sem obrigar sua ativação para todos. Modularidade em backend, web, app, Design System e UX: monólito modular inicialmente, registro estático tipado e dependências explícitas, capability backend global/tenant, controle de acesso/entitlement separados, composição UI por módulos compilados e carregamento sob demanda. Core obrigatório e ausência segura de feature, sem excluir dados ao desligar. Reusar shell e tokens. 
Adotar SemVer (primeira versão proposta 0.1.0), contratos e schema rastreáveis, Git tags/artefatos imutáveis e manifesto de release, rollback web/API compatível com DB, kill switch e estratégia de compatibilidade mobile. Build IDs próprios das lojas. Branch docs/ai permanece documental e código em main.

## Alternativas e consequências
Rejeitar microserviços/microfrontends/plug-ins remotos e release independente de todos os módulos agora: custo e complexidade sem demanda. Desacoplamento exige limites, propriedade, testes negativos de capabilities/dependências, compatibilidade e migrações. Toggle não remove binário/schema nem substitui autorização. Mobile instalado não é revertido junto com web.

## Pendências
Ferramenta de build/registro, contrato API definitivo, storage de configs, hosting, pipeline/registry, publicação e janela de suporte mobile, RPO/RTO e SLO: ADRs na fase correspondente. Sem implementação, pipeline, deploy ou publicação nesta atualização. Ver [arquitetura modular](../architecture/modular-platform.md) e [releases/rollback](../engineering/versioning-and-rollback.md).
