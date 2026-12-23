const {spawn} = require('node:child_process');
const assert = require('node:assert/strict');
const {createServer} = require('node:http');
const {once} = require('node:events');
const {setTimeout: delay} = require('node:timers/promises');
const {buildId} = require('@clubefa/contracts');

async function listen(server) {
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  return server.address().port;
}

async function smoke(enabled) {
  const fixture = createServer((_req,res)=>res.end(JSON.stringify({status:'ok',version:'0.1.0'})));
  const apiPort = await listen(fixture);
  const temporary = createServer();
  const port = await listen(temporary);
  temporary.close();
  const base = 'http://127.0.0.1:'+port;
  const child = spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','--hostname','127.0.0.1','--port',String(port)],{
    cwd:'apps/web',stdio:['ignore','pipe','pipe'],env:{
      ...process.env,NEXT_TELEMETRY_DISABLED:'1',API_INTERNAL_URL:'http://127.0.0.1:'+apiPort,
      OTEL_SDK_DISABLED:String(!enabled),OTEL_TRACES_EXPORTER:'console',OTEL_METRICS_EXPORTER:'console',
      OTEL_LOGS_EXPORTER:'none',OTEL_BSP_SCHEDULE_DELAY:'500'
    }
  });
  let output = '';
  for (const stream of [child.stdout,child.stderr]) stream.on('data',data=>output+=data);
  try {
    let health;
    for(let i=0;i<100;i++){
      try { health=await fetch(base+'/health'); break; } catch { await delay(100); }
    }
    assert.equal(health?.status,200);
    assert.deepEqual(await health.json(),{status:'ok',version:'0.1.0'});
    assert.equal(health.headers.get('x-build-id'),buildId);
    for (const available of [true,false]) {
      if (!available) fixture.close();
      const page=await fetch(base+'/?probe=fixture_marker',{headers:{'user-agent':'fixture_marker'}});
      assert.equal(page.status,200);
      assert.match(await page.text(),available ? /API e banco disponíveis/ : /API ou banco indisponível/);
    }
    // The SDK console reader uses its default 60 s interval.
    for (let i=0;enabled && i<750;i++) {
      if (output.includes("outcome: 'unavailable'") && output.includes('clubefa.web.api.duration')) break;
      await delay(100);
    }
  } finally {
    if (fixture.listening) fixture.close();
    if (child.exitCode===null && child.signalCode===null) {
      child.kill('SIGTERM');
      const timer=setTimeout(()=>child.kill('SIGKILL'),5000);
      await once(child,'close');
      clearTimeout(timer);
    }
  }
  assert.ok(!/fixture_marker|client\.address|url\.full|http\.target|127\.0\.0\.1.*fixture_marker/.test(output),'Unexpected request data');
  for(const signal of ['clubefa.web.api.requests','clubefa.web.api.duration','web.api.ready']) {
    assert.equal(output.includes(signal),enabled,signal);
  }
  if (enabled) for(const outcome of ['ok','unavailable']) assert.ok(output.includes("outcome: '"+outcome+"'"),outcome);
  console.log('Web smoke OK: build ID, API up/down, OTel '+(enabled?'console':'off'));
}
smoke(false).then(()=>smoke(true)).catch(error=>{console.error(error);process.exitCode=1});
