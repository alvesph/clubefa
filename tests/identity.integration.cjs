// Only scripts/test-compose.sh supplies the two disposable database roles.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { Pool } = require('pg');
const { spawnSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { RuntimePool } = require('../apps/api/dist/database.module.js');
const { IdentityRepository } = require('../apps/api/dist/identity/identity.repository.js');

const ids = [1,2,3,4].map(n => '00000000-0000-4000-8000-00000000000'+n);
const issuer = 'https://id.example.invalid/a';
const otherIssuer = 'https://id.example.invalid/b';
const instant = '2026-01-01T00:00:00.000Z';
const states = ['active','suspended','deletion_requested'];
const insertLink = 'INSERT INTO identity.external_identity (user_id,issuer,subject) VALUES ($1,$2,$3)';
let owner, runtime, accounts;

before(async () => {
  assert.equal(process.env.CLUBEFA_IDENTITY_FIXTURES, 'disposable');
  for (const [name, role] of [['DATABASE_URL','clubefa_runtime'],['MIGRATION_DATABASE_URL','clubefa_migrator']]) {
    const target = new URL(process.env[name]);
    assert.equal(target.hostname, 'db');
    assert.equal(target.pathname, '/gate');
    assert.equal(target.username, role);
  }
  owner = new Pool({ connectionString: process.env.MIGRATION_DATABASE_URL });
  runtime = new RuntimePool();
  accounts = new IdentityRepository(runtime);
  const result = await owner.query('SELECT current_user, current_database() AS db');
  assert.deepEqual(result.rows,[{current_user:'clubefa_migrator',db:'gate'}]);
  if (process.env.CLUBEFA_AFTER_RESTART === '1') return;
  await owner.query(`
    INSERT INTO identity.user_account(id,display_name,contact_email,status,created_at,updated_at)
    SELECT id, 'Exemplo', 'fixture@example.invalid', status, $3, $3
      FROM unnest($1::uuid[], $2::text[]) AS fixtures(id,status)
  `,[ids.slice(0,3),states,instant]);
  await owner.query(insertLink,[ids[0],issuer,'shared']);
  await owner.query(insertLink,[ids[1],otherIssuer,'shared']);
  await owner.query(insertLink,[ids[2],issuer,'Shared']);
});

after(async () => { await Promise.all([runtime?.end(),owner?.end()]); });

test('journal único e hash do SQL versionado após reaplicação', async () => {
  const migrations = [
    '0000_identity','0001_clubs','0002_auth','0003_legal',
    '0004_session_mode','0005_fan_onboarding',
  ];
  const expected = migrations.map(name => ({
    hash: createHash('sha256').update(readFileSync('apps/api/migrations/'+name+'.sql')).digest('hex'),
  }));
  const {rows} = await owner.query('SELECT hash FROM drizzle.__drizzle_migrations ORDER BY id');
  assert.equal(new Set(rows.map(row => row.hash)).size,rows.length);
  assert.deepEqual(rows,expected);
});

test('homônimos com contato igual preservam IDs, estados, datas e vínculos exatos', async () => {
  for (const [i,status] of states.entries()) {
    const account = await accounts.findById(ids[i]);
    assert.deepEqual(account,{
      id:ids[i],status,displayName:'Exemplo',createdAt:new Date(instant),updatedAt:new Date(instant)
    });
    const linked = await accounts.findByExternalIdentity(i===1 ? otherIssuer : issuer, i===2 ? 'Shared' : 'shared');
    assert.deepEqual(linked,account);
  }
  assert.equal(await accounts.findById(ids[3]),null);
  assert.equal(await accounts.findByExternalIdentity(otherIssuer,'Shared'),null);
  assert.equal(await accounts.findByExternalIdentity(issuer,"fixture' OR '1'='1"),null);
  await assert.rejects(accounts.findById('invalid'),/invalid_account_id/);
  await assert.rejects(accounts.findByExternalIdentity(' ', 'shared'),/invalid_external_identity/);
  await assert.rejects(accounts.findByExternalIdentity(issuer, null),/invalid_external_identity/);
});

test('runtime pode ler a projeção e não pode executar DDL, mudar role ou alterar dados', async () => {
  const {rows} = await runtime.query(`
    SELECT current_user, rolsuper, rolbypassrls, rolcreatedb, rolcreaterole,
      pg_get_userbyid(relowner) AS owner
    FROM pg_roles, pg_class
    WHERE rolname=current_user AND pg_class.oid='identity.user_account'::regclass
  `);
  assert.deepEqual(rows,[{current_user:'clubefa_runtime',rolsuper:false,rolbypassrls:false,
    rolcreatedb:false,rolcreaterole:false,owner:'clubefa_migrator'}]);
  for (const sql of [
    'CREATE SCHEMA forbidden', 'CREATE TABLE public.forbidden (id int)',
    'CREATE TABLE identity.forbidden (id int)', 'CREATE TEMP TABLE forbidden (id int)',
    'ALTER TABLE identity.user_account ADD COLUMN forbidden text',
    'SET ROLE clubefa_migrator', 'SELECT contact_email FROM identity.user_account',
    'SELECT * FROM drizzle.__drizzle_migrations',
    "INSERT INTO identity.user_account(display_name) VALUES ('Exemplo')",
    "UPDATE identity.user_account SET status='active' WHERE false",
    'DELETE FROM identity.external_identity WHERE false',
  ]) await assert.rejects(runtime.query(sql),{code:'42501'});
});

test('runner de migration rejeita credenciais de runtime sem divulgar a URL', () => {
  const result = spawnSync(process.execPath,['apps/api/dist/identity/migrate.js'],{
    env:{...process.env,MIGRATION_DATABASE_URL:process.env.DATABASE_URL},encoding:'utf8'
  });
  assert.equal(result.status,1);
  assert.ok(result.stderr.includes('Falha na migration'));
  assert.ok(!result.stderr.includes(process.env.DATABASE_URL));
});

test('FK, status, IDs imutáveis e valores obrigatórios são impostos no PostgreSQL', async () => {
  await assert.rejects(owner.query(insertLink,[ids[3],issuer,'unknown']),{code:'23503'});
  await assert.rejects(owner.query(insertLink,[ids[0],' ', 'blank']),{code:'23514'});
  await assert.rejects(owner.query(insertLink,[ids[0],issuer,'']),{code:'23514'});
  await assert.rejects(owner.query(insertLink,[ids[1],issuer,'shared']),{code:'23505'});
  for (const sql of [
    "UPDATE identity.user_account SET status='invalid'",
    'UPDATE identity.user_account SET id=gen_random_uuid()',
    'UPDATE identity.external_identity SET id=gen_random_uuid()',
    'UPDATE identity.user_account SET created_at=now()',
    'UPDATE identity.external_identity SET created_at=created_at + interval \'1 day\'',
  ]) await assert.rejects(owner.query(sql),{code:'23514'});
});

test('concorrência cria um único vínculo e mantém o vínculo original', async () => {
  const subject = process.env.CLUBEFA_AFTER_RESTART === '1' ? 'race-after' : 'race-before';
  const results = await Promise.allSettled(ids.slice(0,2).map(id=>owner.query(insertLink,[id,issuer,subject])));
  assert.equal(results.filter(r=>r.status==='fulfilled').length,1);
  assert.equal(results.find(r=>r.status==='rejected').reason.code,'23505');
  const account = await accounts.findByExternalIdentity(issuer,subject);
  assert.equal(account.id,ids[results.findIndex(r=>r.status==='fulfilled')]);
});

test('mudança de estado atualiza apenas updated_at e rollback restaura o registro', async () => {
  const client = await owner.connect();
  try {
    await client.query('BEGIN');
    const {rows:[row]} = await client.query(`
      UPDATE identity.user_account SET status='suspended' WHERE id=$1
      RETURNING created_at,updated_at,status`, [ids[0]]);
    assert.equal(row.status,'suspended');
    assert.equal(row.created_at.toISOString(),instant);
    assert.ok(row.updated_at>row.created_at);
  } finally {
    await client.query('ROLLBACK');
    client.release();
  }
  assert.equal((await accounts.findById(ids[0])).status,'active');
});

test('runtime recusa o migrator e o repositório não propaga parâmetros em erros', async () => {
  const previous = process.env.DATABASE_URL;
  let invalidPool;
  try {
    process.env.DATABASE_URL = process.env.MIGRATION_DATABASE_URL;
    invalidPool = new RuntimePool();
    await assert.rejects(invalidPool.query('SELECT 1'),/unsafe_database_role/);
    const repository = new IdentityRepository(invalidPool);
    await assert.rejects(repository.findByExternalIdentity(issuer,'fixture-marker'),
      error => error.message==='identity_lookup_failed' && !error.cause);
  } finally {
    process.env.DATABASE_URL = previous;
    await invalidPool?.end();
  }
});
