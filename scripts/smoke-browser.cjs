const {chromium}=require('playwright');
const assert=require('node:assert/strict');

// Run against a local, disposable Web Foundation with the API and DB healthy.
const url=new URL(process.env.CLUBEFA_WEB_URL??'http://127.0.0.1:3000');
if(!['127.0.0.1','localhost','[::1]'].includes(url.hostname)) throw new Error('Only local test hosts allowed');
(async()=>{
  const executablePath=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE;
  // Custom executable is for restricted isolated test environments only.
  const browser=await chromium.launch(executablePath?{executablePath,headless:true,args:['--disable-gpu','--no-zygote','--single-process','--disable-software-rasterizer','--use-gl=disabled','--disable-features=Vulkan']}:{headless:true});
  const failures=[];
  try{
    const context=await browser.newContext({reducedMotion:'reduce'});
    const page=await context.newPage();
    page.on('pageerror',err=>failures.push(err.message));
    for(const width of [320,390,768,1440]){
      await page.setViewportSize({width,height:900});
      await page.goto(url.href,{waitUntil:'networkidle'});
      await page.getByText('API e banco disponíveis').waitFor();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true,'overflow '+width);
      await page.keyboard.press('Tab');
      assert.equal(await page.getByRole('button',{name:'Tema Dracula'}).evaluate(e=>e===document.activeElement),true);
      await page.keyboard.press('Enter');
      await page.getByRole('button',{name:'Tema claro'}).waitFor();
      assert.equal(await page.locator('[data-theme=dark]').count(),1);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),true);
      await page.getByRole('button',{name:'Confirmar'}).click();
      assert.equal(await page.getByRole('button',{name:/Confirmar/}).isDisabled(),true);
      await page.getByRole('button',{name:'Cancelar'}).click();
      assert.equal(await page.getByRole('button',{name:'Confirmar'}).isEnabled(),true);
      await page.getByLabel('Nome de exibição').fill('Teste');
      assert.equal(await page.getByLabel('Nome de exibição').inputValue(),'Teste');
      console.log('Chromium: '+width+'px light/Dracula, keyboard, loading, form, reflow OK');
    }
    assert.deepEqual(failures,[]);
  }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
