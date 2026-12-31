// Isolated test runner in the disposable IdP's network namespace, never a web route.
const assert=require('node:assert/strict');
const {randomBytes}=require('node:crypto');
const admin='http://127.0.0.1:8080';
const realm='/admin/realms/clubefa';
module.exports=async function verify(secret,bff,authenticated,browser,config){
  assert.equal(process.env.CF_D01_DISPOSABLE,'1');
  async function authorize(){
  const response=await fetch(admin+'/realms/master/protocol/openid-connect/token',{
    method:'POST',redirect:'error',body:new URLSearchParams({client_id:'cf-d08-temp',client_secret:secret,grant_type:'client_credentials'})
  });
  assert.equal(response.status,200);
  return (await response.json()).access_token;
  }
  let access_token=await authorize(),expires=Date.now()+40000;
  async function request(path,method='GET',body,expected=200){
    if(Date.now()>expires){access_token=await authorize();expires=Date.now()+40000;}
    const result=await fetch(admin+realm+path,{method,redirect:'error',signal:AbortSignal.timeout(10000),
      headers:{Authorization:'Bearer '+access_token,'Content-Type':'application/json'},body:JSON.stringify(body)});
    if(result.status!==expected){console.log('unexpected HTTP status',result.status,expected);throw Error('Unexpected administrative response');}
    if(method==='GET')return result.json();
  }
  const fixture='/users/ba9b1da4-ff85-46e5-950e-33dca367a411';
  const account=await request(fixture);
  assert.equal(account.username,'torcedor-lab');
  assert.equal(account.email,'torcedor@example.invalid');
  const reset=(value,status)=>request(fixture+'/reset-password','PUT',{type:'password',temporary:false,value},status);
  const prior=await bff(true);
  await request(fixture,"PUT",{firstName:"Rollback Test"},400);
  assert.equal((await request(fixture)).firstName,account.firstName);
  assert.equal(await authenticated(prior),true);
  console.log("PASS IdP rollback preserves previous session");
  const random=()=>randomBytes(24).toString('hex');
  await reset(random(),204);
  assert.equal(await authenticated(prior),false);
  await prior.close();
  console.log('PASS administrative password change revokes BFF session');
  const factor=JSON.parse(require('node:fs').readFileSync('/run/fator.json','utf8'));
  const other='/users/ba9b1da4-ff85-46e5-950e-33dca367a413';
  const owner=await request(other);
  assert.equal(owner.username,'fator-lab');
  assert.equal(owner.email,'fator@example.invalid');
  assert.equal(factor.user,owner.username);
  const second=await bff(true,factor);
  const credentials=(await request(other+'/credentials')).filter(item=>item.type==='otp');
  assert.equal(credentials.length,1);
  const otp=credentials[0];
  assert.equal(otp.userLabel,'Teste');
  assert.match(otp.id,/^[0-9a-f-]{36}$/);
  await request(other+'/credentials/'+otp.id,'DELETE',undefined,204);
  assert.equal(await authenticated(second),false);
  await second.close();
  console.log('PASS administrative factor removal revokes BFF session');
  const name='Nome sintético longo';
  await request(fixture,'PUT',{firstName:name},204);
  const phrase=n=>randomBytes(n).toString('hex').slice(0,n);
  for(const [label,value,status] of [
    ['14',phrase(14),400],['15',phrase(15),204],['128',phrase(128),204],['129',phrase(129),400],
    ['supplementary 14','😀'+phrase(13),400],['supplementary 128','😀'+phrase(127),204],
    ['accent and spaces',' á ç '+phrase(16),204],['denylist','Exemplo bloqueado fictício',400],
    ['email',account.email,400],['name',name,400],['NFD',name.normalize('NFD'),400]
  ]){
    try{await reset(value,status);}
    catch{console.log('FAIL A14',label);throw Error('policy');}
    console.log('PASS A14',label);
  }
  await require('./registration-probe.cjs')(request,browser,config);
};
