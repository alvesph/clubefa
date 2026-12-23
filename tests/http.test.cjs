const test=require('node:test');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const net=require('node:net');
async function freePort(){
  const server=net.createServer(); await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',resolve).on('error',reject));
  const port=server.address().port; await new Promise(resolve=>server.close(resolve)); return port;
}
async function runHealth(enabled) {
  const port=await freePort(), dbport=await freePort();
  const child=spawn(process.execPath,['-r','@clubefa/telemetry/register','apps/api/dist/main.js'],{env:{...process.env,API_PORT:String(port),DATABASE_URL:'postgresql://test:test@127.0.0.1:'+dbport+'/test',OTEL_SDK_DISABLED:enabled?'false':'true',OTEL_TRACES_EXPORTER:enabled?'console':'none',OTEL_METRICS_EXPORTER:enabled?'console':'none',OTEL_LOGS_EXPORTER:'none',OTEL_SERVICE_NAME:'clubefa-api-test'},stdio:['ignore','pipe','pipe']});
  let output=''; child.stdout.on('data',v=>output+=v); child.stderr.on('data',v=>output+=v);
  try {
    let live;
    for(let i=0;i<300 && child.exitCode===null;i++){try{live=await fetch('http://127.0.0.1:'+port+'/api/v1/health/live');break;}catch{await new Promise(r=>setTimeout(r,100));}}
    assert.equal(live?.status,200,output);
    assert.equal(live.headers.get('x-build-id'),require('@clubefa/contracts').buildId);
    await fetch('http://127.0.0.1:'+port+'/api/v1/health/live?probe=fixture_marker',{
      headers:{'x-probe':'fixture_marker','user-agent':'fixture_marker','baggage':'test=fixture_marker'}
    });
    assert.deepEqual(await live.json(),{status:'ok',version:'0.1.0'});
    const ready=await fetch('http://127.0.0.1:'+port+'/api/v1/health/ready');
    assert.equal(ready.status,503);
    assert.deepEqual(await ready.json(),{status:'unavailable',version:'0.1.0'});
  } finally {
    child.kill('SIGTERM');
    await new Promise(resolve=>{if(child.exitCode!==null||child.signalCode!==null)return resolve();child.once('exit',resolve);const timer=setTimeout(()=>child.kill('SIGKILL'),6500);timer.unref()});
  }
  assert.match(output,/"event":"http_request"/);
  assert.doesNotMatch(output,/postgresql:\/\/test:test/);
  assert.doesNotMatch(output,/fixture_marker|127\.0\.0\.1|client\.address|db\.query|db\.statement|url\.full|http\.target|process\.command|SELECT 1/i);
  if(enabled) {
    assert.match(output,/db\.ready/);
    assert.match(output,/clubefa\.health\.requests/);
    assert.match(output,/"trace_id":"[0-9a-f]{32}"/);
  }
  else assert.doesNotMatch(output,/"trace_id":/);
}
test('HTTP liveness/readiness sem DB, OTel off',()=>runHealth(false));
test('HTTP trace correlacionado com logger, exporter console',()=>runHealth(true));
