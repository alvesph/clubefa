const {test}=require('node:test');
const assert=require('node:assert/strict');
const {validWindow,sessionVault,ttl,random,digest}=require('../apps/api/dist/auth/security.js');
const {Provider}=require('../apps/api/dist/auth/provider.js');
test('prazos ociosos e absolutos expiram no limite',()=>{
  assert.equal(ttl.stepUp,300);
  for(const [level,idle,max] of [['normal',1800,43200],['privileged',600,7200]]){
    assert.ok(validWindow(0,0,idle-1,level));
    assert.equal(validWindow(0,0,idle,level),false);
    assert.ok(validWindow(0,max-20,max-1,level));
    assert.equal(validWindow(0,max-20,max,level),false);
    assert.equal(validWindow(0,max,max-1,level),false);
  }
});
test('tokens cifrados vinculados à sessão e CSRF vinculado ao cookie',()=>{
  const vault=sessionVault(digest(random())),a=random(),b=random();
  const sealed=vault.seal({access:b},a);
  assert.equal(vault.open(sealed,a).access,b);
  assert.ok(!sealed.includes(b));
  assert.notEqual(vault.csrf(a),vault.csrf(b));
  assert.throws(()=>vault.open(sealed,b));
  assert.throws(()=>vault.open(sealed.slice(2),a));
  assert.throws(()=>sessionVault(''));
});
test('callback com emissor ou state diferente ou código duplicado falha antes de I/O',async()=>{
  const p=new Provider();
  const issuer='https://id.localhost:8443/realms/clubefa';
  for(const data of ['iss=other&state=ok&code=x','iss='+issuer+'&state=other&code=x','iss='+issuer+'&state=ok&code=x&code=y']){
    await assert.rejects(p.finish(new URLSearchParams(data),{state:'ok'}),/bad_callback/);
  }
});
test('sem contexto HTTP não há ator autenticado',async()=>{
  const {authenticatedActor}=require('../apps/api/dist/auth/auth.module.js');
  assert.equal(await authenticatedActor(),null);
});
