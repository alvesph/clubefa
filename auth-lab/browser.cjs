const {chromium}=require('playwright');
const {readFileSync}=require('node:fs');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const base='https://app.localhost:8443';
const idp='https://id.localhost:8443';
const factor=process.argv.includes('--otp')?JSON.parse(readFileSync('/run/fator.json','utf8')):null;
const [user,password]=readFileSync('/run/acesso.txt','utf8').trim().split('\n');
const dns=require('node:dns').promises;
// Use a temporary Chromium profile. No certificate exceptions or global trust changes.
const home=require('node:fs').mkdtempSync('/tmp/cf-chrome-');
const nss=home+'/.local/share/pki/nssdb';
require('node:fs').mkdirSync(nss,{recursive:true});
require('node:fs').mkdirSync(home+'/.pki');
require('node:fs').symlinkSync(nss,home+'/.pki/nssdb');
execFileSync('certutil',['-N','--empty-password','-d','sql:'+nss]);
execFileSync('certutil',['-A','-d','sql:'+nss,'-n','ClubeFa lab','-t','C,,','-i','/run/root.crt']);
async function visual(page,selector) {
  for(const [width,zoom] of [[320,1],[390,1],[768,1],[1440,1],[1280,2],[1280,4]]){
    await page.setViewportSize({width,height:800});
    const valid=await page.evaluate(z=>{
      document.documentElement.style.zoom=String(z);
      return document.documentElement.scrollWidth<=innerWidth+1;
    },zoom);
    assert.ok(valid,'overflow');
  }
  await page.evaluate(()=>document.documentElement.style.zoom='1');
  const ratios=await page.locator(selector).evaluate(el=>{
    const css=getComputedStyle(el);
    function luminance(color){
      color=color.trim();
      if(color.startsWith('#'))color=color.slice(1).match(/../g).map(hex=>parseInt(hex,16)).join(',');
      const rgb=color.match(/[0-9.]+/g).map(Number).slice(0,3).map(n=>n/255).map(x=>x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4);
      return rgb[0]*0.2126+rgb[1]*0.7152+rgb[2]*0.0722;
    }
    const contrast=(a,b)=>(Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);
    const surface=luminance(css.getPropertyValue('--surface'));
    return [contrast(luminance(css.color),luminance(css.backgroundColor)),
      contrast(luminance(css.getPropertyValue('--control-border')),surface),
      contrast(luminance(css.getPropertyValue('--focus')),surface)];
  });
  console.log('contrast CTA border focus',ratios.map(n=>n.toFixed(2)));
  assert.ok(ratios[0]>=4.5 && ratios[1]>=3 && ratios[2]>=3);
}
async function capture(page,screen,theme){
  const label=process.argv.find(arg=>['--before','--after'].includes(arg));
  if(!label)return;
  const folder='/tmp/'+label.slice(2);
  require('node:fs').mkdirSync(folder,{recursive:true});
  for(const [width,height] of [[1280,800],[390,844]]){
    await page.setViewportSize({width,height});
    await page.evaluate(async()=>{await document.fonts.ready;document.activeElement?.blur();});
    assert.equal(await page.locator('input:not([type=hidden])').evaluateAll(items=>items.some(x=>x.value)),false);
    await page.screenshot({path:folder+'/'+theme+'-'+screen+'-'+width+'.png',animations:'disabled'});
    if(label==='--after'){
      assert.ok(await page.evaluate(()=>{
        const el=document.querySelector('.auth-brand,#kc-header-wrapper');
        const brand=getComputedStyle(el);
        const probe=document.createElement('span');
        probe.style.color='var(--accent)';
        el.append(probe);
        const color=getComputedStyle(probe).color;
        probe.remove();
        return brand.color===color && brand.fontWeight==='700' && document.fonts.check('700 32px Inter');
      }));
      const result=await page.evaluate(()=>{
        const brand=document.querySelector('.auth-brand,#kc-header-wrapper').getBoundingClientRect();
        const card=document.querySelector('.cf-surface,.pf-v5-c-login__main').getBoundingClientRect();
        const group=document.querySelector('.auth-screen main,.pf-v5-c-login__container').getBoundingClientRect();
          return [brand.x+brand.width/2-innerWidth/2,card.x+card.width/2-innerWidth/2,
            group.height<innerHeight-152?(group.top+group.bottom-innerHeight)/2:0];
      });
      console.log('offsets',screen,width,result);
      assert.ok(result.every(x=>Math.abs(x)<=2));
    }
  }
}
let stage='tls';
const emailTest=process.argv.includes('--expiry') || process.argv.includes('--resend');
const input=emailTest?require('node:readline').createInterface({input:process.stdin})[Symbol.asyncIterator]():null;
async function checkpoint(step){
  if(!emailTest)return;
  console.log('READY email '+step);
  assert.equal((await input.next()).value,step,'run via auth-lab/email-check.sh');
}
async function unauthenticated(context){
  assert.ok(!(await context.cookies(idp)).some(c=>c.name==='KEYCLOAK_IDENTITY'));
  assert.ok(!(await context.cookies(base)).some(c=>c.name==='__Host-clubefa'));
  const response=await context.request.get(base+'/auth/session');
  assert.equal(response.status(),200);
  assert.equal((await response.json()).authenticated,false);
}
async function run(){
  const hosts=['app.localhost','id.localhost'];

  const addr=(await dns.lookup(hosts[0])).address;
  const browser=await chromium.launch({env:{...process.env,HOME:home},args:[
    '--host-resolver-rules=MAP app.localhost '+addr+',MAP id.localhost '+addr,'--no-proxy-server']});
  try{
    const context=await browser.newContext({locale:'pt-BR',colorScheme:factor?'dark':'light',reducedMotion:factor?'reduce':'no-preference'});
    const page=await context.newPage();
    page.setDefaultTimeout(45000);
    page.on('response',r=>{const u=new URL(r.url());if(r.request().isNavigationRequest())console.log(r.status(),u.hostname,u.pathname);});
    await page.goto(base+'/entrar');
    const legal=process.argv.includes('--legal')?require('./legal-browser.cjs'):null;
    if(legal){
      stage='legal-public';
      const visitor=await browser.newContext();
      try{await legal(await visitor.newPage(),base,'visitor');}
      finally{await visitor.close();}
    }
    if(process.argv.includes('--ux')){
      stage='ux';
      await context.close();
      await require('./ux.cjs')(browser,base);
      return;
    }
    const login=page.getByRole('button',{name:'Entrar',exact:true});
    await login.waitFor();
    for(const width of [320,390,768,1440]){
      await page.setViewportSize({width,height:800});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    stage='theme-toggle';
    const toggle=page.locator('.cf-theme-toggle');
    const icon=factor?'sun':'moon';
    await toggle.locator('.lucide-'+icon).waitFor();
    assert.equal(await toggle.getAttribute('title'),factor?'Ativar tema claro':'Ativar tema escuro');
    assert.equal(await toggle.getAttribute('aria-label'),await toggle.getAttribute('title'));
    if(factor)assert.equal(await toggle.evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
    await toggle.focus();
    await page.keyboard.press('Space');
    await toggle.locator('.lucide-'+(factor?'moon':'sun')).waitFor();
    await page.reload();
    await login.waitFor();
    const theme=factor?'light':'dark';
    await page.locator('[data-theme='+theme+']').waitFor();
    await page.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished)));
    stage='app-layout';
    await visual(page,'button[type=submit]');
    await capture(page,'app',theme);
    await toggle.focus();
    await page.keyboard.press('Tab');
    assert.ok(await login.evaluate(el=>el===document.activeElement));
    stage='csrf';
    assert.equal(await page.evaluate(()=>fetch('/auth/login',{method:'POST'}).then(r=>r.status)),403);
    stage='authorize';
    await page.keyboard.press('Enter');
    await page.locator('#username').waitFor();
    stage='theme';
    assert.equal(await page.evaluate(()=>document.documentElement.dataset.theme),theme);
    console.log('Keycloak',theme,await page.locator('body').evaluate(b=>[b.className,b.firstElementChild.className,getComputedStyle(b).backgroundColor,getComputedStyle(document.querySelector('#kc-login')).backgroundColor]));
    stage='provider-layout';
    await visual(page,'#kc-login');
    await capture(page,'idp',theme);
    if(process.argv.includes('--before')||process.argv.includes('--after'))return;
    await page.locator('#username').focus();
    await page.keyboard.press('Tab');
    assert.ok(await page.locator('#password').evaluate(el=>el===document.activeElement && getComputedStyle(el).outlineStyle!=='none'));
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
    if(process.argv.includes('--neutral')||process.argv.includes('--neutral-timing')){
      stage='neutral';
      // Fixed negative fixtures only. No guesses, credential lists or caller-provided hosts.
      const failure=async name=>{
        await page.fill('#username',name);
        await page.fill('#password','x');
        const [response]=await Promise.all([
          page.waitForResponse(r=>r.request().isNavigationRequest() && r.request().method()==='POST'),
          page.click('#kc-login'),
        ]);
        await page.locator('#username').waitFor();
        const error=await page.locator('[id^=input-error],.pf-v5-c-helper-text__item-text,.pf-v5-c-alert__title,[role=alert]').first().innerText();
        assert.ok(error.trim() && !error.includes(name));
        assert.ok(!(await context.cookies(base)).some(c=>c.name==='__Host-clubefa'));
        const timing=response.request().timing();
        return {status:response.status(),error:error.trim(),elapsedMs:timing.responseEnd};
      };
      if(process.argv.includes('--neutral-timing')){
        const probe=JSON.parse(readFileSync('/tmp/bruteforce.json','utf8'));
        const warmup=await failure(probe.warmup.username);
        if(warmup.status===429)console.error('timing warmup was rate-limited');
        assert.notEqual(warmup.status,429,'timing warmup account was rate-limited');
        await failure('absent-time-warmup@example.invalid');
        const samples={existing:[],absent:[]};
        const crypto=require('node:crypto');
        const knownFirst=Array.from({length:20},(_,index)=>index<10);
        for(let index=knownFirst.length-1;index>0;index--){
          const swap=crypto.randomInt(index+1);
          [knownFirst[index],knownFirst[swap]]=[knownFirst[swap],knownFirst[index]];
        }
        for(const [index,isKnownFirst] of knownFirst.entries()){
          const known=probe.users[index].username;
          const missing='absent-time-'+(index+1)+'@example.invalid';
          const results=isKnownFirst
            ? [await failure(known),await failure(missing)]
            : [await failure(missing),await failure(known)];
          const [knownResult,missingResult]=isKnownFirst?[results[0],results[1]]:[results[1],results[0]];
          if(knownResult.status===429)console.error('timing existing account was rate-limited at pair',index+1);
          if(knownResult.status!==missingResult.status)console.error('timing response status mismatch at pair',index+1);
          if(knownResult.error!==missingResult.error)console.error('timing visible message mismatch at pair',index+1);
          if(!Number.isFinite(knownResult.elapsedMs)||!Number.isFinite(missingResult.elapsedMs))
            console.error('timing measurement missing at pair',index+1);
          assert.notEqual(knownResult.status,429,'synthetic account was rate-limited; timing sample is incomplete');
          assert.equal(knownResult.status,missingResult.status);
          assert.equal(knownResult.error,missingResult.error);
          assert.ok(Number.isFinite(knownResult.elapsedMs)&&knownResult.elapsedMs>0);
          assert.ok(Number.isFinite(missingResult.elapsedMs)&&missingResult.elapsedMs>0);
          samples.existing.push(knownResult.elapsedMs);
          samples.absent.push(missingResult.elapsedMs);
        }
        const median=values=>{
          const sorted=values.slice().sort((a,b)=>a-b);
          const middle=Math.floor(sorted.length/2);
          return sorted.length%2?sorted[middle]:(sorted[middle-1]+sorted[middle])/2;
        };
        const pairedDifferences=samples.existing.map((elapsedMs,index)=>elapsedMs-samples.absent[index]);
        console.log('OBSERVATION only; 20 paired samples, no acceptance threshold',JSON.stringify({
          existingMs:samples.existing.map(value=>Number(value.toFixed(1))),
          absentMs:samples.absent.map(value=>Number(value.toFixed(1))),
          existingMedianMs:Number(median(samples.existing).toFixed(1)),
          absentMedianMs:Number(median(samples.absent).toFixed(1)),
          pairedDifferenceMs:pairedDifferences.map(value=>Number(value.toFixed(1))),
          medianPairedDifferenceMs:Number(median(pairedDifferences).toFixed(1)),
          order:knownFirst.map(value=>value?'existing-first':'absent-first'),
        }));
        return;
      }
      const known=await failure('torcedor-lab');
      const missing=await failure('absent-lab@example.invalid');
      assert.deepEqual([known.status,known.error],[missing.status,missing.error]);
      console.log('PASS equal visible error and status for both negative fixtures');
      return;
    }
    if(process.argv.includes('--bruteforce')){
      stage='direct-idp-bruteforce';
      const probe=JSON.parse(readFileSync('/tmp/bruteforce.json','utf8'));
      let blocked=false;
      for(let attempt=0;attempt<5;attempt++){
        await page.fill('#username',probe.username);
        await page.fill('#password','synthetic-invalid-password');
        const [response]=await Promise.all([
          page.waitForResponse(r=>r.request().isNavigationRequest() && r.request().method()==='POST'),
          page.click('#kc-login'),
        ]);
        assert.ok(response.status()===200 || response.status()===429);
        if(response.status()===429){blocked=true;break;}
        await page.locator('#username').waitFor();
      }
      if(!blocked){
        await page.fill('#username',probe.username);
        await page.fill('#password',probe.password);
        const [response]=await Promise.all([
          page.waitForResponse(r=>r.request().isNavigationRequest() && r.request().method()==='POST'),
          page.click('#kc-login'),
        ]);
        blocked=response.status()===429 || (response.status()===200 && new URL(page.url()).origin===idp);
      }
      assert.ok(blocked,'direct IdP must reject correct credentials during the temporary lock');
      assert.ok(!(await context.cookies(base)).some(c=>c.name==='__Host-clubefa'));
      assert.equal((await (await context.request.get(base+'/auth/session')).json()).authenticated,false);
      await page.waitForTimeout(probe.waitSeconds*1000+1000);
      await page.fill('#username',probe.username);
      await page.fill('#password',probe.password);
      const [unlocked]=await Promise.all([
        page.waitForResponse(r=>r.request().isNavigationRequest() && r.request().method()==='POST'),
        page.click('#kc-login'),
      ]);
      assert.equal(unlocked.status(),302,'valid synthetic credentials should work after the configured lock window');
      await page.waitForTimeout(1000);
      assert.equal((await (await context.request.get(base+'/auth/session')).json()).authenticated,false);
      console.log('PASS direct IdP brute-force lock and recovery after natural window');
      return;
    }
    stage='login';
    const mail=async path=>(await fetch('http://smtp:8025/api/v1/'+path)).json();
    const inbox=async()=>(await mail('messages')).messages.filter(m=>m.To.some(t=>t.Address==='fator@example.invalid'));
    const previous=factor?(await inbox()).map(m=>m.ID):[];
    let consumed;
    if(emailTest)await unauthenticated(context);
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
        assert.equal((await context.request.get(base+'/auth/session')).status(),200);
        assert.ok(!(await context.cookies(base)).some(c=>c.name==='__Host-clubefa'));
        const fresh=async()=>(await inbox()).filter(m=>!previous.includes(m.ID));
        await page.waitForTimeout(1000);
        const arrivals=await fresh();
        assert.equal(arrivals.length,1);
        const first=arrivals[0];
        assert.ok(first);
        const readLink=async message=>{
          const body=await mail('message/'+message.ID);
          const links=body.Text.match(/https:\/\/id\.localhost:8443\/realms\/clubefa\/login-actions\/action-token[^\s]+/g);
          assert.equal(links?.length,1);
          const url=new URL(links[0]);
          assert.equal(url.origin,idp);
          assert.equal(url.pathname,'/realms/clubefa/login-actions/action-token');
          assert.equal(url.searchParams.getAll('key').length,1);
          // Untrusted metadata only for fixture selection and timing. Keycloak verifies the signature.
          const parts=url.searchParams.get('key').split('.');
          assert.equal(parts.length,3);
          const claims=JSON.parse(Buffer.from(parts[1],'base64url').toString());
          assert.equal(claims.typ,'verify-email');
          assert.equal(claims.iss,idp+'/realms/clubefa');
          assert.equal(claims.azp,'clubefa-web');
          assert.equal(claims.sub,'ba9b1da4-ff85-46e5-950e-33dca367a413');
          assert.equal(claims.eml,'fator@example.invalid');
          assert.ok(Number.isSafeInteger(claims.exp) && Number.isSafeInteger(claims.iat));
          assert.equal(claims.exp-claims.iat,900);
          return {url,exp:claims.exp};
        };
        const {url:initial,exp}=await readLink(first);
        if(process.argv.includes('--expiry')){
          stage='email-expiry';
          const expiry=exp*1000;
          assert.ok(Date.now()<expiry);
          // A relative timer can finish before the wall clock reaches exp (e.g. VM clock correction).
          // Re-read the IdP HTTP date and both browser clocks before spending this one-use link.
          const deadline=performance.now()+1000000;
          const endpoint=idp+'/realms/clubefa/.well-known/openid-configuration';
          for(;;){
            assert.ok(performance.now()<deadline,'clock did not reach token expiry');
            const probe=await context.request.get(endpoint);
            assert.equal(probe.status(),200);
            const httpTime=Date.parse(probe.headers().date);
            assert.ok(Number.isFinite(httpTime));
            const earliest=Math.min(httpTime,Date.now(),await page.evaluate(()=>Date.now()));
            const remaining=expiry+3000-earliest;
            console.log('A15 ms remaining to exp+3s',remaining);
            if(remaining<=0)break;
            await page.waitForTimeout(remaining);
          }
          await unauthenticated(context);
          await checkpoint('pending');
          assert.equal((await fresh()).length,1);
          const now=await page.evaluate(()=>Date.now());
          assert.ok(now>expiry && Date.now()>expiry);
          const response=await page.goto(initial.href);
          const serverTime=Date.parse(await response.headerValue('date'));
          console.log('A15 seconds past exp (browser, HTTP)',Math.floor((now-expiry)/1000),(serverTime-expiry)/1000);
          await checkpoint('expired');
          assert.ok(serverTime>expiry);
          assert.equal(new URL(page.url()).origin,idp);
          await unauthenticated(context);
          assert.match(await page.locator('body').innerText(),/expir|vencid/i);
          console.log('PASS expired link rejected');
          return;
        }
        await checkpoint('pending');
        if(process.argv.includes('--resend')){
          const resend=page.locator('a[href*="login-actions/required-action"]').first();
          stage='email-cooldown';
          assert.equal((await fresh()).length,1);
          await resend.click();
          await page.waitForTimeout(1500);
          assert.equal((await fresh()).length,1);
          assert.equal((await (await context.request.get(base+'/auth/session')).json()).authenticated,false);
          // Wait out the native window without modifying the clock or IdP settings.
          await page.waitForTimeout(31000);
          assert.equal((await fresh()).length,1);
          await resend.click();
          for(let i=0;i<20 && (await fresh()).length<2;i++)await page.waitForTimeout(500);
          const messages=await fresh();
          assert.equal(messages.length,2);
          const second=messages.find(m=>m.ID!==first.ID);
          assert.ok(second);
          consumed=(await readLink(second)).url;
          assert.ok(consumed.href!==initial.href);
          console.log('PASS immediate resend suppressed, new mail after 30s');
        }else consumed=initial;
        await page.goto(consumed.href);
        console.log('PASS SMTP local');
      }
      if(process.argv.includes('--expiry')||process.argv.includes('--resend'))assert.ok(consumed);
      console.log('PASS TOTP challenge');
    }
    stage='session';
    const sessionReady=async tab=>{
      await tab.getByRole('button',{name:'Sair',exact:true}).waitFor();
      const session=await tab.evaluate(()=>fetch('/auth/session').then(r=>r.json()));
      assert.equal(session.authenticated,true);
      if(new URL(tab.url()).pathname==='/legal'){
        assert.equal(new URL(tab.url()).searchParams.get('view'),'review');
        const response=await context.request.post(base+'/auth/check',{form:{csrf:session.csrf},headers:{Origin:base}});
        assert.equal(response.status(),200);
        assert.equal((await response.json()).authenticated,true);
      }else{
        await tab.getByText('Sessão ativa',{exact:true}).waitFor();
        await tab.getByRole('button',{name:'Verificar sessão'}).click();
        await tab.getByText('Sessão confirmada pelo servidor.').waitFor();
      }
    };
    await sessionReady(page);
    const cookie=(await context.cookies(base)).find(c=>c.name==='__Host-clubefa');
    assert.ok(cookie?.secure && cookie.httpOnly && cookie.sameSite==='Lax');
    assert.ok(await page.evaluate(()=>Object.keys(localStorage).every(k=>['cf-theme','cf-locale'].includes(k))));
    const other=await context.newPage();
    await other.goto(base+'/entrar');
    await sessionReady(other);
    await checkpoint('verified');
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
      await sessionReady(page);
      const result=await context.request.get(base+'/auth/session');
      assert.equal((await result.json()).authenticated,true);
      console.log('PASS after access token expiry');
    }
    if(process.argv.includes('--backchannel')){
      await page.close();await other.close();
      console.log('READY backchannel');
      const input=require('node:readline').createInterface({input:process.stdin})[Symbol.asyncIterator]();
      assert.equal((await input.next()).value,'check');
      process.stdin.destroy();
      const response=await context.request.get(base+'/auth/session',{headers:{cookie:cookie.name+'='+cookie.value}});
      assert.equal(response.status(),200);
      assert.equal((await response.json()).authenticated,false);
      console.log('PASS old cookie rejected');
      return;
    }
    if(legal){stage='legal-private';await legal(page,base,'member');}
    stage='logout';
    await page.getByRole('button',{name:'Sair'}).click();
    await page.waitForURL(base+'/signed-out');
    assert.equal(await other.evaluate(()=>fetch('/auth/session').then(r=>r.json()).then(x=>x.authenticated)),false);
    const stale=await context.request.get(base+'/auth/session',{headers:{cookie:cookie.name+'='+cookie.value}});
    assert.equal((await stale.json()).authenticated,false);
    if(legal)await legal(page,base,'logout');
    if(consumed){
      await checkpoint('logout');
      const isolated=await browser.newContext();
      try {
        const replay=await isolated.newPage();
        await replay.goto(consumed.href);
        await checkpoint('replay');
        await unauthenticated(isolated);
        console.log('PASS reused mail link did not open another session');
      }finally{await isolated.close();}
    }
    console.log('PASS TLS PKCE CSRF themes widths session logout second-tab replay');
  }finally{if(emailTest)process.stdin.destroy();await browser.close();require('node:fs').rmSync(home,{recursive:true,force:true});}
}
run().catch(e=>{console.error('failed',stage,e.name,e.code??'');process.exitCode=1;});
