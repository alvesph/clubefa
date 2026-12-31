const {test}=require('node:test');
const assert=require('node:assert/strict');
const {validWindow,sessionVault,ttl,random,digest}=require('../apps/api/dist/auth/security.js');
const {Provider}=require('../apps/api/dist/auth/provider.js');
test('prazos ociosos e absolutos expiram no limite',()=>{
  assert.equal(ttl.stepUp,300);
  for(const [level,idle,max] of [['normal',1800,43200],['persistent',604800,2592000],['privileged',600,7200]]){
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

test('logout assinado exige evento, emissor, audiência, sessão e chave vigente',async()=>{
  const {generateKeyPair,exportJWK,createLocalJWKSet,SignJWT}=require('jose');
  const {issuer,clientId}=require('../apps/api/dist/auth/security.js');
  const provider=new Provider();
  const pairs=await Promise.all([generateKeyPair('RS256'),generateKeyPair('RS256')]);
  const keys=await Promise.all(pairs.map(async(pair,i)=>({...await exportJWK(pair.publicKey),kid:String(i)})));
  const claims={iss:issuer,aud:clientId,sid:random(),jti:random(),iat:Math.floor(Date.now()/1000),
    events:{'http://schemas.openid.net/event/backchannel-logout':{}}};
  const sign=(i,changes={})=>new SignJWT({...claims,...changes})
    .setProtectedHeader({alg:'RS256',kid:String(i)}).sign(pairs[i].privateKey);
  provider.keys=createLocalJWKSet({keys});
  for(const invalid of [{iss:'https://example.invalid'},{aud:'other'},{sid:undefined},{nonce:random()},
    {events:{}},{iat:claims.iat-301},{exp:claims.iat-1},{jti:''}]){
    await assert.rejects(provider.logoutClaims(await sign(0,invalid)));
  }
  const old=await sign(0),current=await sign(1);
  for(const token of [old,current])assert.equal((await provider.logoutClaims(token)).sid,claims.sid);
  provider.keys=createLocalJWKSet({keys:[keys[1]]});
  await assert.rejects(provider.logoutClaims(old));
  assert.equal((await provider.logoutClaims(current)).sid,claims.sid);
});

test('logout rejects a retired JWKS key after the remote cache expires',async()=>{
  const {createServer}=require('node:http');
  const {generateKeyPair,exportJWK,createRemoteJWKSet,SignJWT}=require('jose');
  const {issuer,clientId}=require('../apps/api/dist/auth/security.js');
  const pairs=await Promise.all([generateKeyPair('RS256'),generateKeyPair('RS256')]);
  const keys=await Promise.all(pairs.map(async(pair,i)=>({...await exportJWK(pair.publicKey),kid:String(i),alg:'RS256',use:'sig'})));
  let published=[keys[0]];
  const server=createServer((_req,res)=>{
    res.writeHead(200,{'content-type':'application/jwk-set+json'});
    res.end(JSON.stringify({keys:published}));
  });
  await new Promise((resolve,reject)=>{
    server.once('error',reject);
    server.listen(0,'127.0.0.1',resolve);
  });
  const provider=new Provider();
  provider.keys=createRemoteJWKSet(new URL(`http://127.0.0.1:${server.address().port}/jwks`));
  const claims={sid:'synthetic-session',sub:'synthetic-account',jti:'synthetic-logout',
    events:{'http://schemas.openid.net/event/backchannel-logout':{}}};
  const sign=i=>new SignJWT(claims).setProtectedHeader({alg:'RS256',kid:String(i)})
    .setIssuer(issuer).setAudience(clientId).setIssuedAt().setExpirationTime('1h').sign(pairs[i].privateKey);
  const old=await sign(0),current=await sign(1);
  const realNow=Date.now;
  let now=realNow();
  try{
    Date.now=()=>now;
    assert.equal((await provider.logoutClaims(old)).sid,claims.sid);
    published=[keys[1]];
    assert.equal((await provider.logoutClaims(old)).sid,claims.sid);
    now+=600001;
    await assert.rejects(provider.logoutClaims(old));
    assert.equal((await provider.logoutClaims(current)).sid,claims.sid);
  }finally{
    Date.now=realNow;
    await new Promise((resolve,reject)=>server.close(error=>error?reject(error):resolve()));
  }
});

test('Remember Me requires a boolean claim and original session start',()=>{
  const {sessionStart}=require('../apps/api/dist/auth/security.js');
  const now=3000000,auth_time=now-5;
  for(const cf_remember of [undefined,null,false,'true',1]){
    assert.equal(sessionStart({cf_remember,auth_time},now).persistent,false);
  }
  const input={auth_time,cf_remember:true};
  assert.throws(()=>sessionStart(input,now));
  assert.throws(()=>sessionStart({...input,cf_started:now-2592000},now));
  assert.deepEqual(sessionStart({...input,cf_started:1000000},now),{issued:1000000,persistent:true});
});
