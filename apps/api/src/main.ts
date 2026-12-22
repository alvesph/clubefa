import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { trace, metrics } from '@opentelemetry/api';
import { AppModule } from './app.module.js';
import { readConfig } from './config.js';
import { stopTelemetry } from '@clubefa/telemetry';

async function main() {
  const config = readConfig();
  const app = await NestFactory.create(AppModule,{logger:false});
  app.setGlobalPrefix('api/v1');
  const meter = metrics.getMeter('clubefa-api');
  const requests = meter.createCounter('clubefa.health.requests');
  const duration = meter.createHistogram('clubefa.health.duration',{unit:'ms'});
  app.use((req: {path:string;method:string},res: {statusCode:number;on: (name:string,cb:()=>void)=>void},next:()=>void) => {
    const route = req.path === '/api/v1/health/live' ? 'health.live' : req.path === '/api/v1/health/ready' ? 'health.ready' : 'unknown';
    const start=performance.now();
    const span=trace.getActiveSpan()?.spanContext();
    res.on('finish',()=>{
      const attributes={route,status:res.statusCode};
      requests.add(1,attributes); duration.record(performance.now()-start,attributes);
      process.stdout.write(JSON.stringify({timestamp:new Date().toISOString(),level:'info',service:'clubefa-api',event:'http_request',...attributes,durationMs:Math.round(performance.now()-start),...(span?.traceId?{trace_id:span.traceId,span_id:span.spanId}:{})})+'\n');
    }); next();
  });
  await app.listen(config.port,'0.0.0.0');
  process.stdout.write(JSON.stringify({level:'info',event:'api_started',port:config.port})+'\n');
  let shuttingDown=false;
  async function shutdown() {
    if(shuttingDown)return; shuttingDown=true;
    const timer=setTimeout(()=>process.exit(1),5000); timer.unref();
    try { await app.close(); await stopTelemetry(); clearTimeout(timer); }
    catch { process.exitCode=1; }
  }
  process.once('SIGTERM',()=>void shutdown());
  process.once('SIGINT',()=>void shutdown());
}
void main().catch(()=>{process.stderr.write(JSON.stringify({level:'error',event:'startup_failed'})+'\n');process.exitCode=1;});
