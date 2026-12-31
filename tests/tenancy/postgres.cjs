const {test,before,after} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {Pool}=require('pg');
const {RuntimePool}=require('../../apps/api/dist/database.module.js');
const {TransactionRunner}=require('../../apps/api/dist/tenancy/internal/runner.js');
const {actorA,actorB,a,b,policy}=require('./fixtures.cjs');
let owner, pool, parallel, access;
const all='SELECT id,value FROM isolation_probe.row_data ORDER BY id';
const insert='INSERT INTO isolation_probe.row_data(tenant_id,actor_id,id,value,parent_id) VALUES ($1,$2,$3,33,$4)';
const change='UPDATE isolation_probe.row_data SET value=$1 WHERE tenant_id=$2';
const denied={code:'42501'};

before(async()=>{
  assert.ok(['0','1'].includes(process.env.CLUBEFA_AFTER_RESTART));
  for(const [key,user] of [['DATABASE_URL','clubefa_runtime'],['MIGRATION_DATABASE_URL','clubefa_migrator']]){
    const u=new URL(process.env[key]);
    assert.deepEqual([u.hostname,u.port||'5432',u.pathname,u.username],['db','5432','/gate',user]);
  }
  owner=new Pool({connectionString:process.env.MIGRATION_DATABASE_URL});
  process.env.DATABASE_POOL_MAX='1';
  pool=new RuntimePool();
  process.env.DATABASE_POOL_MAX='2';
  parallel=new RuntimePool();
  access=transactions(pool,actorA);
  if(process.env.CLUBEFA_AFTER_RESTART==='0'){
    await owner.query(readFileSync(join(__dirname,'setup.sql'),'utf8'));
  }
});
after(async()=>{await Promise.all([owner?.end(),pool?.end(),parallel?.end()]);});

// Independent of the backend policy and executor, under the real runtime role.
async function direct(actor,tenant,action,work){
  const c=await pool.connect();
  try {
    await c.query('BEGIN');
    await c.query(`SELECT set_config('clubefa.actor',$1,true),set_config('clubefa.tenant',$2,true),
      set_config('clubefa.action',$3,true)`,[actor,tenant,action]);
    return await work(c);
  } finally {await c.query('ROLLBACK');c.release();}
}
test('RLS direta, FORCE para owner, grants e separação de roles',async()=>{
  const r=await pool.query(`SELECT current_user AS name, relrowsecurity, relforcerowsecurity,
    relowner=rol.oid AS owner,rolsuper,rolbypassrls,rolcreatedb,rolcreaterole,
    pg_has_role('clubefa_migrator','MEMBER') AS member,
    has_table_privilege(c.oid,'TRUNCATE,REFERENCES,TRIGGER') AS extra
    FROM pg_class c JOIN pg_roles rol ON rol.rolname=current_user
    WHERE c.oid='isolation_probe.row_data'::regclass`);
  assert.deepEqual(r.rows,[{name:'clubefa_runtime',relrowsecurity:true,relforcerowsecurity:true,
    owner:false,rolsuper:false,rolbypassrls:false,rolcreatedb:false,rolcreaterole:false,member:false,extra:false}]);
  assert.deepEqual((await owner.query(all)).rows,[]);
  for(const sql of ['TRUNCATE isolation_probe.row_data','ALTER TABLE isolation_probe.row_data DISABLE ROW LEVEL SECURITY',
    'CREATE TABLE isolation_probe.invalid (id int)','SET ROLE clubefa_migrator','SELECT * FROM clubs.club']){
    await assert.rejects(pool.query(sql),denied);
  }
});

test('RLS direta sem contexto, vazio, malformado, ator trocado ou ação incorreta',async()=>{
  assert.deepEqual((await pool.query(all)).rows,[]);
  await assert.rejects(pool.query(insert,[a,actorA,3,null]),denied);
  for(const [actor,tenant,action] of [['',a,'select'],[actorA,'','select'],['invalid',a,'select'],
    [actorA,'invalid','select'],[actorB,a,'select'],[actorA,b,'select'],[actorA,a,'unknown']]){
    await direct(actor,tenant,action,async c=>assert.deepEqual((await c.query(all)).rows,[]));
  }
  await direct(actorA,a,'select',async c=>{
    assert.equal((await c.query(change,[33,a])).rowCount,0);
    assert.equal((await c.query('DELETE FROM isolation_probe.row_data')).rowCount,0);
    await assert.rejects(c.query(insert,[a,actorA,3,null]),denied);
  });
});

test('RLS direta sem filtro, join, CRUD autorizado e bloqueio entre tenants',async()=>{
  await direct(actorA,a,'select',async c=>{
    assert.deepEqual((await c.query(all)).rows,[{id:1,value:11}]);
    assert.equal((await c.query('SELECT * FROM isolation_probe.row_data l JOIN isolation_probe.row_data r USING(id)')).rowCount,1);
    assert.equal((await c.query('SELECT * FROM isolation_probe.row_data WHERE tenant_id=$1',[b])).rowCount,0);
  });
  await direct(actorA,a,'insert',async c=>{
    assert.equal((await c.query(insert,[a,actorA,3,1])).rowCount,1);
    await assert.rejects(c.query(insert,[b,actorB,4,null]),denied);
  });
  await direct(actorA,a,'update',async c=>{
    assert.equal((await c.query(change,[99,b])).rowCount,0);
    assert.equal((await c.query(change,[99,a])).rowCount,1);
    await assert.rejects(c.query('UPDATE isolation_probe.row_data SET tenant_id=$1',[b]),denied);
  });
  await direct(actorA,a,'delete',async c=>{
    assert.equal((await c.query('DELETE FROM isolation_probe.row_data WHERE tenant_id=$1',[b])).rowCount,0);
    assert.equal((await c.query('DELETE FROM isolation_probe.row_data')).rowCount,1);
  });
});

test('constraints compostas e erros sanitizados',async()=>{
  await direct(actorA,a,'insert',async c=>{
    // ID 2 exists in B only. The same key in A does not conflict.
    assert.equal((await c.query(insert,[a,actorA,2,null])).rowCount,1);
    await assert.rejects(c.query(insert,[a,actorA,2,null]),{code:'23505'});
  });
  await direct(actorA,a,'insert',c=>assert.rejects(c.query(insert,[a,actorA,3,2]),{code:'23503'}));
  for(const args of [[3,2],[1,null],[4,null,actorB]]){
    await assert.rejects(access.run(a,'insert',tx=>tx.create(...args)),/^Error: tenant_transaction_failed$/);
  }
});

// Only the test repository binds SQL. Its callers never receive the low-level port.
class ProbeRepository {
  #sql;
  constructor(sql){this.#sql=sql;}
  list(){return this.#sql.query('SELECT id,value FROM isolation_probe.row_data WHERE tenant_id=$1 ORDER BY id',[this.#sql.tenantId]);}
  create(id,parent=null,actor=actorA){return this.#sql.query(insert,[this.#sql.tenantId,actor,id,parent]);}
  unfiltered(){return this.#sql.query(all,[]);}
  remove(id){return this.#sql.query('DELETE FROM isolation_probe.row_data WHERE tenant_id=$1 AND id=$2',[this.#sql.tenantId,id]);}
  update(value){return this.#sql.query(change,[value,this.#sql.tenantId]);}
  async backend(){return (await this.#sql.query('SELECT pg_backend_pid() AS pid',[]))[0].pid;}
}
function transactions(pool,actor){
  return new TransactionRunner(pool,policy(actor),sql=>new ProbeRepository(sql));
}
async function clean(pid){
  const r=await pool.query(`SELECT pg_backend_pid() AS pid,
    coalesce(current_setting('clubefa.actor',true),'') AS actor,
    coalesce(current_setting('clubefa.tenant',true),'') AS tenant,
    coalesce(current_setting('clubefa.action',true),'') AS action`);
  assert.deepEqual(r.rows,[{pid,actor:'',tenant:'',action:''}]);
  assert.deepEqual((await pool.query(all)).rows,[]);
}

test('repositório e executor expiram após commit e rollback no mesmo backend',async()=>{
  const pid=(await pool.query('SELECT pg_backend_pid() AS pid')).rows[0].pid;
  let saved;
  await access.run(a,'select',async tx=>{
    assert.ok(Object.isFrozen(tx));
    assert.deepEqual(Reflect.ownKeys(tx),[]);
    assert.equal(tx.query,undefined);
    saved=tx;
    assert.deepEqual(await saved.list(),[{id:1,value:11}]);
  });
  await assert.rejects(saved.list(),/tenant_scope_closed/);
  await clean(pid);
  await assert.rejects(access.run(a,'update',async tx=>{
    assert.ok(Object.isFrozen(tx));
    assert.deepEqual(Reflect.ownKeys(tx),[]);
    assert.equal(tx.query,undefined);
    saved=tx;
    await tx.update(55);
    assert.equal((await saved.list())[0].value,55);
    throw new Error('private_marker');
  }),/^Error: tenant_transaction_failed$/);
  await assert.rejects(saved.list(),/tenant_scope_closed/);
  await clean(pid);
  assert.equal((await access.run(a,'select',tx=>tx.list()))[0].value,11);
  const other=transactions(pool,actorB);
  assert.deepEqual(await other.run(b,'select',tx=>tx.list()),[{id:1,value:22},{id:2,value:23}]);
  await clean(pid);
});

test('duas transações simultâneas sem mistura de atores ou tenants',async()=>{
  let arrive;
  const ready=new Promise(resolve=>{arrive=resolve;});
  const pids=new Set();
  async function read(actor,tenant){
    return transactions(parallel,actor).run(tenant,'select',async tx=>{
      pids.add(await tx.backend());
      if(pids.size===2) arrive();
      await Promise.race([ready,new Promise((_,reject)=>setTimeout(reject,3000).unref())]);
      return tx.unfiltered();
    });
  }
  assert.deepEqual(await Promise.all([read(actorA,a),read(actorB,b)]),
    [[{id:1,value:11}],[{id:1,value:22},{id:2,value:23}]]);
  assert.equal(pids.size,2);
});

test('commit de escrita persiste só em A e erro SQL absorvido não simula sucesso',async()=>{
  const pid=(await pool.query('SELECT pg_backend_pid() AS pid')).rows[0].pid;
  try {
    await access.run(a,'insert',tx=>tx.create(9));
    await clean(pid);
    const read=tx=>tx.list();
    assert.deepEqual(await access.run(a,'select',read),[{id:1,value:11},{id:9,value:33}]);
    assert.deepEqual(await transactions(pool,actorB).run(b,'select',read),
      [{id:1,value:22},{id:2,value:23}]);
    await assert.rejects(access.run(a,'insert',async tx=>{
      await tx.create(9).catch(()=>null);
    }),/tenant_transaction_failed/);
    await clean(pid);
  } finally {
    await access.run(a,'delete',tx=>tx.remove(9));
  }
});

test('tabelas de negócio mantêm classificação e nenhuma permissão nova em clubs',async()=>{
  const {rows}=await pool.query(`
    SELECT n.nspname || '.' || c.relname AS name,
      c.relrowsecurity AS rls, c.relforcerowsecurity AS forced,
      pg_get_userbyid(c.relowner) AS owner,
      has_schema_privilege(n.oid,'USAGE,CREATE') AS accessible,
      has_any_column_privilege(c.oid,'SELECT,INSERT,UPDATE,REFERENCES') OR
        has_table_privilege(c.oid,'DELETE,TRUNCATE,TRIGGER,MAINTAIN') AS granted
    FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname IN ('clubs','identity') AND c.relkind='r' ORDER BY 1`);
  assert.deepEqual(rows.map(r=>r.name),['clubs.club','clubs.club_branding','clubs.registry_entry',
    'identity.external_identity','identity.fan_choice','identity.fan_handle','identity.user_account']);
  for(const row of rows){
    // Private account choice vs global handle registry. No lab grants in the base gate.
    const privateChoice=row.name==='identity.fan_choice';
    assert.equal(row.rls,privateChoice,row.name);
    assert.equal(row.forced,privateChoice,row.name);
    if(privateChoice || row.name==='identity.fan_handle'){
      assert.equal(row.owner,'clubefa_migrator');
      assert.equal(row.granted,false,row.name);
    }
    if(row.name.startsWith('clubs.')){
      assert.equal(row.accessible,false);
      assert.equal(row.granted,false);
    }
  }
});

test('preferência privada tem política por conta e o registro global de @ não admite acesso direto',async()=>{
  const {rows}=await owner.query(`SELECT tablename,policyname,cmd,roles::text,
      qual IS NOT NULL AS reading,with_check IS NOT NULL AS writing
    FROM pg_policies WHERE schemaname='identity' AND tablename IN ('fan_choice','fan_handle')`);
  assert.deepEqual(rows,[{tablename:'fan_choice',policyname:'own_choice',cmd:'ALL',
    roles:'{clubefa_runtime}',reading:true,writing:true}]);
  assert.equal((await owner.query('SELECT * FROM identity.fan_choice')).rowCount,0);
  for(const tenant of ['',a,b]){
    for(const sql of ['SELECT * FROM identity.fan_choice','SELECT * FROM identity.fan_handle',
      'INSERT INTO identity.fan_choice DEFAULT VALUES','INSERT INTO identity.fan_handle DEFAULT VALUES',
      'SELECT * FROM identity.onboarding_catalog']){
      await direct(actorA,tenant,'select',async c=>{
        await c.query("SELECT set_config('clubefa.legal_actor',$1,true)",[actorA]);
        await assert.rejects(c.query(sql),denied);
      });
    }
  }
});
