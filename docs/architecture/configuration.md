# Configuração por ambiente e adaptadores
ADR 0013. Inspirado em Twelve-Factor: variáveis de ambiente/secret injection para configuração de infraestrutura, contratos tipados, validação startup, defaults seguros; configuração de produto/tenant/flags auditada no backend, não misturar com env global. Valores abaixo propostos; não são arquivo executável nem credenciais.

```dotenv
APP_ENV=development
APP_VERSION=0.1.0
API_PORT=3001
LOG_LEVEL=info
DATABASE_URL=
DATABASE_POOL_MAX=10
STORAGE_DRIVER=local
STORAGE_LOCAL_PATH=/data/uploads
CACHE_DRIVER=none
AUTH_PROVIDER=
AUTH_ISSUER=
PUBLIC_API_ENABLED=false
PRODUCT_ANALYTICS_ENABLED=false
OTEL_SDK_DISABLED=true
OTEL_SERVICE_NAME=clubefa-api
OTEL_EXPORTER_OTLP_ENDPOINT=
OTEL_TRACES_EXPORTER=none
OTEL_METRICS_EXPORTER=none
OTEL_LOGS_EXPORTER=none
```

## Regras
- Config module por aplicação, schema runtime com tipos/ranges/enums, erro claro sem imprimir valores secretos, fail fast para campos obrigatórios em ambiente ativo. Campos do provider desativado não exigidos nem instanciados; provider desconhecido ou inseguro falha fechado. Versão de release derivada de build/release manifest, não aceitar env para falsificar identidade de artefato.
- .env.example só placeholders/defaults seguros, .env local ignorado, segredos injetados por runtime/arquivo protegido ou mecanismo futuro; não em ARG de build, imagem, repo, logs ou frontend. Variáveis públicas do Next.js explicitamente allowlisted (URLs públicas/flags não sensíveis); não usar prefixo NEXT_PUBLIC para credencial e não assumir que env de build muda sem rebuild. Config pública runtime somente se necessária e controlada.
- Dev/test/piloto separados com DB, volumes, cookies, origem/CORS e credenciais diferentes, fixtures sintéticas; mudanças de config auditadas e compatíveis com revisão registrada. Rotacionar/revogar segredo e acesso sem reescrever regra de domínio. Auth real obrigatório no piloto; provider dev jamais habilitado ali.
- Porta de storage, cache, identidade, notificação e integrações conforme necessidade real. Implementar só adaptador local necessário; contrato e adapter futuro por ADR, não construir stubs de todos os serviços. Cache none é ausência de cache distribuído, não bypass de política. PostgreSQL local/gerenciado usa conexão configurável e migrations compatíveis, pool/timeout revisados.
- PUBLIC_API_ENABLED é kill switch global sem endpoints comerciais no MVP; não substituir autorização/quotas. PRODUCT_ANALYTICS_ENABLED inicialmente desligado no scaffold: ingestão de produto evolui conforme roadmap (não confundir instrumentação técnica com analytics). OTel defaults disabled/none não enviam dados; validar comportamento dos SDKs escolhidos e não iniciar exportador/worker se inativo.
- Testar configuração inválida, segredo não exposto, ausência de provider desabilitado, fail closed, isolamento de ambientes e mudança de adapter. Troca de infraestrutura envolve migração/cutover/rollback, não somente env. Referências: [Twelve-Factor Config](https://12factor.net/config), [OTel SDK config](https://opentelemetry.io/docs/specs/otel/configuration/sdk-environment-variables/).
