'use strict';
let sdk;
// No SDK or exporters loaded unless explicitly enabled. Env is consumed by the SDK.
function startTelemetry() {
  if (process.env.OTEL_SDK_DISABLED !== 'false' || sdk) return;
  const { NodeSDK } = require('@opentelemetry/sdk-node');
  const { HttpInstrumentation } = require('@opentelemetry/instrumentation-http');
  const { ExpressInstrumentation } = require('@opentelemetry/instrumentation-express');
  const { PgInstrumentation } = require('@opentelemetry/instrumentation-pg');
  // Only explicitly selected signal exporters; no implicit OTLP endpoint.
  process.env.OTEL_TRACES_EXPORTER ??= 'none';
  process.env.OTEL_METRICS_EXPORTER ??= 'none';
  process.env.OTEL_LOGS_EXPORTER = 'none';
  sdk = new NodeSDK({instrumentations:[
    new HttpInstrumentation({ignoreIncomingRequestHook: req => !/^\/api\/v1\/health\/(?:live|ready)$/.test(req.url ?? '')}),
    new ExpressInstrumentation(),
    new PgInstrumentation({enhancedDatabaseReporting:false})
  ]});
  // Foundation permits tracing health checks only; no raw URL/body/SQL parameter collection on future domain routes.
  sdk.start();
}
async function stopTelemetry() {
  const active = sdk; sdk = undefined;
  if (active) await active.shutdown();
}
module.exports={startTelemetry,stopTelemetry};
