// Run only in the temporary P03-005 API with isolated lab-only grants.
const assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const {Pool}=require('pg');
const {RuntimePool}=require('./dist/database.module.js');
const {issuer}=require('./dist/auth/security.js');
assert.equal(process.env.CF_D01_DISPOSABLE,'1');
const runtime=new RuntimePool(),bff=new Pool({connectionString:process.env.SESSION_DATABASE_URL});
async function run(){
  const handle='Fan_'+randomUUID().slice(0,8);
  const subject=randomUUID();
  const sql="SELECT auth_session.enroll($1,$2,$3,'Fã Sintético') AS id";
  const enroll=async(sub,name)=>(await bff.query(sql,[issuer,sub,name])).rows[0].id;
  await assert.rejects(runtime.query(sql,[issuer,subject,handle]),{code:'42501'});
  await assert.rejects(enroll(subject,'ADMIN'),{code:'23514'});
  const [a,b]=await Promise.all([enroll(subject,handle),enroll(subject,handle.toLowerCase())]);
  assert.equal(a,b);
  await assert.rejects(enroll(randomUUID(),handle.toUpperCase()),{code:'23505'});
  await assert.rejects(enroll(subject,'outro'));
  const other=await enroll(randomUUID(),handle+'2');
  const db=await runtime.connect();
  try{
    await db.query('BEGIN');
    await db.query("SELECT set_config('clubefa.legal_actor',$1,true)",[a]);
    await db.query('INSERT INTO identity.fan_choice(account_id) VALUES($1)',[a]);
    assert.equal((await db.query('SELECT * FROM identity.fan_choice')).rowCount,1);
    await db.query("SELECT set_config('clubefa.tenant',$1,true)",[randomUUID()]);
    assert.equal((await db.query('SELECT * FROM identity.fan_choice')).rowCount,0);
    await db.query("SELECT set_config('clubefa.tenant','',true),set_config('clubefa.legal_actor',$1,true)",[other]);
    assert.equal((await db.query('SELECT * FROM identity.fan_choice')).rowCount,0);
    await assert.rejects(db.query('INSERT INTO identity.fan_choice(account_id) VALUES($1)',[a]),{code:'42501'});
  }finally{await db.query('ROLLBACK');db.release();}
  console.log('PASS normalized uniqueness, enrollment concurrency, reserved names, privileges and RLS');
}
run().catch(e=>{console.error('FAIL enrollment',e.code,e.stack?.match(/stdin\]:\d+/g));process.exitCode=1;})
.finally(()=>Promise.all([runtime.end(),bff.end()]));
