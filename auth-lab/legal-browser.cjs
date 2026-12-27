// Invoked by browser.cjs --legal against a freshly provisioned synthetic account.
const assert=require('node:assert/strict');
module.exports=async function legal(page,base,phase){
  const button=name=>page.getByRole('button',{name,exact:true});
  const status=()=>page.evaluate(async()=> (await fetch('/api/v1/legal/me/status')).status);
  const widths=async()=>{
    for(const width of [320,390,768,1024,1440,1920]){
      await page.setViewportSize({width,height:850});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await page.setViewportSize({width:390,height:844});
  };
  if(phase==='visitor'){
    await page.goto(base+'/legal?view=terms&locale=en-US');
    assert.equal(await status(),401);
    await page.locator('.cf-reading p[lang=en-US]').waitFor();
    await widths();
    await page.getByRole('link',{name:'Português'}).click();
    await page.locator('.cf-reading p[lang=pt-BR]').waitFor();
    await page.goto(base+'/legal?view=privacy_notice');
    await page.locator('.cf-reading p[lang=pt-BR]').waitFor();
    await page.emulateMedia({colorScheme:'dark'});
    await page.locator('[data-theme=dark]').waitFor();
    await widths();
    await page.goto(base+'/legal?view=rights');
    await page.getByText(/Canal simulado/).waitFor();
    console.log('PASS public documents, rights, locale, widths and anonymous denial');
    return;
  }
  if(phase==='logout'){
    assert.equal(await status(),401);
    return;
  }
  assert.equal(new URL(page.url()).searchParams.get('view'),'review');
  await button('Aceitar os termos').waitFor();
  await widths();
  assert.equal(await status(),200);
  const failures=await page.evaluate(async()=>{
    const session=await (await fetch('/auth/session')).json();
    const post=async body=>(await fetch('/api/v1/legal/me/acceptances',{
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),
    })).status;
    return [await post({}),await post({csrf:session.csrf,accountId:'synthetic'})];
  });
  assert.deepEqual(failures,[403,400]);
  await page.screenshot({path:'/tmp/ux/review.png',fullPage:true});
  await button('Recusar').first().click();
  await page.getByText(/Nenhum aceite/).waitFor();
  await button('Aceitar os termos').click();
  await page.getByText('Termos aceitos',{exact:true}).waitFor();
  await button('Continuar').click();
  await button('Registrar ciência').waitFor();
  await page.screenshot({path:'/tmp/ux/notice.png',fullPage:true});
  await button('Registrar ciência').click();
  await page.getByText('Ciência registrada',{exact:true}).waitFor();
  await button('Continuar').click();
  await button('Concluir sem conceder').click();
  await page.getByText('Sessão ativa',{exact:true}).waitFor();
  await page.goto(base+'/legal');
  await button('Conceder').click();
  await button('Retirar').click();
  await page.getByText(/Permissão retirada/).waitFor();
  await button('Conceder').waitFor();
  console.log('PASS CSRF, forged actor, decline, terms, notice, grant, revoke, history');
  await page.goto(base+'/entrar');
  await button('Sair').waitFor();
};
