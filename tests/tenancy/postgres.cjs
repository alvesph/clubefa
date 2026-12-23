const {test,before,after} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {Pool}=require('pg');
const {RuntimePool}=require('../../apps/api/dist/database.module.js');
const {TenantTransactions}=require('../../apps/api/dist/tenancy/transaction.js');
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
  access=new TenantTransactions(pool,policy(actorA));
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
  for(const args of [[a,actorA,3,2],[a,actorA,1,null],[b,actorB,4,null]]){
    await assert.rejects(access.run(a,'insert',tx=>tx.query(insert,args)),/^Error: tenant_transaction_failed$/);
  }
});

// No pool, external tenant selector or actor credentials in the repository.
class ProbeRepository {
  constructor(tx){this.tx=tx;}
  list(){return this.tx.query('SELECT id,value FROM isolation_probe.row_data WHERE tenant_id=$1 ORDER BY id',[this.tx.tenantId]);}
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
    saved=new ProbeRepository(tx);
    assert.deepEqual(await saved.list(),[{id:1,value:11}]);
  });
  await assert.rejects(saved.list(),/tenant_scope_closed/);
  await clean(pid);
  await assert.rejects(access.run(a,'update',async tx=>{
    saved=new ProbeRepository(tx);
    await tx.query(change,[55,a]);
    assert.equal((await saved.list())[0].value,55);
    throw new Error('private_marker');
  }),/^Error: tenant_transaction_failed$/);
  await assert.rejects(saved.list(),/tenant_scope_closed/);
  await clean(pid);
  assert.equal((await access.run(a,'select',tx=>new ProbeRepository(tx).list()))[0].value,11);
  const other=new TenantTransactions(pool,policy(actorB));
  assert.deepEqual(await other.run(b,'select',tx=>new ProbeRepository(tx).list()),[{id:1,value:22},{id:2,value:23}]);
  await clean(pid);
});

test('duas transações simultâneas sem mistura de atores ou tenants',async()=>{
  let arrive;
  const ready=new Promise(resolve=>{arrive=resolve;});
  const pids=new Set();
  async function read(actor,tenant){
    return new TenantTransactions(parallel,policy(actor)).run(tenant,'select',async tx=>{
      pids.add((await tx.query('SELECT pg_backend_pid() AS pid',[]))[0].pid);
      if(pids.size===2) arrive();
      await Promise.race([ready,new Promise((_,reject)=>setTimeout(reject,3000).unref())]);
      return tx.query(all,[]);
    });
  }
  assert.deepEqual(await Promise.all([read(actorA,a),read(actorB,b)]),
    [[{id:1,value:11}],[{id:1,value:22},{id:2,value:23}]]);
  assert.equal(pids.size,2);
});

test('commit de escrita persiste só em A e erro SQL absorvido não simula sucesso',async()=>{
  const pid=(await pool.query('SELECT pg_backend_pid() AS pid')).rows[0].pid;
  try {
    await access.run(a,'insert',tx=>tx.query(insert,[tx.tenantId,actorA,9,null]));
    await clean(pid);
    const read=tx=>new ProbeRepository(tx).list();
    assert.deepEqual(await access.run(a,'select',read),[{id:1,value:11},{id:9,value:33}]);
    assert.deepEqual(await new TenantTransactions(pool,policy(actorB)).run(b,'select',read),
      [{id:1,value:22},{id:2,value:23}]);
    await assert.rejects(access.run(a,'insert',async tx=>{
      await tx.query(insert,[a,actorA,9,null]).catch(()=>null);
    }),/tenant_transaction_failed/);
    await clean(pid);
  } finally {
    await access.run(a,'delete',tx=>tx.query('DELETE FROM isolation_probe.row_data WHERE tenant_id=$1 AND id=$2',[tx.tenantId,9]));
  }
});
