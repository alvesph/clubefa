const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { NestFactory } = require('@nestjs/core');
const { drizzle } = require('drizzle-orm/node-postgres');
const { AppModule } = require('../apps/api/dist/app.module.js');
const { Pool } = require('pg');
const { RuntimePool } = require('../apps/api/dist/database.module.js');
const { ClubsRepository, reviewCandidates } = require('../apps/api/dist/clubs/clubs.repository.js');

const [a,b,tenant,missing] = [1,2,3,4].map(n=>'10000000-0000-4000-8000-00000000000'+n);
const insert = 'INSERT INTO clubs.club(registry_entry_id,slug_normalized) VALUES ($1,$2)';
const reserved = 'admin api auth login logout signup register clubefa www app assets static explorar jogos perfil meu-clube'.split(' ');
let db, runtime, repo;
before(async () => {
  assert.equal(process.env.CLUBEFA_IDENTITY_FIXTURES,'disposable');
  for (const [key,user] of [['DATABASE_URL','clubefa_runtime'],['MIGRATION_DATABASE_URL','clubefa_migrator']]) {
    const url = new URL(process.env[key]);
    assert.deepEqual([url.hostname,url.port || '5432',url.pathname,url.username],['db','5432','/gate',user]);
  }
  db = new Pool({connectionString:process.env.MIGRATION_DATABASE_URL});
  runtime = new RuntimePool();
  repo = new ClubsRepository(drizzle(db));
  if (process.env.CLUBEFA_AFTER_RESTART === '1') return;
  await db.query(`INSERT INTO clubs.registry_entry
    (id,canonical_key,name,aliases,city,region,country,sport,source_ref) VALUES
    ($1,'fixture-a','Grêmio Fictício',ARRAY['Falcões'],'Vila Um','XX','ZZ','futebol','fixture:a'),
    ($2,'fixture-b','Grêmio Fictício',ARRAY['Falcões'],'Vila Dois','XX','ZZ','futebol','fixture:b')`,[a,b]);
  await db.query("INSERT INTO clubs.club(id,registry_entry_id,slug_normalized) VALUES ($1,$2,'vila-dois')",[tenant,b]);
  await db.query('INSERT INTO clubs.club_branding(club_id) VALUES ($1)',[tenant]);
});
after(async()=> { await Promise.all([db?.end(),runtime?.end()]); });

test('Nest não disponibiliza o repositório de clubes no runtime', async () => {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: false, abortOnError: false });
  try {
    assert.throws(() => app.get(ClubsRepository), /Nest could not find ClubsRepository element/);
  } finally {
    await app.close();
  }
});

test('active com verified_at não concede acesso ao runtime', async () => {
  // Commit the synthetic state so it is visible across independent connections.
  try {
    const result = await db.query(
      "UPDATE clubs.club SET status='active', verified_at=now() WHERE id=$1 RETURNING verified_at",
      [tenant],
    );
    assert.ok(result.rows[0].verified_at);
    assert.equal((await repo.findTenant(b)).status, 'active');
    await assert.rejects(runtime.query('SELECT status FROM clubs.club WHERE id=$1', [tenant]), {code:'42501'});
    await assert.rejects(runtime.query("UPDATE clubs.club SET status='suspended' WHERE id=$1", [tenant]), {code:'42501'});
  } finally {
    await db.query("UPDATE clubs.club SET status='provisioned', verified_at=NULL WHERE id=$1", [tenant]);
  }
});

test('homônimos persistem separados e candidatos não alteram o catálogo',async()=>{
  const entries = await Promise.all([repo.findEntry(a),repo.findEntry(b)]);
  const [first,second] = entries;
  assert.equal(first.name,second.name);
  assert.notEqual(first.canonicalKey,second.canonicalKey);
  const facts = {...first,aliases:[],sourceRef:'fixture:other'};
  for(const name of ['GREMIO FICTICIO','falcoes']){
    assert.deepEqual(reviewCandidates({...facts,name},entries),[a]);
  }
  for(const key of ['city','region','country','sport']){
    assert.deepEqual(reviewCandidates({...facts,[key]:'outro'},entries),[]);
  }
  assert.deepEqual(reviewCandidates({...facts,name:'outro',sourceRef:second.sourceRef},entries),[b]);
  assert.equal(first.state,'cataloged');
  assert.equal(await repo.findTenant(a),null);
  assert.equal(await repo.findEntry(missing),null);
  assert.deepEqual(await repo.findTenant(b),{id:tenant,status:'provisioned',slug:'vila-dois',placeholder:'neutral'});
});

test('unicidade, IDs imutáveis, vínculos, estados e placeholder',async()=>{
  const fail = (sql,params,code) => assert.rejects(db.query(sql,params),{code});
  await fail("UPDATE clubs.registry_entry SET id=gen_random_uuid() WHERE id=$1",[a],'23514');
  await fail("UPDATE clubs.registry_entry SET canonical_key='other' WHERE id=$1",[a],'23514');
  await fail("INSERT INTO clubs.registry_entry(canonical_key,name,city,region,country,sport,source_ref) SELECT canonical_key,name,city,region,country,sport,source_ref FROM clubs.registry_entry WHERE id=$1",[a],'23505');
  await fail("UPDATE clubs.registry_entry SET state='unclaimed' WHERE id=$1",[a],'23514');
  await fail(insert,[b,'other-slug'],'23505');
  await fail(insert,[missing,'other-slug'],'23503');
  await fail("INSERT INTO clubs.club_branding(club_id) VALUES ($1)",[missing],'23503');
  await fail("UPDATE clubs.club_branding SET placeholder='unlicensed' WHERE club_id=$1",[tenant],'23514');
  for(const change of ["status='active'","status='invalid'","id=gen_random_uuid()","slug_normalized='other'","registry_entry_id=gen_random_uuid()"]){
    await fail('UPDATE clubs.club SET '+change+' WHERE id=$1',[tenant],'23514');
  }
  await fail('DELETE FROM clubs.club WHERE id=$1',[tenant],'23514');
});

test('slug ASCII estrito, lista reservada e limites inclusivos',async()=>{
  for(const slug of reserved) await assert.rejects(db.query(insert,[a,slug]),{constraint:'club_slug_reserved'});
  for(const slug of ['','ab','a'.repeat(64),'Água','ABC','ab--c','abc-','-abc','a b','a/b','a_b','a.b']){
    await assert.rejects(db.query(insert,[a,slug]),{constraint:'club_slug_format'});
  }
  for(const slug of ['a-9','z'.repeat(63)]){
    const c=await db.connect();
    try { await c.query('BEGIN'); await c.query(insert,[a,slug]); }
    finally { await c.query('ROLLBACK'); c.release(); }
  }
});

test('suspensão e retirada preservam slug e histórico', async()=>{
  const c=await db.connect();
  try {
    await c.query('BEGIN');
    await c.query("UPDATE clubs.club SET status='active',verified_at=now() WHERE id=$1",[tenant]);
    await c.query("UPDATE clubs.club SET status='suspended' WHERE id=$1",[tenant]);
    await c.query("UPDATE clubs.registry_entry SET state='retired' WHERE id=$1",[b]);
    await assert.rejects(c.query(insert,[a,'vila-dois']),{constraint:'club_slug_unique'});
  } finally { await c.query('ROLLBACK'); c.release(); }
});

test('runtime sem acesso ao tenant provisionado, DML ou DDL',async()=>{
  for(const sql of ['SELECT * FROM clubs.club','SELECT * FROM clubs.registry_entry','SELECT * FROM clubs.club_branding',
    'DELETE FROM clubs.club WHERE false','CREATE TABLE clubs.invalid(id int)']){
    await assert.rejects(runtime.query(sql),{code:'42501'});
  }
});

// Hold the winning transaction open until PostgreSQL reports the second writer blocked.
for(const sameEntry of [true,false]){
  const constraint=sameEntry?'club_registry_unique':'club_slug_unique';
  test('concorrência real em '+constraint,async()=>{
    const key=constraint+(process.env.CLUBEFA_AFTER_RESTART==='1'?'1':'0');
    const slug=key.replaceAll('_','-');
    const {rows}=await db.query(`INSERT INTO clubs.registry_entry(canonical_key,name,city,region,country,sport,source_ref)
      SELECT $1::text || n,'Teste','Cidade','XX','ZZ','futebol','fixture:race' FROM generate_series(1,2) n RETURNING id`,[key]);
    const [winner,loser]=await Promise.all([db.connect(),db.connect()]);
    try {
      await winner.query('BEGIN');
      await winner.query(insert,[rows[0].id,slug]);
      const pending=loser.query(insert,sameEntry?[rows[0].id,slug+'-alt']:[rows[1].id,slug]).catch(e=>e);
      let blocked=false;
      for(let i=0;i<100 && !blocked;i++){
        const result=await db.query('SELECT $1::int = ANY(pg_blocking_pids($2)) AS blocked',[winner.processID,loser.processID]);
        blocked=result.rows[0].blocked;
        if(!blocked) await new Promise(resolve=>setTimeout(resolve,20));
      }
      assert.ok(blocked);
      await winner.query('COMMIT');
      const error=await pending;
      assert.equal(error.code,'23505');
      assert.equal(error.constraint,constraint);
      assert.equal((await repo.findTenant(rows[0].id)).slug,slug);
      assert.equal(await repo.findTenant(rows[1].id),null);
    } finally { await winner.query('ROLLBACK'); winner.release(); loser.release(); }
  });
}
