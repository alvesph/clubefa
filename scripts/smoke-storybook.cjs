const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const url = new URL(process.env.CLUBEFA_STORYBOOK_URL ?? 'http://127.0.0.1:6006');
if (!['127.0.0.1','localhost','[::1]'].includes(url.hostname)) throw new Error('Only local test hosts allowed');

async function check(page, id, theme) {
  const story = id.split('--')[1];
  await page.goto(new URL('/iframe.html?viewMode=story&id='+id+'&globals=theme:'+theme,url).href);
  const root = page.locator('#storybook-root [data-theme="'+theme+'"]');
  await root.waitFor({timeout:15000});
  await page.evaluate(()=>document.fonts.ready);
  for (const width of [320,390,768,1024,1440,1920]) {
    await page.setViewportSize({width,height:900});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),id+' '+width);
  }
  await page.setViewportSize({width:320,height:900});
  assert.ok(await root.locator('.cf-skeleton').evaluateAll(nodes=>nodes.every(e=>
    e.getAttribute('aria-hidden')==='true' && !e.hasAttribute('role'))));
  if (id==='foundation-estados--loading') assert.equal(await root.getByRole('status').count(),1);
  if (story==='states' || story==='form') {
    const field = root.getByRole('textbox');
    await page.keyboard.press('Tab');
    assert.ok(await field.evaluate(e=>{
      const box=e.getBoundingClientRect(), parent=e.closest('section').getBoundingClientRect();
      return document.activeElement===e && parseFloat(getComputedStyle(e).outlineWidth)>0 &&
        box.left>=parent.left && box.right<=parent.right && box.height===44;
    }),id+' field bounds and focus');
    if (story==='form') await page.keyboard.press('Enter');
    assert.ok(await field.evaluate(e=>e.getAttribute('aria-invalid')==='true' &&
      !!document.getElementById(e.getAttribute('aria-describedby'))?.textContent));
    if (story==='form') {
      await field.fill('Exemplo');
      await page.keyboard.press('Enter');
      await root.getByRole('status').waitFor();
    }
  }
  if (story==='confirmation') {
    const trigger=root.getByRole('button',{name:'Descartar exemplo'});
    await trigger.focus();
    await page.keyboard.press('Enter');
    const dialog=root.getByRole('dialog');
    await dialog.waitFor();
    assert.ok(await dialog.getByText('Cancelar').evaluate(e=>e===document.activeElement));
    await page.keyboard.press('Escape');
    assert.ok(await trigger.evaluate(e=>e===document.activeElement));
  }
}

(async()=>{
  const browser=await chromium.launch();
  try {
    const page=await browser.newPage({reducedMotion:'reduce'});
    page.setDefaultTimeout(10000);
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    const index=await (await page.request.get(new URL('/index.json',url).href)).json();
    const stories=Object.values(index.entries).filter(e=>e.type==='story');
    assert.ok(stories.some(e=>e.id==='foundation-primitives--states'));
    assert.ok(stories.some(e=>e.id==='foundation-estados--form'));
    for (const {id} of stories) for (const theme of ['light','dark']) await check(page,id,theme);
    assert.deepEqual(errors,[]);
    console.log(stories.length+' stories, Light/Dracula, 6 larguras, foco, erros e confirmação OK');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
