// Only the temporary job shares Keycloak's loopback. No published admin port.
const assert=require('node:assert/strict');
const origin='http://127.0.0.1:8080';
const client='cf-local-maintenance';
const secret=require('node:fs').readFileSync(0,'utf8').trim();
const realm='/admin/realms/clubefa';
let stage='bootstrap';
async function token(){
  return fetch(origin+'/realms/master/protocol/openid-connect/token',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(8000),
    body:new URLSearchParams({client_id:client,client_secret:secret,grant_type:'client_credentials'})
  });
}
async function run(){
  const result=await token();
  if(!result.ok)throw Error('bootstrap '+result.status);
  const {access_token}=await result.json();
  async function request(path,method='GET',payload,expected){
    const res=await fetch(origin+path,{method,redirect:'error',signal:AbortSignal.timeout(8000),
      headers:{Authorization:'Bearer '+access_token,'Content-Type':'application/json'},
      body:payload?JSON.stringify(payload):undefined});
    if(expected){assert.equal(res.status,expected);return res;}
    if(!res.ok)throw Error('admin '+res.status+' '+method+' '+path.split('/')[4]);
    if(method==='GET')return res.json();
  }
  async function createFixture(data){
    const response=await request(realm+'/users','POST',data,201);
    const id=response.headers.get('location')?.split('/').pop();
    assert.match(id,/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i);
    return id;
  }
  async function ownedFixture(probe,kind){
    const patterns={brute:/^brute-[a-f0-9]{24}$/,timing:/^timing-[a-f0-9]{24}$/,policy:/^policy-[a-f0-9]{20}$/};
    assert.match(probe.username,patterns[kind]);
    const users=await request(realm+'/users?exact=true&username='+encodeURIComponent(probe.username));
    if(users.length===0)return;
    assert.equal(users.length,1);
    const user=users[0];
    assert.match(probe.id,/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i);
    assert.equal(user.id,probe.id);
    assert.equal(user.username,probe.username);
    assert.equal(user.email,probe.username+'@example.invalid');
    assert.equal(user.enabled,kind!=='policy');
    assert.equal(user.firstName,kind==='policy'?'Nome sintético longo':'Synthetic');
    assert.equal(user.lastName,{brute:'Probe',timing:'Timing',policy:'Teste'}[kind]);
    assert.ok(!user.serviceAccountClientId);
    return realm+'/users/'+user.id;
  }
  const clients=await request('/admin/realms/master/clients?clientId='+client);
  assert.equal(clients.length,1);
  assert.equal(clients[0].clientId,client);
  try {
    if(process.argv.includes('--repair-otp')){
      stage='realm';
      await request(realm,'PUT',{otpPolicyType:'totp',otpPolicyAlgorithm:'HmacSHA1',otpPolicyDigits:6,otpPolicyPeriod:30,otpPolicyLookAheadWindow:1,otpPolicyInitialCounter:0});
    }
    const policy=require('./policy.cjs');
    if(process.argv.includes('--policy')){
      stage='policy';
      const prior=await request(realm);
      if(prior.passwordPolicy && prior.passwordPolicy!==policy.passwordPolicy)throw Error('policy drift');
      await request(realm,'PUT',policy);
    }
    stage='realm';
    const settings=await request(realm);
    assert.ok(settings.bruteForceProtected && settings.failureFactor===5 && settings.waitIncrementSeconds>=60);
    assert.ok(!settings.registrationAllowed && !settings.resetPasswordAllowed);
    console.log('PASS brute-force policy, reset and signup disabled');
    if(process.argv.includes('--policy')){
      assert.ok(settings.verifyEmail && settings.actionTokenGeneratedByUserLifespan===900);
      for(const rule of policy.passwordPolicy.split(' and '))assert.ok(settings.passwordPolicy.includes(rule.split('(')[0]));
      const username='policy-'+require('node:crypto').randomBytes(10).toString('hex');
      const email=username+'@example.invalid';
      const firstName='Nome sintético longo';
      const id=await createFixture({username,email,firstName,lastName:'Teste',enabled:false});
      const item=await ownedFixture({id,username},'policy');
      assert.ok(item);
      try {
        const phrase=n=>require('node:crypto').randomBytes(n).toString('hex').slice(0,n);
        for(const [label,value,expected] of [
          ['14',phrase(14),400],['15',phrase(15),204],['128',phrase(128),204],['129',phrase(129),400],
          ['unicode','á ç '+phrase(18),204],['blocklist','Exemplo bloqueado fictício',400],
          ['username',username,400],['email',email,400],['firstName',firstName,400]
        ]){
          try {
            await request(item+'/reset-password','PUT',{type:'password',value,temporary:false},expected);
            console.log('PASS policy '+label);
          }catch(error){
            console.log('FAIL policy '+label);
            throw error;
          }
        }
      } finally {
        assert.equal(await ownedFixture({id,username},'policy'),item);
        await request(item,'DELETE');
      }
    }
    if(process.argv.includes('--inspect-admin')){
      stage='admin';
      const admins=await request('/admin/realms/master/roles/admin/users');
      const humans=admins.filter(u=>u.enabled && !u.serviceAccountClientId && !u.username.startsWith('service-account-'));
      let enrolled=0;
      for(const u of humans){
        const factors=await request('/admin/realms/master/users/'+u.id+'/credentials');
        if(factors.some(c=>c.type==='otp'))enrolled++;
      }
      console.log('master direct nominal admins / OTP enrolled',humans.length,enrolled);
    }
    if(process.argv.includes('--verify-lab')){
      stage='verification';
      const path=realm+'/users/ba9b1da4-ff85-46e5-950e-33dca367a413';
      const fixture=await request(path);
      assert.equal(fixture.username,'fator-lab');
      assert.equal(fixture.email,'fator@example.invalid');
      assert.equal((await request(path+'/sessions')).length,0);
      await request(path,'PUT',{emailVerified:false});
      assert.equal((await request(path)).emailVerified,false);
      console.log('PASS verification pending for synthetic account');
    }
    const bruteFile='/tmp/bruteforce.json';
    if(process.argv.includes('--create-bruteforce')){
      stage='fixture';
      assert.equal(require('node:fs').readFileSync(bruteFile,'utf8'),'');
      const probe={username:'brute-'+require('node:crypto').randomBytes(12).toString('hex'),
        password:require('node:crypto').randomBytes(24).toString('base64url'),
        waitSeconds:settings.waitIncrementSeconds};
      assert.ok(probe.waitSeconds>=60 && probe.waitSeconds<=900);
      require('node:fs').writeFileSync(bruteFile,JSON.stringify(probe),{mode:0o600});
      probe.id=await createFixture({username:probe.username,email:probe.username+'@example.invalid',
        emailVerified:true,enabled:true,firstName:'Synthetic',lastName:'Probe'});
      require('node:fs').writeFileSync(bruteFile,JSON.stringify(probe));
      const item=await ownedFixture(probe,'brute');
      assert.ok(item);
      await request(item+'/reset-password','PUT',
        {type:'password',value:probe.password,temporary:false},204);
      console.log('PASS disposable brute-force fixture created');
    }
    if(process.argv.includes('--create-timing')){
      stage='fixture';
      const fs=require('node:fs');
      const crypto=require('node:crypto');
      assert.equal(fs.readFileSync(bruteFile,'utf8'),'');
      const probes=Array.from({length:21},()=>({
        username:'timing-'+crypto.randomBytes(12).toString('hex'),
        password:crypto.randomBytes(24).toString('base64url'),
      }));
      fs.writeFileSync(bruteFile,JSON.stringify({warmup:probes[0],users:probes.slice(1)}),{mode:0o600});
      for(const probe of probes){
        probe.id=await createFixture({username:probe.username,email:probe.username+'@example.invalid',
          emailVerified:true,enabled:true,firstName:'Synthetic',lastName:'Timing'});
        fs.writeFileSync(bruteFile,JSON.stringify({warmup:probes[0],users:probes.slice(1)}));
        const item=await ownedFixture(probe,'timing');
        assert.ok(item);
        await request(item+'/reset-password','PUT',
          {type:'password',value:probe.password,temporary:false},204);
      }
      console.log('PASS disposable timing fixtures created');
    }
    const timing=process.argv.includes('--delete-timing');
    if(timing || process.argv.includes('--delete-bruteforce')){
      stage='fixture';
      const fs=require('node:fs');
      const contents=fs.readFileSync(bruteFile,'utf8');
      if(contents){
        const fixture=JSON.parse(contents);
        const probes=timing?[fixture.warmup,...fixture.users]:[fixture];
        const kind=timing?'timing':'brute';
        assert.equal(probes.length,timing?21:1);
        assert.equal(new Set(probes.map(p=>p.username)).size,probes.length);
        // Reject a mismatched batch before the first logout or deletion.
        for(const probe of probes)await ownedFixture(probe,kind);
        for(const probe of probes){
          const item=await ownedFixture(probe,kind);
          if(!item)continue;
          if((await request(item+'/sessions')).length)await request(item+'/logout','POST');
          assert.equal((await request(item+'/sessions')).length,0);
          assert.equal(await ownedFixture(probe,kind),item);
          await request(item,'DELETE',undefined,204);
          assert.equal(await ownedFixture(probe,kind),undefined);
        }
      }
      fs.writeFileSync(bruteFile,'');
      console.log('PASS disposable fixtures removed');
    }
    const drill=process.argv.includes('--rotation-drill');
    if(drill){
      stage='rotation';
      async function requireIdleRealm(){
        const users=await request(realm+'/users');
        assert.deepEqual(users.map(u=>u.username).sort(),['fator-lab','torcedor-lab']);
        for(const user of users)assert.equal((await request(realm+'/users/'+user.id+'/sessions')).length,0);
      }
      await requireIdleRealm();
      const endpoint=realm+'/components';
      const keys=()=>request(realm+'/keys');
      const published=async kid=>(await request('/realms/clubefa/protocol/openid-connect/certs')).keys.some(k=>k.kid===kid);
      const providers=await request(endpoint+'?type=org.keycloak.keys.KeyProvider');
      const priority=Math.max(...providers.map(p=>Number(p.config.priority?.[0]||0)))+1;
      const label='rotation-test-'+require('node:crypto').randomUUID();
      async function activate(rank){
        await requireIdleRealm();
        await request(endpoint,'POST',{name:label+'-'+rank,parentId:settings.id,
          providerId:'rsa-generated',providerType:'org.keycloak.keys.KeyProvider',
          config:{priority:[String(rank)],enabled:['true'],active:['true'],algorithm:['RS256'],keySize:['3072']}});
        const state=await keys();
        const kid=state.active.RS256;
        const key=state.keys.find(k=>k.kid===kid);
        const component=await request(endpoint+'/'+key.providerId);
        assert.equal(component.name,label+'-'+rank);
        assert.ok(await published(kid));
        return {kid,component};
      }
      const first=await activate(priority);
      const next=await activate(priority+1);
      assert.notEqual(first.kid,next.kid);
      assert.ok(await published(first.kid));
      assert.equal((await keys()).active.RS256,next.kid);
      await requireIdleRealm();
      await request(endpoint+'/'+first.component.id,'PUT',{...first.component,
        config:{...first.component.config,active:['false'],enabled:['false']}});
      assert.equal(await published(first.kid),false);
      assert.ok(await published(next.kid));
      assert.equal((await keys()).active.RS256,next.kid);
      console.log('PASS RS256 active, overlap, former active absent from JWKS, successor active');
    }
    if(process.argv.includes('--rotate')){
      stage='rotation';
      const before=await request(realm+'/keys');
      const providers=await request(realm+'/components?type=org.keycloak.keys.KeyProvider');
      const priority=Math.max(...providers.map(p=>Number(p.config.priority?.[0]||0)))+1;
      await request(realm+'/components','POST',{
        name:'lab-rsa-'+priority,parentId:settings.id,providerId:'rsa-generated',providerType:'org.keycloak.keys.KeyProvider',
        config:{priority:[String(priority)],enabled:['true'],active:['true'],algorithm:['RS256'],keySize:['3072']}
      });
      const after=await request(realm+'/keys');
      assert.ok(before.active.RS256 && after.active.RS256 && before.active.RS256!==after.active.RS256);
      assert.ok(after.keys.some(k=>k.kid===before.active.RS256));
      console.log('PASS RS256 rotated with overlap');
    }
    if(process.argv.includes('--retire-probe')){
      stage='rotation';
      // Publish a passive test key. No active key or outstanding token is retired.
      const name='lab-passive-'+require('node:crypto').randomUUID();
      const endpoint=realm+'/components';
      const current=(await request(realm+'/keys')).active.RS256;
      const jwks=()=>request('/realms/clubefa/protocol/openid-connect/certs');
      await request(endpoint,'POST',{name,parentId:settings.id,providerId:'rsa-generated',
        providerType:'org.keycloak.keys.KeyProvider',config:{priority:['0'],enabled:['true'],
          active:['false'],algorithm:['RS256'],keySize:['3072']}});
      const list=await request(endpoint+'?type=org.keycloak.keys.KeyProvider');
      const probe=list.find(p=>p.name===name);
      assert.ok(probe && probe.config.active[0]==='false');
      const entry=endpoint+'/'+probe.id;
      const state=await request(realm+'/keys');
      const key=state.keys.find(k=>k.providerId===probe.id);
      try {
        assert.ok(key && key.kid!==current && (await jwks()).keys.some(k=>k.kid===key.kid));
      } finally {
        await request(entry,'PUT',{...probe,config:{...probe.config,enabled:['false']}});
      }
      assert.ok(!(await jwks()).keys.some(k=>k.kid===key.kid));
      assert.equal((await request(realm+'/keys')).active.RS256,current);
      console.log('PASS passive RSA probe retired from real JWKS');
    }
    if(process.argv.includes('--logout')){
      stage='session';
      const user='ba9b1da4-ff85-46e5-950e-33dca367a411';
      const path=realm+'/users/'+user;
      assert.equal((await request(path)).username,'torcedor-lab');
      assert.ok((await request(path+'/sessions')).length);
      await request(path+'/logout','POST');
      assert.equal((await request(path+'/sessions')).length,0);
      console.log('PASS IdP revoked synthetic sessions');
    }
  } finally {
    try {
      await request('/admin/realms/master/clients/'+clients[0].id,'DELETE');
      assert.equal((await token()).status,401);
      console.log('PASS temporary client removed');
    }catch(error){
      stage='cleanup';
      throw error;
    }
  }
}
run().catch(error=>{
  const type=error instanceof assert.AssertionError?'AssertionError':error instanceof Error?'Error':'UnknownError';
  console.error(`FAIL ${stage} ${type}`);
  process.exitCode=1;
});
