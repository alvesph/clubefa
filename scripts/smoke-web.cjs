const {spawn}=require('node:child_process');
const assert=require('node:assert/strict');
const net=require('node:net');
(async()=>{
 const srv=net.createServer();await new Promise(r=>srv.listen(0,'127.0.0.1',r));const port=srv.address().port;await new Promise(r=>srv.close(r));
 const child=spawn(process.execPath,[require.resolve('next/dist/bin/next'),'start','--hostname','127.0.0.1','--port',String(port)],{cwd:'apps/web',env:{...process.env,NEXT_TELEMETRY_DISABLED:'1',OTEL_SDK_DISABLED:'true',API_INTERNAL_URL:'http://127.0.0.1:1'},stdio:'ignore'});
 try{
  let health;for(let i=0;i<100;i++){try{health=await fetch('http://127.0.0.1:'+port+'/health');break;}catch{await new Promise(r=>setTimeout(r,100));}}
  assert.equal(health?.status,200); assert.deepEqual(await health.json(),{status:'ok',version:'0.1.0'});
  const page=await fetch('http://127.0.0.1:'+port+'/');assert.equal(page.status,200);assert.match(await page.text(),/API ou banco indisponível/);
  console.log('Web smoke OK: health, page, graceful API unavailable');
 } finally{child.kill('SIGTERM');}
})().catch(e=>{console.error(e);process.exitCode=1});
