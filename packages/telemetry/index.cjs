'use strict';
const { trace, metrics, ROOT_CONTEXT, SpanStatusCode, SamplingDecision } = require('@opentelemetry/api');
// Next may load separate copies in its instrumentation and route bundles.
const stateKey = Symbol.for('clubefa.telemetry');
const state = globalThis[stateKey] ??= {};
const operations = new Set(['health.live', 'health.ready', 'db.ready', 'web.api.ready']);

// Accept only spans created by the probes below. Framework spans can contain
// request data even when no HTTP instrumentation plugin is registered.
const sampler = {
  shouldSample(_context, _id, name, _kind, attributes) {
    return {decision: operations.has(name) && attributes['clubefa.probe'] === true
      ? SamplingDecision.RECORD_AND_SAMPLED : SamplingDecision.NOT_RECORD};
  },
  toString: () => 'FoundationProbes'
};

function startTelemetry() {
  if (process.env.OTEL_SDK_DISABLED !== 'false' || state.sdk) return;
  try {
    const { NodeSDK } = require('@opentelemetry/sdk-node');
    // No implicit exporters, resource discovery or automatic HTTP/SQL capture.
    process.env.OTEL_TRACES_EXPORTER ??= 'none';
    process.env.OTEL_METRICS_EXPORTER ??= 'none';
    process.env.OTEL_LOGS_EXPORTER = 'none';
    const instance = new NodeSDK({
      autoDetectResources:false, textMapPropagator:null, sampler, instrumentations:[]
    });
    instance.start();
    state.sdk = instance;
  } catch {
    process.stderr.write('{"level":"warn","event":"telemetry_unavailable"}\n');
  }
}

function observe(name, action) {
  if (!state.sdk || !operations.has(name)) return action();
  const parent = name === 'db.ready' ? undefined : ROOT_CONTEXT;
  const tracer = trace.getTracer('clubefa-foundation');
  const options = {attributes:{'clubefa.probe':true}};
  const run = span => {
    const started = performance.now();
    let ended = false;
    function finish(ok) {
      if (ended) return;
      ended = true;
      span.setStatus({code:ok ? SpanStatusCode.OK : SpanStatusCode.ERROR});
      span.end();
      if (name === 'web.api.ready') {
        if (!state.webMetrics) {
          const meter = metrics.getMeter('clubefa-web');
          state.webMetrics = {
            requests:meter.createCounter('clubefa.web.api.requests'),
            duration:meter.createHistogram('clubefa.web.api.duration',{unit:'ms'})
          };
        }
        const attrs = {outcome:ok ? 'ok' : 'unavailable'};
        state.webMetrics.requests.add(1,attrs);
        state.webMetrics.duration.record(performance.now()-started,attrs);
      }
    }
    return action(finish, span.spanContext());
  };
  return parent ? tracer.startActiveSpan(name,options,parent,run) : tracer.startActiveSpan(name,options,run);
}

async function probe(name, check) {
  return observe(name,async finish=>{
    let ok = false;
    try { ok = await check(); return ok; }
    finally { finish?.(ok); }
  });
}

async function stopTelemetry() {
  const active = state.sdk;
  delete state.sdk;
  delete state.webMetrics;
  if (active) await active.shutdown();
}
module.exports={startTelemetry,stopTelemetry,probe,observe};
