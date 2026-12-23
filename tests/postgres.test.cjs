const test=require('node:test');
const assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const net=require('node:net');
const {Client}=require('pg');

const databaseUrl=process.env.CLUBEFA_TEST_DATABASE_URL;
async function freePort(){
  const server=net.createServer();
  await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',resolve).on('error',reject));
  const port=server.address().port;
  await new Promise(resolve=>server.close(resolve));
  return port;
}
test('PostgreSQL real: readiness e SELECT 1', {skip:!databaseUrl}, async()=>{
  // Explicit opt-in; read-only. Never assume that process.env.DATABASE_URL is a test database.
  const db=new Client({connectionString:databaseUrl,connectionTimeoutMillis:3000});
  try{await db.connect();assert.equal((await db.query('SELECT 1 AS ok')).rows[0].ok,1);}
  finally{await db.end();}
  const port=await freePort();
  const child=spawn(process.execPath,['-r','@clubefa/telemetry/register','apps/api/dist/main.js'],{
    env:{...process.env,DATABASE_URL:databaseUrl,API_PORT:String(port),OTEL_SDK_DISABLED:'true',OTEL_TRACES_EXPORTER:'none',OTEL_METRICS_EXPORTER:'none',OTEL_LOGS_EXPORTER:'none'},
    stdio:['ignore','pipe','pipe']
  });
  let output='';
  child.stdout.on('data',v=>output+=v);child.stderr.on('data',v=>output+=v);
  try{
    let live;
    for(let i=0;i<300 && child.exitCode===null;i++){
      try{live=await fetch('http://127.0.0.1:'+port+'/api/v1/health/live');break;}
      catch{await new Promise(r=>setTimeout(r,100));}
    }
    assert.equal(live?.status,200,output);
    const ready=await fetch('http://127.0.0.1:'+port+'/api/v1/health/ready');
    assert.equal(ready.status,200,output);
    assert.deepEqual(await ready.json(),{status:'ok',version:'0.1.0'});
  }finally{
    child.kill('SIGTERM');
    await new Promise(resolve=>{if(child.exitCode!==null||child.signalCode!==null)return resolve();child.once('exit',resolve);const timer=setTimeout(()=>child.kill('SIGKILL'),6500);timer.unref();});
  }
  assert.doesNotMatch(output,/postgresql:\/\//);
});
