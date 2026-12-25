const {chromium}=require('playwright');
const {readFileSync}=require('node:fs');
const {connect}=require('node:tls');
const {X509Certificate,createHash}=require('node:crypto');
const assert=require('node:assert/strict');
const base='https://app.localhost:8443';
const idp='https://id.localhost:8443';
const factor=process.argv.includes('--otp')?JSON.parse(readFileSync('/run/fator.json','utf8')):null;
const [user,password]=readFileSync('/run/acesso.txt','utf8').trim().split('\n');
const dns=require('node:dns').promises;
async function pin(host){
  return new Promise((resolve,reject)=>{
    const socket=connect({host,port:8443,servername:host,ca:readFileSync('/run/root.crt')},()=>{
      const key=new X509Certificate(socket.getPeerCertificate().raw).publicKey.export({type:'spki',format:'der'});
      resolve(createHash('sha256').update(key).digest('base64'));socket.end();
    });
    socket.once('error',reject);
  });
}
let stage='tls';
async function run(){
  const hosts=['app.localhost','id.localhost'];
  const pins=await Promise.all(hosts.map(pin));
  const addr=(await dns.lookup(hosts[0])).address;
  const browser=await chromium.launch({args:['--ignore-certificate-errors-spki-list='+pins.join(','),
    '--host-resolver-rules=MAP app.localhost '+addr+',MAP id.localhost '+addr,'--no-proxy-server']});
  try{
    const context=await browser.newContext({locale:'pt-BR'});
    const page=await context.newPage();
    page.setDefaultTimeout(45000);
    page.on('response',r=>{const u=new URL(r.url());if(r.request().isNavigationRequest())console.log(r.status(),u.hostname,u.pathname);});
    await page.goto(base+'/entrar');
    const login=page.getByRole('button',{name:'Entrar com Keycloak'});
    await login.waitFor();
    for(const width of [320,390,768,1440]){
      await page.setViewportSize({width,height:800});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await page.getByRole('button',{name:'Tema Dracula'}).click();
    await page.locator('[data-theme=dark]').waitFor();
    stage='csrf';
    assert.equal(await page.evaluate(()=>fetch('/auth/login',{method:'POST'}).then(r=>r.status)),403);
    stage='authorize';
    await login.click();
    await page.locator('#username').waitFor();
    const url=new URL(page.url());
    assert.equal(url.origin,idp);
    for(const [key,value] of Object.entries({code_challenge_method:'S256',response_type:'code',client_id:'clubefa-web',redirect_uri:base+'/auth/callback'}))assert.equal(url.searchParams.get(key),value);
    for(const key of ['nonce','state','code_challenge'])assert.ok(url.searchParams.get(key));
    if(process.argv.includes('--negative')){
      stage='negative';
      for(const path of ['/admin/','/realms/clubefa/login-actions/reset-credentials','/realms/clubefa/protocol/openid-connect/registrations']){
        assert.equal((await context.request.get(idp+path,{maxRedirects:0})).status(),404);
      }
      const wrong=new URL(url);
      wrong.searchParams.set('redirect_uri',base+'/other');
      assert.equal((await context.request.get(wrong.href,{maxRedirects:0})).status(),400);
      const csrf=(await (await context.request.get(base+'/auth/session')).json()).csrf;
      const denied=await context.request.post(base+'/auth/login',{form:{csrf},headers:{Origin:'https://invalid.example'},maxRedirects:0});
      assert.equal(denied.status(),403);
      assert.ok(!denied.headers()['access-control-allow-origin']);
      assert.equal((await context.request.get(base+'/auth/backchannel-logout')).status(),404);
      console.log('PASS admin reset registration redirect origin CORS backchannel');
      return;
    }
    stage='login';
    await page.fill('#username',factor?.user??user);
    await page.fill('#password',factor?.password??password);
    await page.click('#kc-login');
    if(factor){
      stage='totp';
      await page.locator('#otp').waitFor();
      assert.ok(!(await context.cookies(base)).some(c=>c.name==='__Host-clubefa'));
      const counter=Buffer.alloc(8);
      counter.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));
      const mac=require('node:crypto').createHmac('sha1',factor.otp).update(counter).digest();
      const code=(mac.readUInt32BE(mac[mac.length-1]&15)&0x7fffffff)%1000000;
      await page.fill('#otp',String(code).padStart(6,'0'));
      await page.locator('#otp').press('Enter');
      await page.waitForURL(u=>u.origin===base || u.pathname.endsWith('/required-action'));
      if(new URL(page.url()).origin===idp){
        stage='email';
        const mail=async path=>(await fetch('http://smtp:8025/api/v1/'+path)).json();
        const list=await mail('messages');
        const message=list.messages.find(m=>m.To.some(t=>t.Address==='fator@example.invalid'));
        const body=await mail('message/'+message.ID);
        const link=new URL(body.Text.match(/https:\/\/id\.localhost:8443\/realms\/clubefa\/login-actions\/action-token[^\s]+/)[0]);
        assert.equal(link.origin,idp);
        await page.goto(link.href);
        console.log('PASS SMTP local');
      }
      console.log('PASS TOTP challenge');
    }
    await page.waitForURL(base+'/entrar*');
    stage='session';
    await page.getByText('Sessão ativa',{exact:true}).waitFor();
    const cookie=(await context.cookies(base)).find(c=>c.name==='__Host-clubefa');
    assert.ok(cookie?.secure && cookie.httpOnly && cookie.sameSite==='Lax');
    assert.ok(await page.evaluate(()=>Object.keys(localStorage).every(k=>k==='cf-theme')));
    await page.getByRole('button',{name:'Verificar sessão'}).click();
    await page.getByText('Sessão confirmada pelo servidor.').waitFor();
    const other=await context.newPage();
    await other.goto(base+'/entrar');
    await other.getByText('Sessão ativa',{exact:true}).waitFor();
    if(process.argv.includes('--faults')){
      const input=require('node:readline').createInterface({input:process.stdin})[Symbol.asyncIterator]();
      for(const [name,status,active] of [['idp',503],['store',503],['restored',200,true],['suspended',200,false],['reactivated',200,false]]){
        stage=name;
        console.log('READY '+name);
        assert.equal((await input.next()).value,name);
        const response=await context.request.get(base+'/auth/session',{headers:{cookie:cookie.name+'='+cookie.value}});
        assert.equal(response.status(),status);
        assert.equal((await response.json()).authenticated,active);
        console.log('PASS '+name);
      }
      process.stdin.destroy();
      return;
    }
    if(process.argv.includes('--refresh')){
      stage='refresh';
      await page.waitForTimeout(301000);
      const parallel=await Promise.all([page,other].map(tab=>tab.evaluate(async()=>{
        const response=await fetch('/auth/session');
        return response.ok && (await response.json()).authenticated;
      })));
      assert.deepEqual(parallel,[true,true]);
      await page.getByRole('button',{name:'Verificar sessão'}).click();
      await page.getByText('Sessão confirmada pelo servidor.').waitFor();
      const result=await context.request.get(base+'/auth/session');
      assert.equal((await result.json()).authenticated,true);
      console.log('PASS after access token expiry');
    }
    stage='logout';
    await page.getByRole('button',{name:'Sair'}).click();
    await page.waitForURL(base+'/signed-out');
    assert.equal(await other.evaluate(()=>fetch('/auth/session').then(r=>r.json()).then(x=>x.authenticated)),false);
    const stale=await context.request.get(base+'/auth/session',{headers:{cookie:cookie.name+'='+cookie.value}});
    assert.equal((await stale.json()).authenticated,false);
    console.log('PASS TLS PKCE CSRF themes widths session logout second-tab replay');
  }finally{await browser.close();}
}
run().catch(e=>{console.error('failed',stage,e.name,e.code??'');process.exitCode=1;});
