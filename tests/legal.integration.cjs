// Run only on the isolated legal_test copy described in the README.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {createHash,randomUUID}=require('node:crypto');
const {Pool}=require('pg');
const {AuthModule}=require('../apps/api/dist/auth/auth.module.js');
const {RuntimePool}=require('../apps/api/dist/database.module.js');
const {DatabaseHealth}=require('../apps/api/dist/app.module.js');
const {LegalService}=require('../apps/api/dist/legal/service.js');
const a='ba9b1da4-ff85-46e5-950e-33dca367a410', b='ba9b1da4-ff85-46e5-950e-33dca367a412';

// Resolve the two lab actors through the real request context. No production injection hook.
function act(account,work,valid=true){
  const auth=new AuthModule({check:async()=>({account}),csrf:()=> 'synthetic'});
  let middleware;
  auth.configure({apply(fn){middleware=fn;return {forRoutes(){}};}});
  const cookie='__Host-clubefa='+'a'.repeat(43)+'; __Host-challenge='+'b'.repeat(43);
  return new Promise((resolve,reject)=>middleware({
    headers:{cookie,origin:valid?'https://app.localhost:8443':'https://example.invalid'},body:{csrf:'synthetic'},
  },{},()=>work().then(resolve,reject)));
}
const code=status=>error=>error.getStatus?.()===status;
const denied={code:'42501'};
test('legal evidence, RLS, concurrency, publication and rollback',async()=>{
  for(const key of ['DATABASE_URL','MIGRATION_DATABASE_URL','SESSION_DATABASE_URL']){
    const target=new URL(process.env[key]);
    assert.equal(target.hostname,'db');assert.equal(target.pathname,'/legal_test');
  }
  const runtime=new RuntimePool();
  const owner=new Pool({connectionString:process.env.MIGRATION_DATABASE_URL,max:1});
  const bff=new Pool({connectionString:process.env.SESSION_DATABASE_URL});
  const legal=new LegalService(runtime);
  const status=()=>legal.status();
  const gate=()=>legal.protectedOperation(async()=>true);
  try{
    assert.equal(await new DatabaseHealth(runtime).ready(),true);
    await assert.rejects(status(),code(401));
    await assert.rejects(act(a,gate),code(403));
    const terms=await legal.text('terms',1,'pt-BR');
    const notice=await legal.text('privacy_notice',1,'en-US');
    assert.equal(createHash('sha256').update(terms.content).digest('hex'),terms.hash);
    const agree={document_text_id:terms.document_text_id,action:'terms_accepted',idempotency_key:randomUUID()};
    const ack={document_text_id:notice.document_text_id,action:'notice_acknowledged',idempotency_key:randomUUID()};
    const write=(data,optional=false)=>act(a,()=>legal.record(data,optional));
    await assert.rejects(act(a,()=>legal.record(agree,false),false),code(403));
    for(const invalid of [{accountId:b},{tenantId:randomUUID()},{action:'notice_acknowledged'},{action:'grant'}]){
      await assert.rejects(write({...agree,...invalid,idempotency_key:randomUUID()}),code(400));
    }
    await Promise.all([write(agree),write(agree),write({...agree,idempotency_key:randomUUID()})]);
    await assert.rejects(write({...ack,idempotency_key:agree.idempotency_key}),code(409));
    await assert.rejects(act(a,gate),code(403));
    await write(ack);
    assert.equal(await act(a,gate),true);
    assert.equal((await act(a,()=>legal.history(0,'pt-BR'))).items.length,2);
    assert.equal((await act(b,()=>legal.history(0,'pt-BR'))).items.length,0);
    await assert.rejects(act(b,gate),code(403));
    const read='SELECT * FROM legal_privacy.acceptance_event';
    assert.equal((await runtime.query(read)).rowCount,0);
    await assert.rejects(bff.query(read),denied);
    for(const sql of ['DELETE FROM legal_privacy.acceptance_event','UPDATE legal_privacy.document_text SET content=content',
      'CREATE TABLE legal_privacy.invalid(id int)','DELETE FROM legal_privacy.document_requirement']){
      await assert.rejects(runtime.query(sql),denied);
    }
    await assert.rejects(owner.query('UPDATE legal_privacy.document_text SET content=content'),/immutable/);
    const db=await runtime.connect();
    try{
      for(const tenant of ['',randomUUID(),randomUUID()]){
        await db.query('BEGIN');
        await db.query("SELECT set_config('clubefa.legal_actor',$1,true),set_config('clubefa.tenant',$2,true)",[a,tenant]);
        assert.equal((await db.query(read)).rowCount,tenant?0:2);
        await assert.rejects(db.query(`INSERT INTO legal_privacy.acceptance_event
          (account_id,document_text_id,action,idempotency_key) VALUES($1,$2,'terms_accepted',gen_random_uuid())`,
          [b,agree.document_text_id]),denied);
        await db.query('ROLLBACK');
        assert.equal((await db.query(read)).rowCount,0);
      }
    }finally{db.release();}
    const pref=async()=>(await act(a,()=>legal.preferences('pt-BR')))[0];
    assert.equal((await pref()).granted,false);
    const grant={purpose_version_id:(await pref()).purpose_version_id,action:'grant',idempotency_key:randomUUID()};
    const revoke={...grant,action:'revoke',idempotency_key:randomUUID()};
    await write(grant,true);
    await assert.rejects(write({...grant,idempotency_key:randomUUID()},true),code(409));
    assert.equal((await pref()).granted,true);
    await Promise.all([write(revoke,true),write(revoke,true)]);
    await write(grant,true);
    assert.equal((await pref()).granted,false);
    await assert.rejects(write({...grant,action:'revoke'},true),code(409));
    await write({...grant,idempotency_key:randomUUID()},true);
    await owner.query(`BEGIN;UPDATE legal_privacy.consent_purpose_version SET active=false;
      INSERT INTO legal_privacy.consent_purpose_version(purpose_key,revision,label_pt,label_en,description_pt,description_en,active)
      VALUES ('demo_updates',2,'Teste','Test','Teste','Test',true);COMMIT`);
    assert.equal((await pref()).granted,false);
    await assert.rejects(write(grant,true),code(409));
    for(const [revision,kind] of [[2,'editorial'],[3,'material']]){
      await owner.query('BEGIN');
      const result=await owner.query(`INSERT INTO legal_privacy.document_release(document_id,revision,materiality)
        SELECT id,$1,$2 FROM legal_privacy.document WHERE key='terms' RETURNING id,document_id`,[revision,kind]);
      const row=result.rows[0];
      await owner.query("INSERT INTO legal_privacy.document_text(release_id,locale,content) VALUES ($1,'pt-BR','Simulação')",[row.id]);
      await owner.query(`UPDATE legal_privacy.document_requirement SET current_id=$1,
        minimum_id=CASE WHEN $3 THEN $1 ELSE minimum_id END WHERE document_id=$2`,[row.id,row.document_id,kind==='material']);
      const racing=Promise.allSettled([write(agree),act(a,gate)]);
      await new Promise(resolve=>setTimeout(resolve,60));
      await owner.query('COMMIT');
      const [stale,access]=await racing;
      assert.equal(stale.status,'rejected');assert.ok(code(409)(stale.reason));
      assert.equal(access.status,revision===2?'fulfilled':'rejected');
      if(revision===3)assert.ok(code(403)(access.reason));
      assert.equal((await legal.text('terms',revision,'en-US')).locale,'pt-BR');
    }
    assert.equal((await legal.text('terms',1,'pt-BR')).hash,terms.hash);
    await owner.query('REVOKE SELECT ON legal_privacy.document_requirement FROM clubefa_runtime');
    try{
      await assert.rejects(act(a,gate),code(503));
      assert.equal(await new DatabaseHealth(runtime).ready(),false);
      assert.equal((await legal.text('terms',1,'pt-BR')).hash,terms.hash);
    }finally{await owner.query('GRANT SELECT ON legal_privacy.document_requirement TO clubefa_runtime');}
    assert.equal(await new DatabaseHealth(runtime).ready(),true);
  }finally{await Promise.all([owner.end(),runtime.end(),bff.end()]);}
});
