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
  async function request(path,method='GET',payload){
    const res=await fetch(origin+path,{method,redirect:'error',signal:AbortSignal.timeout(8000),
      headers:{Authorization:'Bearer '+access_token,'Content-Type':'application/json'},
      body:payload?JSON.stringify(payload):undefined});
    if(!res.ok)throw Error('admin '+res.status+' '+method+' '+path.split('/')[4]);
    if(method==='GET')return res.json();
  }
  const clients=await request('/admin/realms/master/clients?clientId='+client);
  assert.equal(clients.length,1);
  assert.equal(clients[0].clientId,client);
  try {
    if(process.argv.includes('--repair-otp'))await request(realm,'PUT',{otpPolicyType:'totp',otpPolicyAlgorithm:'HmacSHA1',otpPolicyDigits:6,otpPolicyPeriod:30,otpPolicyLookAheadWindow:1,otpPolicyInitialCounter:0});
    const settings=await request(realm);
    assert.ok(settings.bruteForceProtected && settings.failureFactor===5 && settings.waitIncrementSeconds>=60);
    assert.ok(!settings.registrationAllowed && !settings.resetPasswordAllowed);
    console.log('PASS brute-force policy, reset and signup disabled');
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
