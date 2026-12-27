// Run with Playwright beside an isolated production web build on port 3000.
// The browser intercepts the entire app origin. No BFF or IdP is required.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base='https://app.localhost:8443';

async function verify(browser,locale){
  const page=await browser.newPage({locale});
  page.setDefaultTimeout(10000);
  const pt=locale==='pt-BR';
  let status={status:503};
  let displayed='en-US';
  let requested;
  await page.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.origin!==base)return route.abort();
    const path=url.pathname;
    if(path==='/auth/session'||path==='/auth/check')
      return route.fulfill({json:{authenticated:true,csrf:'fixture'}});
    if(path==='/api/v1/legal/me/status')return route.fulfill(status);
    if(path==='/api/v1/legal/documents/terms/1'){
      requested=url.searchParams.get('locale');
      return route.fulfill({json:{key:'terms',revision:1,locale:displayed,content:'Fixture',
        document_text_id:'fixture',effective_at:'2026-01-01',materiality:'material'}});
    }
    const response=await route.fetch({url:'http://127.0.0.1:3000'+path+url.search});
    return route.fulfill({response});
  });
  const unavailable=page.getByRole('alert').filter({hasText:pt?'Situação dos documentos indisponível':'Document status unavailable'});
  const done=page.getByText(pt?/Documentos em dia/:/Documents up to date/);
  const focus=()=>page.evaluate(()=>window.dispatchEvent(new Event('focus')));
  await page.goto(base+'/entrar');
  await unavailable.waitFor();
  assert.equal(await done.count(),0);
  assert.equal(await page.locator('footer a[href^="/legal"]').count(),3);
  await page.locator('form[action="/auth/logout"] button[type=submit]').waitFor();
  await page.getByRole('button',{name:pt?'Verificar sessão':'Check session'}).click();
  await page.getByText(pt?/Sessão confirmada/:/Session confirmed/).waitFor();
  assert.ok(await unavailable.isVisible());
  assert.equal(await done.count(),0);
  for(const failure of [{status:503},{json:{complete:'true'}},{body:'invalid'}]){
    status={json:{complete:true}};
    await focus();
    await done.waitFor();
    status=failure;
    await focus();
    await unavailable.waitFor();
    assert.equal(await done.count(),0);
  }
  status={json:{complete:false,documents:[]}};
  await focus();
  await page.waitForURL(base+'/legal?view=review');
  console.log('PASS',locale,'outage, session check, revalidation, recovery and pending redirect');
  const history=base+'/legal?view=terms&revision=1&variant=en-US';
  const warning=page.getByText(pt?/Tradução indisponível/:/Translation unavailable/);
  await page.goto(history);
  await page.locator('.cf-reading p[lang=en-US]').waitFor();
  assert.equal(requested,'en-US');
  assert.equal(await warning.count(),0);
  displayed='pt-BR';
  await page.reload();
  await page.locator('.cf-reading p[lang=pt-BR]').waitFor();
  assert.equal(requested,'en-US');
  await warning.waitFor();
  console.log('PASS',locale,'historical variant and actual fallback');
  await page.close();
}

(async()=>{
  const browser=await chromium.launch();
  try{for(const locale of ['pt-BR','en-US'])await verify(browser,locale);}
  finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
