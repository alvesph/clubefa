// Run only from stdin in the lab API container. No fixture enters the runtime image.
const assert=require('node:assert/strict');
const {Client}=require('pg');
const {SignJWT,generateKeyPair,createLocalJWKSet,exportJWK}=require('jose');
const {Provider}=require('./apps/api/dist/auth/provider.js');
const {Sessions}=require('./apps/api/dist/auth/session.js');
const {random,issuer,clientId,digest}=require('./apps/api/dist/auth/security.js');
async function run(){
  const url=new URL(process.env.SESSION_DATABASE_URL);
  assert.ok(url.hostname==='db' && url.pathname==='/lab' && url.username==='clubefa_bff');
  const db=new Client({connectionString:url.href});
  await db.connect();
  try{
    await db.query('BEGIN');
    const {publicKey,privateKey}=await generateKeyPair('RS256');
    const provider=new Provider();
    provider.keys=createLocalJWKSet({keys:[await exportJWK(publicKey)]});
    // Use the actual session repository queries on one rollback-only connection.
    const service=Object.create(Sessions.prototype);
    Object.assign(service,{provider,db,vault:require("./apps/api/dist/auth/security.js").sessionVault(digest(random()))});
    const sid=random(),subject=random(),jti=random();
    const jwt=await new SignJWT({sid,sub:subject,events:{'http://schemas.openid.net/event/backchannel-logout':{}}})
      .setProtectedHeader({alg:'RS256'}).setIssuer(issuer).setAudience(clientId)
      .setIssuedAt().setJti(jti).setExpirationTime('2m').sign(privateKey);
    const insert=async session=>{
      const hash=digest(random());
      await db.query(`INSERT INTO auth_session.sessions(hash,account,issuer,subject,sid,sealed)
        VALUES ($1,'ba9b1da4-ff85-46e5-950e-33dca367a410',$2,$3,$4,$5)`,[hash,issuer,subject,session,random()]);
      return hash;
    };
    const revoked=async hash=>(await db.query('SELECT revoked IS NOT NULL AND sealed IS NULL AS result FROM auth_session.sessions WHERE hash=$1',[hash])).rows[0].result;
    const first=await insert(sid),other=await insert(random());
    await service.backchannel(jwt);
    assert.equal(await revoked(first),true);
    assert.equal(await revoked(other),false);
    const later=await insert(sid);
    await service.backchannel(jwt);
    assert.equal(await revoked(later),false);
    assert.equal((await db.query('SELECT 1 FROM auth_session.replay WHERE hash=$1',[digest(jti)])).rowCount,1);
    const bucket=random();
    for(let i=1;i<=11;i++)assert.equal(await service.limit(bucket,10),i<=10);
    console.log('PASS signed logout, SID scope, replay, BFF limiter');
  } finally {await db.query('ROLLBACK');await db.end();}
}
run().catch(()=>{console.error('FAIL isolated replay test');process.exitCode=1;});
