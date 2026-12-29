const assert=require('node:assert/strict');
const {randomUUID}=require('node:crypto');
const base='https://app.localhost:8443';
module.exports=async function onboarding(page,skip){
  const get=async path=>{
    const result=await page.request.get(base+path);
    assert.equal(result.status(),200);
    return result.json();
  };
  const session=await get('/auth/session');
  assert.equal(session.authenticated,true);
  const post=async(path,data,status=200)=>{
    const response=await page.request.post(base+path,{headers:{Origin:base},data:{csrf:session.csrf,...data}});
    assert.equal(response.status(),status);
    if(status===200)return response.json();
  };
  const catalog='/auth/onboarding/catalog',choice='/auth/onboarding/choice';
  await post(catalog,{},403);
  const legal='/api/v1/legal/';
  const pending=await get(legal+'me/status');
  assert.equal(pending.complete,false);
  for(const doc of pending.documents){
    const text=await get(legal+'documents/'+doc.key+'/'+doc.revision);
    await post(legal+'me/acceptances',{action:doc.key==='terms'?'terms_accepted':'notice_acknowledged',
      idempotency_key:randomUUID(),document_text_id:text.document_text_id});
  }
  assert.equal((await get(legal+'me/status')).complete,true);
  assert.ok((await get(legal+'me/consents')).every(p=>!p.granted));
  const {complete,clubs}=await post(catalog,{});
  assert.equal(complete,false);
  assert.equal(clubs.length,2);
  const entryId=skip?null:clubs[0].id;
  await post(choice,{entryId,accountId:randomUUID()},400);
  await post(choice,{entryId,csrf:'invalid'},403);
  await post(choice,{entryId:randomUUID()},400);
  await Promise.all([post(choice,{entryId}),post(choice,{entryId})]);
  assert.equal((await post(catalog,{})).complete,true);
  await post(choice,{entryId:clubs[1].id},409);
  console.log('PASS explicit BFF enrollment, legal gate, CSRF, idempotent choice, skip:',skip);
};
