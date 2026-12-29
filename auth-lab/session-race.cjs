// Exclusive to the disposable probe. Real BFF and PostgreSQL, controlled IdP responses.
const assert=require('node:assert/strict');
const {Sessions}=require('./dist/auth/session.js');
const {issuer,random,digest}=require('./dist/auth/security.js');
const {IdentityRepository}=require('./dist/identity/identity.repository.js');
const {RuntimePool}=require('./dist/database.module.js');
assert.equal(process.env.CF_D01_DISPOSABLE,'1');
const pool=new RuntimePool();
const subject='ba9b1da4-ff85-46e5-950e-33dca367a411';
const account='ba9b1da4-ff85-46e5-950e-33dca367a410';
let refreshes=0,online=true,active=true,wait;
const provider={
  async refresh(){
    refreshes++;
    if(wait){wait.enter();await wait.pending;}
    return {access:random(),refresh:random(),until:Date.now()+300000};
  },
  async active(){if(!online)throw Error('offline');return active;},
  async logout(){},
  async logoutClaims(value){return value;}
};
const sessions=new Sessions(new IdentityRepository(pool),provider);
async function fixture(persistent=true,age=0,idle=0){
  const key=random(),hash=digest(key),sid=random();
  const sealed=sessions.vault.seal({access:random(),refresh:random(),until:Date.now()-1},hash);
  await sessions.db.query('INSERT INTO auth_session.sessions(hash,account,issuer,subject,sid,sealed,persistent,issued,touched) VALUES ($1,$2,$3,$4,$5,$6,$7,now()-make_interval(secs=>$8),now()-make_interval(secs=>$9))',[hash,account,issuer,subject,sid,sealed,persistent,age,idle]);
  return {key,sid};
}
async function run(){
  for(const [persistent,idle,absolute] of [[false,1800,43200],[true,604800,2592000]]){
    for(const [age,inactive] of [[idle+1,idle+1],[absolute+1,1]]){
      const expired=await fixture(persistent,age,inactive);
      assert.equal(await sessions.check(expired.key,true),null);
    }
  }
  assert.equal(refreshes,0);
  console.log('PASS PostgreSQL idle and absolute expiry, both modes');
  const first=await fixture();
  const results=await Promise.all(Array.from({length:6},()=>sessions.check(first.key)));
  assert.ok(results.every(row=>row.account===account&&row.persistent));
  assert.equal(refreshes,1);
  online=false;
  await assert.rejects(sessions.check(first.key),/offline/);
  online=true;
  active=false;
  assert.equal(await sessions.check(first.key),null);
  active=true;
  assert.equal(await sessions.check(first.key),null);
  console.log('PASS concurrent refresh, offline rejection, missed notification and recovery');
  const second=await fixture();
  const started=Promise.withResolvers(),finish=Promise.withResolvers();
  wait={enter:started.resolve,pending:finish.promise};
  const attempt=sessions.check(second.key);
  await started.promise;
  const logout={sid:second.sid,sub:subject,jti:random()};
  await sessions.backchannel(logout);
  await sessions.backchannel(logout);
  finish.resolve();
  assert.equal(await attempt,null);
  assert.equal(await sessions.check(second.key),null);
  wait=undefined;
  const fresh=await fixture();
  await sessions.backchannel({...logout,jti:random()});
  assert.equal((await sessions.check(fresh.key)).account,account);
  await sessions.logout(fresh.key);
  assert.equal(await sessions.check(fresh.key),null);
  console.log('PASS revocation during refresh, duplicate and late sid logout, fresh session and explicit logout');
}
run().catch(()=>{console.error('FAIL BFF session race');process.exitCode=1;})
  .finally(async()=>{await sessions.onModuleDestroy();await pool.end();});
