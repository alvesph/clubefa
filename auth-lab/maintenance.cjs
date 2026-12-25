// Only the temporary job shares Keycloak's loopback. No published admin port.
const assert=require('node:assert/strict');
const origin='http://127.0.0.1:8080';
const client='cf-local-maintenance';
const secret=require('node:fs').readFileSync(0,'utf8').trim();
const realm='/admin/realms/clubefa';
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
    if(expected){assert.equal(res.status,expected);return;}
    if(!res.ok)throw Error('admin '+res.status+' '+method+' '+path.split('/')[4]);
    if(method==='GET')return res.json();
  }
  const clients=await request('/admin/realms/master/clients?clientId='+client);
  assert.equal(clients.length,1);
  assert.equal(clients[0].clientId,client);
  try {
    if(process.argv.includes('--repair-otp'))await request(realm,'PUT',{otpPolicyType:'totp',otpPolicyAlgorithm:'HmacSHA1',otpPolicyDigits:6,otpPolicyPeriod:30,otpPolicyLookAheadWindow:1,otpPolicyInitialCounter:0});
    const policy=require('./policy.cjs');
    if(process.argv.includes('--policy')){
      const prior=await request(realm);
      if(prior.passwordPolicy && prior.passwordPolicy!==policy.passwordPolicy)throw Error('policy drift');
      await request(realm,'PUT',policy);
    }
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
      const path=realm+'/users';
      await request(path,'POST',{username,email,firstName,lastName:'Teste',enabled:false});
      const [fixture]=await request(path+'?exact=true&username='+username);
      assert.ok(fixture && !fixture.enabled && fixture.username===username);
      const item=path+'/'+fixture.id;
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
      } finally {await request(item,'DELETE');}
    }
    if(process.argv.includes('--inspect-admin')){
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
      const path=realm+'/users/ba9b1da4-ff85-46e5-950e-33dca367a413';
      const fixture=await request(path);
      assert.equal(fixture.username,'fator-lab');
      assert.equal(fixture.email,'fator@example.invalid');
      assert.equal((await request(path+'/sessions')).length,0);
      await request(path,'PUT',{emailVerified:false});
      assert.equal((await request(path)).emailVerified,false);
      console.log('PASS verification pending for synthetic account');
    }
    if(process.argv.includes('--rotate')){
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
      const user='ba9b1da4-ff85-46e5-950e-33dca367a411';
      const path=realm+'/users/'+user;
      assert.equal((await request(path)).username,'torcedor-lab');
      assert.ok((await request(path+'/sessions')).length);
      await request(path+'/logout','POST');
      assert.equal((await request(path+'/sessions')).length,0);
      console.log('PASS IdP revoked synthetic sessions');
    }
  } finally {
    await request('/admin/realms/master/clients/'+clients[0].id,'DELETE');
    assert.equal((await token()).status,401);
    console.log('PASS temporary client removed');
  }
}
run().catch(e=>{console.error(e.name==='AssertionError'?'policy check failed':e.message.slice(0,40));process.exitCode=1;});
