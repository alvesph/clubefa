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
  await request('','PUT',{registrationAllowed:true,verifyEmail:true,resetPasswordAllowed:false},204);
  const identifier=()=> 'fan'+randomBytes(8).toString('hex');
  const email=identifier()+'@example.invalid';
  const firstName='Torcedor sintético';
  async function submit(username,address,create=false){
    const page=await browser.newPage({locale:'en-US'});
    try{
      page.setDefaultTimeout(15000);
      const target=oidc.buildAuthorizationUrl(config,{redirect_uri:'https://app.localhost:8443/auth/callback',
        scope:'openid profile email',response_type:'code',state:oidc.randomState(),nonce:oidc.randomNonce(),
        code_challenge_method:'S256',code_challenge:await oidc.calculatePKCECodeChallenge(oidc.randomPKCECodeVerifier()),
        prompt:'create',ui_locales:'en-US'});
      await page.goto(target.href);
      for(const [name,value] of Object.entries({username,email:address,firstName})){
        await page.locator('input[name="'+name+'"]').fill(value);
      }
      await page.locator('form button[type=submit],form input[type=submit]').first().click();
      const text=await page.locator('body').innerText();
      console.log('form outcome',new URL(page.url()).pathname,await page.locator('input[aria-invalid=true]').evaluateAll(items=>items.map(e=>e.name)));
      const outcome=/already (exists|in use|registered)|email.*already/i.test(text)?'duplicate':
        /verify your email|email verification|verification link/i.test(text)?'verification':'unknown';
      console.log('registration response',outcome);
      if(create){
        assert.equal(outcome,'verification');
        const subjects=await request('/users?exact=true&username='+username);
        assert.equal(subjects.length,1);
        assert.equal(subjects[0].emailVerified,false);
        const mail=async path=>(await fetch('http://smtp:8025/api/v1/'+path)).json();
        const messages=(await mail('messages')).messages.filter(m=>m.To.some(t=>t.Address===address));
        assert.equal(messages.length,1);
        const body=await mail('message/'+messages[0].ID);
        const links=body.Text.match(/https:\/\/id\.localhost:8443\/realms\/clubefa\/login-actions\/action-token[^\s]+/g);
        assert.equal(links?.length,1);
        await page.goto(links[0]);
        for(const [label,value] of [['identity',firstName.normalize('NFD')],['short','😀'.repeat(14)],['valid','😀'+randomBytes(64).toString('hex').slice(0,127)]]){
          await page.fill('#password-new',value);
          await page.fill('#password-confirm',value);
          await page.locator('button[type=submit],input[type=submit]').first().click();
          const screen=await page.locator('body').innerText();
          if(label==='identity')assert.ok(/different from your name/i.test(screen));
          if(label==='short')assert.ok(/15 to 128/.test(screen));
          if(label==='valid'){
            const callback=new URL(page.url());
            assert.ok(callback.pathname==='/auth/callback'&&callback.searchParams.has('code'));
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
              assert.equal(token.claims().sub,subjects[0].id);
              assert.equal(token.claims().email_verified,true);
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
  }finally{
    await request('','PUT',{registrationAllowed:false},204);
  }
};
