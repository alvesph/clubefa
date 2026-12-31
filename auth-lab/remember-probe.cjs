// Only for the disposable realm created by remember-probe.sh. Changes a fixture password.
const {chromium}=require('playwright');
const {readFileSync}=require('node:fs');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const base='https://app.localhost:8443';
const idp='https://id.localhost:8443';
assert.equal(process.env.CF_D01_DISPOSABLE,'1');
let [user,password]=readFileSync('/run/acesso.txt','utf8').trim().split('\n');
const dns=require('node:dns').promises;
// Use a temporary Chromium profile. No certificate exceptions or global trust changes.
const home=require('node:fs').mkdtempSync('/tmp/cf-chrome-');
const nss=home+'/.local/share/pki/nssdb';
require('node:fs').mkdirSync(nss,{recursive:true});
require('node:fs').mkdirSync(home+'/.pki');
require('node:fs').symlinkSync(nss,home+'/.pki/nssdb');
execFileSync('certutil',['-N','--empty-password','-d','sql:'+nss]);
execFileSync('certutil',['-A','-d','sql:'+nss,'-n','ClubeFa lab','-t','C,,','-i','/run/root.crt']);
const oidc=require('openid-client');
const issuer=new URL(idp+'/realms/clubefa');
const redirect_uri=base+'/auth/callback';
let stage='discovery';
async function run(){
  assert.equal(user,'torcedor-lab');
  for(let i=0;i<120;i++){
    const ready=await fetch(issuer.href+'/.well-known/openid-configuration',{signal:AbortSignal.timeout(3000)}).catch(()=>null);
    if(ready?.ok)break;
    await new Promise(resolve=>setTimeout(resolve,2000));
  }
  const [clientSecret,adminSecret]=readFileSync(0,'utf8').trim().split('\n');
  const config=await oidc.discovery(issuer,'clubefa-web',clientSecret);
  const addr=(await dns.lookup('id.localhost')).address;
  const launch={env:{...process.env,HOME:home},args:['--host-resolver-rules=MAP app.localhost '+addr+',MAP id.localhost '+addr,'--no-proxy-server']};
  const browser=await chromium.launch(launch);
  try{
    async function login(remember,action=false){
      stage='authorization';
      const page=await browser.newPage();
      page.setDefaultTimeout(45000);
      const state=oidc.randomState(),nonce=oidc.randomNonce(),pkceCodeVerifier=oidc.randomPKCECodeVerifier();
      const target=oidc.buildAuthorizationUrl(config,{redirect_uri,scope:'openid profile email',response_type:'code',state,nonce,
        code_challenge_method:'S256',code_challenge:await oidc.calculatePKCECodeChallenge(pkceCodeVerifier),
        prompt:'login',max_age:'0',...(action?{kc_action:'UPDATE_PASSWORD'}:{})});
      await page.goto(target.href);
      stage='remember';
      const opt=page.locator('#rememberMe');
      await opt.waitFor();
      assert.equal(await opt.isChecked(),false);
      if(remember)await opt.check();
      await page.fill('#username',user);
      await page.fill('#password',password);
      await page.click('#kc-login');
      if(action){
        stage='change';
        const next=require('node:crypto').randomBytes(28).toString('base64url');
        password=next;
        await page.fill('#password-new',next);
        await page.fill('#password-confirm',next);
        const others=page.locator('input[name=logout-sessions]');
        console.log('logout-others offered',await others.count(),'default',await others.count()?await others.isChecked():null);
        await page.locator('button[type=submit],input[type=submit]').first().click();
      }
      stage='callback';
      await page.waitForURL(u=>u.origin+u.pathname===redirect_uri);
      stage='exchange';const url=new URL(page.url());
      if(action)assert.equal(url.searchParams.get('kc_action_status'),'success');
      const response=await oidc.authorizationCodeGrant(config,url,{pkceCodeVerifier,expectedState:state,expectedNonce:nonce,idTokenExpected:true});
      const claims=response.claims();
      assert.equal(claims.email_verified,true);
      assert.equal(claims.sub,'ba9b1da4-ff85-46e5-950e-33dca367a411');
      assert.ok(response.expires_in>0&&response.expires_in<=300);
      assert.ok(claims.sid&&claims.auth_time);
      const data=await oidc.tokenIntrospection(config,response.access_token);
      assert.ok(data.active&&data.sid===claims.sid&&data.sub===claims.sub);
      assert.equal(data.cf_remember,remember);
      assert.equal(claims.cf_remember,remember);
      assert.ok(Number.isSafeInteger(claims.cf_started)&&claims.cf_started<=claims.auth_time+1);
      if(remember){
        stage='SSO';
        const nextState=oidc.randomState(),nextNonce=oidc.randomNonce(),verifier=oidc.randomPKCECodeVerifier();
        const silent=oidc.buildAuthorizationUrl(config,{redirect_uri,scope:'openid profile email',response_type:'code',
          state:nextState,nonce:nextNonce,code_challenge_method:'S256',code_challenge:await oidc.calculatePKCECodeChallenge(verifier),prompt:'none'});
        await page.goto(silent.href);
        const reused=await oidc.authorizationCodeGrant(config,new URL(page.url()),{
          pkceCodeVerifier:verifier,expectedState:nextState,expectedNonce:nextNonce,idTokenExpected:true});
        const refreshed=await oidc.refreshTokenGrant(config,reused.refresh_token);
        assert.ok(refreshed.refresh_token&&refreshed.refresh_token!==reused.refresh_token);
        for(const session of [reused,refreshed]){
          const current=await oidc.tokenIntrospection(config,session.access_token);
          assert.ok(current.active&&current.sid===claims.sid&&current.sub===claims.sub);
          assert.equal(current.cf_started,claims.cf_started);
          assert.equal(current.cf_remember,true);
        }
        console.log('PASS SSO and rotated refresh preserve session origin and mode');
      }
      await page.context().close();
      console.log({remember,action,active:data.active,access:response.expires_in,refresh:response.refresh_expires_in,
        idClaim:claims.cf_remember??'absent',introspection:data.cf_remember??'absent',rememberFields:Object.keys(claims).filter(k=>/remember/i.test(k))});
      return response;
    }
    async function authenticated(page){
      const result=await page.request.get(base+'/auth/session');
      assert.equal(result.status(),200);
      return (await result.json()).authenticated;
    }
    async function bff(remember,factor,driver=browser){
      stage='bff-login';
      const page=await driver.newPage();
      await page.goto(base+'/entrar');
      const {csrf}=await (await page.request.get(base+'/auth/session')).json();
      const start=await page.request.post(base+'/auth/login',{form:{csrf},headers:{Origin:base},maxRedirects:0});
      assert.equal(start.status(),303);
      await page.goto(start.headers().location);
      if(remember)await page.check('#rememberMe');
      await page.fill('#username',factor?.user??user);
      await page.fill('#password',factor?.password??password);
      await page.click('#kc-login');
      if(factor){
        await page.locator('#otp').waitFor();
        const counter=Buffer.alloc(8);
        counter.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));
        const mac=require('node:crypto').createHmac('sha1',factor.otp).update(counter).digest();
        const code=(mac.readUInt32BE(mac[mac.length-1]&15)&0x7fffffff)%1000000;
        await page.fill('#otp',String(code).padStart(6,'0'));
        await page.locator('#otp').press('Enter');
      }
      await page.waitForURL(base+'/entrar**');
      stage='bff-cookie';
      const cookie=(await page.context().cookies(base)).find(c=>c.name==='__Host-clubefa');
      assert.ok(cookie?.secure&&cookie.httpOnly&&cookie.sameSite==='Lax');
      if(remember)assert.ok(cookie.expires>Date.now()/1000+2591800&&cookie.expires<=Date.now()/1000+2592001);
      else assert.equal(cookie.expires,-1);
      assert.equal(await authenticated(page),true);
      console.log('PASS BFF session, persistent:',remember);
      return page;
    }
    for(const remember of [false,true]){
      const path=home+'/restart-'+remember;
      const before=await chromium.launchPersistentContext(path,launch);
      try{await bff(remember,null,before);}finally{await before.close();}
      const after=await chromium.launchPersistentContext(path,launch);
      try{assert.equal(await authenticated(await after.newPage()),remember);}finally{await after.close();}
      console.log('PASS browser restart',remember);
    }
    const normal=await login(false);
    const extended=await login(true);
    const ordinary=await bff(false);
    const remembered=await bff(true);
    const changed=await login(false,true);
    assert.equal(new Set([normal,extended,changed].map(r=>r.claims().sid)).size,3);
    stage='revocation';
    const revoked=[];
    for(const [mode,session] of [['common',normal],['persistent',extended]]){
      const {active}=await oidc.tokenIntrospection(config,session.access_token);
      console.log(mode,'after credential change active:',active);
      revoked.push(active===false);
    }
    for(const page of [ordinary,remembered])assert.equal(await authenticated(page),false);
    console.log('PASS BFF rejection after password change');
    const signal=normal.claims().cf_remember===false&&extended.claims().cf_remember===true;
    const windows=normal.refresh_expires_in>1740&&normal.refresh_expires_in<=1800&&
      extended.refresh_expires_in>604740&&extended.refresh_expires_in<=604800;
    console.log({signal,windows,revoked});
    assert.ok(signal&&windows&&revoked.every(Boolean),'D01/D06');
    await ordinary.close();
    await remembered.close();
    stage='admin';
    stage='credential-probe';
    await require('./credential-probe.cjs')(adminSecret,bff,authenticated,browser,config);
  }finally{await browser.close();}
}
run().catch(error=>{console.error('FAIL',stage,error.name,error.stack?.match(/[a-z-]+probe[.]cjs:[0-9]+/g));process.exitCode=1;});
