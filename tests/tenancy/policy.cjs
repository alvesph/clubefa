const {test} = require('node:test');
const assert = require('node:assert/strict');
const {NestFactory} = require('@nestjs/core');
const {AppModule} = require('../../apps/api/dist/app.module.js');
const {TenantPolicy}=require('../../apps/api/dist/tenancy/internal/policy.js');
const {TransactionRunner}=require('../../apps/api/dist/tenancy/internal/runner.js');
const {TenancyModule,TenantTransactions} = require('../../apps/api/dist/tenancy/transaction.js');
const {actorA,actorB,a,b,policy} = require('./fixtures.cjs');

test('RBAC sem herança, vínculo adulterado, revogado ou papel implícito',async()=>{
  const binding={actorId:actorA,tenantId:a,role:'reader',enabled:true};
  const bound = changes=>policy(actorA,{effectiveBinding:async()=>({...binding,...changes})});
  assert.deepEqual(await bound({}).resolve(a,'select'),{actorId:actorA,tenantId:a,action:'select'});
  for(const op of ['delete','insert','update','unknown','constructor']) assert.equal(await bound({}).resolve(a,op),null);
  for(const changes of [{actorId:actorB},{tenantId:b},{enabled:false},{role:'superadmin'},{role:'active'}]){
    assert.equal(await bound(changes).resolve(a,'select'),null);
  }
  assert.equal(await policy(actorA).resolve(b,'select'),null);
  assert.equal(await policy(actorB).resolve(a,'update'),null);
});

test('falha fechada antes do checkout e sem detalhes do erro da autoridade',async()=>{
  let calls=0;
  const pool={connect:async()=>{calls++;}};
  const fail=async()=>{throw new Error('private_marker')};
  for(const [source,tenant] of [[policy(null),a],[policy(''),a],[policy('invalid'),a],
    [policy(actorA),''],[policy(actorA),'x'],[policy(actorA),null],[policy(actorA),b],
    [policy(actorA,{authenticatedActor:fail}),a],[policy(actorA,{effectiveBinding:fail}),a]]){
    await assert.rejects(new TransactionRunner(pool,source,()=>({})).run(tenant,'select',fail),/^Error: tenant_access_denied$/);
  }
  assert.equal(calls,0);
});

test('contexto Nest real não fornece identidade ou papel sintético',async()=>{
  const app=await NestFactory.createApplicationContext(AppModule,{logger:false,abortOnError:false});
  try {
    assert.deepEqual(Reflect.getMetadata('exports',TenancyModule),[TenantTransactions]);
    assert.deepEqual(Reflect.getMetadata('providers',TenancyModule),[TenantTransactions]);
    for(const token of [TenantPolicy,TransactionRunner]) {
      assert.throws(()=>app.get(token),/provider does not exist/);
    }
    assert.deepEqual(Reflect.ownKeys(app.get(TenantTransactions)),[]);
    await assert.rejects(app.get(TenantTransactions).run(a,'select',async()=>true),/tenant_access_denied/);
  } finally {await app.close();}
});

test('conexão descartada se rollback falhar',async()=>{
  let discarded=false;
  const pool={connect:async()=>({
    query:async sql=>{if(sql==='ROLLBACK') throw new Error('private_marker');},
    release:destroy=>{discarded=destroy;},
  })};
  await assert.rejects(new TransactionRunner(pool,policy(actorA),()=>({})).run(a,'select',async()=>{
    throw new Error('private_marker');
  }),/^Error: tenant_transaction_failed$/);
  assert.equal(discarded,true);
});

test('serviço público ignora substituições de política, grants e fábrica em JavaScript',async()=>{
  let calls=0;
  const forbidden=async()=>{calls++; throw new Error('unexpected');};
  const service=new TenantTransactions({connect:forbidden},policy(actorA),forbidden);
  for(const action of ['select','insert','update','delete']){
    await assert.rejects(service.run(a,action,forbidden,policy(actorA)),/tenant_access_denied/);
  }
  assert.equal(calls,0);
});

test('somente a composição de tenancy importa a infraestrutura interna na API',()=>{
  const fs=require('node:fs');
  const path=require('node:path');
  const ts=require('typescript');
  const root=path.resolve('apps/api/src');
  const internal=path.join(root,'tenancy/internal/');
  for(const file of fs.readdirSync(root,{recursive:true})){
    if(!file.endsWith('.ts') || file==='tenancy/transaction.ts' || file.startsWith('tenancy/internal/')) continue;
    const source=fs.readFileSync(path.join(root,file),'utf8');
    for(const item of ts.preProcessFile(source,true,true).importedFiles){
      const target=path.resolve(root,path.dirname(file),item.fileName);
      assert.ok(!target.startsWith(internal),file+' imports '+item.fileName);
    }
  }
});
