// Execute the actual maintenance CLI against an in-memory Admin REST double.
const test=require('node:test');
const assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const source=require('node:fs').readFileSync(__dirname+'/maintenance.cjs','utf8');
const execute=new Function('process','require','fetch','console','return (async()=>{'+
  source.replace('run().catch','await run().catch')+'})();');

function lab(){
  const users=new Map(),writes=[];
  let file='',active=false,reads=0;
  const fs={readFileSync:key=>key===0?'synthetic':file,writeFileSync:(_,data)=>{file=data;}};
  async function cli(flag){
    const proc={argv:[flag],exitCode:0};
    let removed=false;
    async function fetch(url,{method,body}){
      const {pathname:path,searchParams}=new URL(url);
      if(path.endsWith('/token'))return removed?new Response(null,{status:401}):Response.json({access_token:'test'});
      if(path.endsWith('/master/clients'))return Response.json([{id:'temp',clientId:'cf-local-maintenance'}]);
      if(path.endsWith('/master/clients/temp')){removed=true;return new Response(null,{status:204});}
      if(method!=='GET')writes.push([method,path]);
      if(path.endsWith('/clubefa'))return Response.json({...require('./policy.cjs'),bruteForceProtected:true,failureFactor:5,
        waitIncrementSeconds:60,registrationAllowed:false,resetPasswordAllowed:false});
      if(path.endsWith('/users') && method==='POST'){
        const id=randomUUID();
        users.set(id,{...JSON.parse(body),id});
        return new Response(null,{status:201,headers:{Location:url+'/'+id}});
      }
      if(path.endsWith('/users'))return Response.json([...users.values()].filter(u=>
        !searchParams.has('username') || u.username===searchParams.get('username')));
      if(path.endsWith('/sessions')){reads++;return Response.json(active?[{}]:[]);}
      if(path.endsWith('/components') && method==='GET'){
        active=true;
        return Response.json([{config:{priority:['1']}}]);
      }
      if(path.endsWith('/reset-password') && flag==='--policy'){
        [...users.values()][0].email='changed@example.invalid';
        return new Response(null,{status:400});
      }
      if(path.endsWith('/reset-password'))return new Response(null,{status:204});
      if(method==='DELETE' && users.delete(path.split('/').pop()))return new Response(null,{status:204});
      throw Error('unexpected endpoint');
    }
    await execute(proc,name=>name==='node:fs'?fs:require(name),fetch,{log(){},error(){}});
    assert.ok(removed);
    return proc.exitCode;
  }
  return {users,writes,cli,activate(){active=true;},get file(){return file;},get reads(){return reads;}};
}

test('rotation refuses active sessions without logout or key writes',async()=>{
  const l=lab();
  for(const username of ['fator-lab','torcedor-lab'])l.users.set(username,{username,id:username});
  l.activate();
  assert.equal(await l.cli('--rotation-drill'),1);
  assert.equal(l.reads,1);
  assert.deepEqual(l.writes,[]);
});

test('rotation checks sessions again before activating a key',async()=>{
  const l=lab();
  for(const username of ['fator-lab','torcedor-lab'])l.users.set(username,{username,id:username});
  assert.equal(await l.cli('--rotation-drill'),1);
  assert.equal(l.reads,3);
  assert.deepEqual(l.writes,[]);
});

test('policy cleanup refuses a changed identity even on failure',async()=>{
  const l=lab();
  assert.equal(await l.cli('--policy'),1);
  assert.equal(l.users.size,1);
  assert.equal([...l.users.values()][0].email,'changed@example.invalid');
  assert.ok(l.writes.every(([method])=>method!=='DELETE'));
});

for(const kind of ['bruteforce','timing']){
  test(kind+' removes only created fixtures and tolerates retry',async()=>{
    const l=lab();
    assert.equal(await l.cli('--create-'+kind),0);
    assert.equal(l.users.size,kind==='timing'?21:1);
    assert.equal(await l.cli('--delete-'+kind),0);
    assert.equal(l.users.size,0);
    assert.equal(l.file,'');
    assert.equal(await l.cli('--delete-'+kind),0);
  });
  for(const field of ['id','email','lastName','serviceAccountClientId']){
    test(kind+' refuses mismatched '+field+' before any user mutation',async()=>{
      const l=lab();
      assert.equal(await l.cli('--create-'+kind),0);
      l.writes.length=0;
      [...l.users.values()].at(-1)[field]=randomUUID();
      l.activate();
      assert.equal(await l.cli('--delete-'+kind),1);
      assert.deepEqual(l.writes,[]);
      assert.ok(l.file);
    });
  }
}
