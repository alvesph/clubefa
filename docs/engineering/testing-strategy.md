# Estratégia de testes e gates de qualidade
Direção aceita; ferramentas/versões e comandos reais serão escolhidos no scaffold. Testes por fatia modular, sem prometer cobertura arbitrária. Fixtures sintéticas de pelo menos dois clubes, usuários com vários papéis, datas/timezones controlados, sem credenciais/produção.

| Camada | Foco |
|---|---|
| Unitário | invariantes, estados, domínio, normalização, dependências e cálculo |
| Contrato | DTO/schema runtime, OpenAPI, compatibilidade clientes, erros/versões, capability |
| Integração API/DB | CRUD real, transação, idempotência/concorrência, migrations, auth/roles e cross-tenant, upload/storage |
| UI/Storybook | primitives/composições, Light/Dracula, breakpoints, estados transversais, teclado, leitor de tela/a11y, movimento reduzido, navegação/feature flag |
| E2E | cadastro e claim, login/recuperação, staff/membership, direitos por módulo, jornadas de clube/agenda/mural, revogação e falhas dentro da fase |
| Infra e segurança | Compose/health/restart/persistência, configuração inválida, segredos, scans/SBOM, observabilidade desligada/ativa sob falha, restore e rollback |

## Casos obrigatórios
Cross-tenant list/get/write/media/jobs/cache/export, escalada/convite/role, MFA/revogação, claim concorrente, ausência de dados vs zero, payload inválido, módulo desabilitado/dependência ausente/cliente antigo, offline/retry sem ação duplicada, schema antiga/nova compatível, falha de exporter não derruba API; verificar ausência de PII/secrets em logs e artefatos. Testes comerciais futuros: escopos, quotas, metering e licenças. Não desenvolver testes de funcionalidade inexistente; registrar cenário pendente para fase.
 
## Gates e ferramentas
Scaffold: lint/typecheck/unit, build e smoke de Compose, health e stories web, validação config e instrumentação local, sem serviço externo; evidência de execução no PR. Selecionar ferramentas conforme stack (candidatas Jest/Vitest, Playwright, Storybook test runner e axe, sem fixar pacote/versionamento agora); revisar lockfile/paths, scanning de dependências e imagens, secret scanning e SBOM para releases, vulnerabilidades tratadas por severidade/risco com exceções explícitas. Integração DB não depender de mock para autorização/constraints; testes devem limpar só ambiente test. Piloto: backup/restore testado, release rollback, hardening, privacidade, capacidade, incident runbook, QA por janela/aceite. CI mínimo quando scaffold e branch protection aprovados; pipeline de release/deploy posterior. Sem código, comando executado ou cobertura alegada.

Usar [backlog](../tasks/README.md) e critérios individuais; Docker real pendente. Casos de identidade/tenancy derivam de [ameaças](../security/threat-model.md) e [matriz](../security/permission-matrix.md). Separar resultados de ambientes.
