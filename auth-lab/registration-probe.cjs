// Run only on the portless disposable IdP, with generated fictitious identities.
const assert=require('node:assert/strict');
const {randomBytes}=require('node:crypto');
const oidc=require('openid-client');

module.exports=async function registration(request,browser,config){
  assert.equal(process.env.CF_D01_DISPOSABLE,'1');
  const profile=await request('/users/profile');
  const field=name=>profile.attributes.find(a=>a.name===name);
  delete field('lastName').required;
  field('email').validations.pattern={pattern:'^[a-z0-9_]+@example[.]invalid$'};
  field('username').validations.pattern={pattern:'^[A-Za-z0-9_]{3,24}$'};
  console.log("Checking isolated user profile");
  await request('/users/profile','PUT',profile,200);
  const flow='cf-email-first';
  if(!(await request('/authentication/flows')).some(item=>item.alias===flow)){
    await request('/authentication/flows','POST',{alias:flow,providerId:'basic-flow',topLevel:true,builtIn:false},201);
    await request('/authentication/flows/'+flow+'/executions/execution','POST',{provider:'clubefa-registration'},201);
    const [step]=await request('/authentication/flows/'+flow+'/executions');
    assert.equal(step.providerId,'clubefa-registration');
    await request('/authentication/flows/'+flow+'/executions','PUT',{...step,requirement:'REQUIRED'},204);
  }
  await request('','PUT',{registrationFlow:flow,registrationAllowed:true,verifyEmail:true,resetPasswordAllowed:false},204);
  const identifier=()=> 'fan'+randomBytes(8).toString('hex');
  const email=identifier()+'@example.invalid';
  const firstName='Torcedor sintético';
  async function submit(username,address,create=false,samples){
    const page=await browser.newPage({locale:'en-US'});
    try{
      page.setDefaultTimeout(15000);
      const verifier=oidc.randomPKCECodeVerifier(),state=oidc.randomState(),nonce=oidc.randomNonce();
      const target=oidc.buildAuthorizationUrl(config,{redirect_uri:'https://app.localhost:8443/auth/callback',
        scope:'openid profile email',response_type:'code',state,nonce,
        code_challenge_method:'S256',code_challenge:await oidc.calculatePKCECodeChallenge(verifier),
        prompt:'create',ui_locales:'en-US'});
      if(typeof create==='string'){
        const base='https://app.localhost:8443';
        const {csrf}=await (await page.request.get(base+'/auth/session')).json();
        const start=await page.request.post(base+'/auth/register',{form:{csrf,locale:'en-US'},headers:{Origin:base},maxRedirects:0});
        assert.equal(start.status(),303);
        await page.goto(start.headers().location);
      }else await page.goto(target.href);
      await page.fill('#email',address);
      assert.equal(await page.locator('input[name=username]').count(),0);
      const start=performance.now();
      const [response]=await Promise.all([
        page.waitForResponse(r=>r.request().isNavigationRequest()&&r.request().method()==='POST'),
        page.click('#kc-login')
      ]);
      if(samples)samples.push(Math.round(performance.now()-start));
      assert.equal(response.status(),200);
      assert.equal(new URL(page.url()).pathname,'/realms/clubefa/login-actions/registration');
      const text=await page.locator('body').innerText();
      console.log('form outcome',new URL(page.url()).pathname,await page.locator('input[aria-invalid=true]').evaluateAll(items=>items.map(e=>e.name)));
      const outcome=/already (exists|in use|registered)|email.*already/i.test(text)?'duplicate':
        /verify your email|email verification|verification link/i.test(text)?'verification':'unknown';
      console.log('registration response',outcome);
      if(create){
        assert.equal(outcome,'verification');
        assert.equal((await request('/users?exact=true&username='+username)).length,0);
        const mail=async path=>(await fetch('http://smtp:8025/api/v1/'+path)).json();
        const messages=(await mail('messages')).messages.filter(m=>m.To.some(t=>t.Address===address));
        assert.equal(messages.length,1);
        const body=await mail('message/'+messages[0].ID);
        const code=body.Text.match(/\b[a-f0-9]{32}\b/)?.[0];
        assert.ok(code);
        await page.click('[name=operation]');
        assert.equal((await mail('messages')).messages.filter(m=>m.To.some(t=>t.Address===address)).length,1);
        if(create===true){
          const other=await browser.newPage({locale:'en-US'});
          try{
            target.searchParams.set('state',oidc.randomState());
            target.searchParams.set('nonce',oidc.randomNonce());
            await other.goto(target.href);
            await other.fill('#email',address);
            await other.click('#kc-login');
            await other.fill('#code',code);
            await other.click('#kc-login');
            assert.match(await other.locator('body').innerText(),/Invalid or expired code/);
            assert.equal(await other.locator('#username').count(),0);
            console.log('PASS proof rejected in unrelated transaction');
          }finally{await other.close();}
        }
        await page.fill('#code',code);
        await page.click('#kc-login');
        await page.fill('#firstName',firstName);
        await page.fill('#username',username);
        await page.click('#kc-login');
        const subjects=await request('/users?exact=true&username='+username);
        assert.equal(subjects.length,1);
        assert.equal(subjects[0].emailVerified,true);
        for(const [label,value] of [['identity',firstName.normalize('NFD')],['short','😀'.repeat(14)],['valid','😀'+randomBytes(64).toString('hex').slice(0,127)]]){
          await page.fill('#password-new',value);
          await page.fill('#password-confirm',value);
          await page.locator('button[type=submit],input[type=submit]').first().click();
          const screen=await page.locator('body').innerText();
          if(label==='identity')assert.ok(/different from your name/i.test(screen));
          if(label==='short')assert.ok(/15 to 128/.test(screen));
          if(label==='valid'){
            if(typeof create==='string'){
              await page.waitForURL('https://app.localhost:8443/entrar**');
              await require('./onboarding-probe.cjs')(page,create==='skip');
              return outcome;
            }
            const callback=new URL(page.url());
            assert.ok(callback.pathname==='/auth/callback'&&callback.searchParams.has('code'));
            const receipt=await oidc.authorizationCodeGrant(config,callback,{pkceCodeVerifier:verifier,expectedState:state,expectedNonce:nonce,idTokenExpected:true});
            assert.equal(receipt.claims().cf_enrollment,true);
            assert.equal(receipt.claims().cf_handle,username);
            assert.equal(receipt.claims().cf_display,firstName);
            assert.equal((await request('/users/'+subjects[0].id)).emailVerified,true);
            const fresh=await browser.newPage({locale:'en-US'});
            try{
              const verifier=oidc.randomPKCECodeVerifier(),state=oidc.randomState(),nonce=oidc.randomNonce();
              const url=oidc.buildAuthorizationUrl(config,{redirect_uri:'https://app.localhost:8443/auth/callback',
                scope:'openid profile email',response_type:'code',state,nonce,code_challenge_method:'S256',
                code_challenge:await oidc.calculatePKCECodeChallenge(verifier),prompt:'login'});
              await fresh.goto(url.href);
              await fresh.fill('#username',username);
              await fresh.fill('#password',value);
              await fresh.click('#kc-login');
              await fresh.waitForURL('https://app.localhost:8443/auth/callback**');
              const token=await oidc.authorizationCodeGrant(config,new URL(fresh.url()),{
                pkceCodeVerifier:verifier,expectedState:state,expectedNonce:nonce,idTokenExpected:true});
              assert.equal(token.claims().cf_enrollment,undefined);
              assert.equal(token.claims().sub,subjects[0].id);
              assert.equal(token.claims().email_verified,true);
              url.searchParams.set('kc_action','CONFIGURE_TOTP');
              url.searchParams.set('state',oidc.randomState());
              await fresh.context().clearCookies();
              url.searchParams.set("nonce",oidc.randomNonce());
              assert.equal((await oidc.tokenIntrospection(config,receipt.access_token)).active,true);
              await fresh.goto(url.href);
              if(await fresh.locator("#username").count())await fresh.fill("#username",username);
              await fresh.fill('#password',value);
              await fresh.click('#kc-login');
              const secret=await fresh.locator('input[name=totpSecret]').inputValue();
              const counter=Buffer.alloc(8);
              counter.writeBigUInt64BE(BigInt(Math.floor(Date.now()/30000)));
              const mac=require('node:crypto').createHmac('sha1',secret).update(counter).digest();
              const otp=(mac.readUInt32BE(mac[19]&15)&0x7fffffff)%1000000;
              await fresh.fill('#totp',String(otp).padStart(6,'0'));
              await fresh.fill('#userLabel','Synthetic');
              await fresh.locator('#totp').press('Enter');
              await fresh.waitForURL('https://app.localhost:8443/auth/callback**');
              assert.equal(new URL(fresh.url()).searchParams.get('kc_action_status'),'success');
              assert.equal((await oidc.tokenIntrospection(config,receipt.access_token)).active,false);
              console.log('PASS holder adds TOTP and revokes prior session');
              console.log('PASS verified registration, identity, Unicode boundaries and fresh OIDC login');
            }finally{await fresh.close();}
          }
        }
      }
      return outcome;
    }finally{await page.close();}
  }
  try{
    const name=identifier();
    const result=await submit(name,email,true);
    const duplicate=await submit(identifier(),email);
    assert.equal(result,'verification');
    if(duplicate!==result)console.error('FAIL non-enumeration: different registration outcomes');
    assert.equal(duplicate,result,'email enumeration');
    for(const mode of ['skip','choose'])await submit(identifier(),identifier()+'@example.invalid',mode);
    const modes=['new','pending','verified','disabled'];
    const samples=modes.map(()=>[]);
    for(let i=0;i<6;i++){
      for(let j=0;j<modes.length;j++){
        const index=(i+j)%modes.length;
        const kind=modes[index],username=identifier(),address=username+'@example.invalid';
        if(index!==0)await request('/users','POST',{username,email:address,firstName,enabled:kind!=='disabled',emailVerified:kind!=='pending'},201);
        const found=await submit(identifier(),address,false,samples[index]);
        assert.equal(found,result);
      }
    }
    const medians=samples.map((values,i)=>{
      values.sort((a,b)=>a-b);
      const median=(values[2]+values[3])/2;
      console.log('D09 ms',modes[i],{values,median});
      return median;
    });
    // One shared, resource-limited Docker host. Bound gross systematic differences.
    assert.ok(Math.max(...medians)-Math.min(...medians)<=Math.max(150,Math.min(...medians)*0.5));
    const target=identifier()+'@example.invalid';
    const concurrent=await Promise.all([submit(identifier(),target),submit(identifier(),target)]);
    assert.deepEqual(concurrent,[result,result]);
    const inbox=await (await fetch('http://smtp:8025/api/v1/messages?limit=100')).json();
    assert.equal(inbox.messages.filter(m=>m.To.some(t=>t.Address===target)).length,1);
    console.log('PASS D09 states, timing and concurrent cooldown');

  }finally{
    await request('','PUT',{registrationAllowed:false},204);
  }
};
