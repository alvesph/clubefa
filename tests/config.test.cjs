const test=require('node:test');
const assert=require('node:assert/strict');
const {readConfig}=require('../apps/api/dist/config.js');
const {parseHealth}=require('@clubefa/contracts');
test('config valida requisitos sem imprimir credenciais',()=>{
  assert.throws(()=>readConfig({}),/DATABASE_URL is required/);
  assert.throws(()=>readConfig({DATABASE_URL:'http://example.test'}),/Invalid DATABASE_URL/);
  assert.throws(()=>readConfig({DATABASE_URL:'postgresql://u:p@localhost/db',API_PORT:'1.2'}),/Invalid API_PORT/);
  assert.equal(readConfig({DATABASE_URL:'postgresql://u:p@localhost/db'}).port,3001);
});
test('contrato health rejeita dados inválidos',()=>{
  assert.deepEqual(parseHealth({status:'ok',version:'0.1.0',secret:'no'}),{status:'ok',version:'0.1.0'});
  assert.throws(()=>parseHealth({status:'fake'}),/invalid_health_contract/);
});
test('telemetria desabilitada não carrega SDK',()=>{
  process.env.OTEL_SDK_DISABLED='true';
  require('@clubefa/telemetry').startTelemetry();
  assert.equal(Object.keys(require.cache).some(p=>p.includes('/@opentelemetry/sdk-node/')),false);
});
