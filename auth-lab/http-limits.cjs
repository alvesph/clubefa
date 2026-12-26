const assert=require('node:assert/strict');
const {createHash,createHmac}=require('node:crypto');
const {networkInterfaces}=require('node:os');
const {Client}=require('pg');

const base='https://app.localhost:8443';
const db=new Client({connectionString:process.env.SESSION_DATABASE_URL});
const flows=[];
const digest=value=>createHash('sha256').update(value).digest('hex');
const clientIp=Object.values(networkInterfaces()).flat().find(address=>address.family==='IPv4'&&!address.internal)?.address;
assert.ok(clientIp);
const vaultKey=Buffer.from(process.env.VAULT_KEY??'','hex');
assert.equal(vaultKey.length,32);
const limiterHash=route=>createHmac('sha256',vaultKey).update('csrf:limit:'+route+':'+clientIp).digest('base64url');
const buckets=[limiterHash('login'),limiterHash('callback')];
function cookie(response,name){
  const item=response.headers.getSetCookie().find(value=>value.startsWith(name+'='));
  assert.ok(item,'expected cookie '+name);
  return item.slice(name.length+1).split(';',1)[0];
}
async function callback(flow){
  return fetch(base+'/auth/callback?iss=https%3A%2F%2Finvalid.example&state=synthetic&code=synthetic',{
    redirect:'manual',headers:{Cookie:'__Host-flow='+flow},
  });
}
async function run(){
  await db.connect();
  try{
    // The one-off container IP is synthetic; clear only its own test buckets.
    await db.query('DELETE FROM auth_session.limits WHERE hash=ANY($1::text[])',[buckets]);
    const session=await fetch(base+'/auth/session');
    assert.equal(session.status,200);
    const csrf=(await session.json()).csrf;
    const challenge=cookie(session,'__Host-challenge');
    for(let attempt=1;attempt<=11;attempt++){
      const response=await fetch(base+'/auth/login',{
        method:'POST',redirect:'manual',
        headers:{Origin:base,Cookie:'__Host-challenge='+challenge,'Content-Type':'application/x-www-form-urlencoded'},
        body:new URLSearchParams({csrf,theme:'light'}),
      });
      if(attempt<=10){
        assert.equal(response.status,303,'login request '+attempt);
        flows.push(cookie(response,'__Host-flow'));
      }else assert.equal(response.status,429);
    }
    for(let attempt=0;attempt<30;attempt++){
      const flow=attempt<9?flows[attempt]:flows[0];
      assert.equal((await callback(flow)).status,303);
    }
    assert.equal((await callback(flows[9])).status,303);
    const pending=await db.query('SELECT 1 FROM auth_session.pending WHERE hash=$1',[digest(flows[9])]);
    assert.equal(pending.rowCount,1,'rate-limited callback must not consume its pending flow');
    const [loginHits,callbackHits]=await Promise.all(buckets.map(hash=>
      db.query('SELECT hits FROM auth_session.limits WHERE hash=$1 AND expires>now()',[hash])));
    assert.equal(Number(loginHits.rows[0]?.hits),11);
    assert.equal(Number(callbackHits.rows[0]?.hits),31);
    console.log('PASS HTTP login limit 10/11 and callback limit 30/31');
  }finally{
    for(const flow of flows)await db.query('DELETE FROM auth_session.pending WHERE hash=$1',[digest(flow)]);
    await db.query('DELETE FROM auth_session.limits WHERE hash=ANY($1::text[])',[buckets]);
    await db.end();
  }
}
run().catch(error=>{
  console.error('FAIL HTTP auth rate-limit integration:',error.message);
  process.exitCode=1;
});
