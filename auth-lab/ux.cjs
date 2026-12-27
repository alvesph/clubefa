const assert=require('node:assert/strict');
module.exports=async function ux(browser,base){
  const fallback=await browser.newContext({locale:'fr-FR',colorScheme:'no-preference'});
  try{
    const page=await fallback.newPage();
    await page.goto(base+'/entrar');
    await page.locator('html[lang=pt-BR] .auth-screen[data-theme=light]').waitFor();
    await page.emulateMedia({colorScheme:'dark'});
    await page.locator('.auth-screen[data-theme=dark]').waitFor();
    await page.evaluate(()=>localStorage.setItem('cf-theme','light'));
    await page.reload();
    await page.locator('.auth-screen[data-theme=light]').waitFor();
    console.log('PASS fallback, system change and explicit appearance');
  }finally{await fallback.close();}
  for(const [theme,locale] of [['light','pt-BR'],['dark','en-US']]){
    const context=await browser.newContext({locale:locale==='pt-BR'?'pt-PT':'en-GB',colorScheme:theme,reducedMotion:'reduce'});
    try{
      const page=await context.newPage();
      page.setDefaultTimeout(60000);
      async function shot(name){
        assert.equal(await page.locator('select,.cf-theme-toggle,.auth-tools').count(),0);
        await page.evaluate(()=>document.fonts.ready);
        for(const width of [320,390,768,1024,1440,1920]){
          await page.setViewportSize({width,height:850});
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
          if(width===390||width===1024)await page.screenshot({path:'/tmp/ux/'+theme+'-'+name+'-'+width+'.png',fullPage:true});
        }
      }
      await page.goto(base+'/entrar');
      await page.locator('button[type=submit]').waitFor();
      assert.equal(await page.locator('html').getAttribute('lang'),locale);
      await page.locator('[data-theme='+theme+']').waitFor();
      await shot('login');
      await page.goto(base+'/legal?view=terms');
      await page.locator('.cf-reading').waitFor();
      assert.equal(await page.locator('.cf-reading p').getAttribute('lang'),locale);
      await shot('terms');
      await page.goto(base+'/cadastro');
      await page.locator('section button').first().waitFor();
      await shot('start');
      const alternate=locale==='pt-BR'?'en-US':'pt-BR';
      const name=alternate==='en-US'?'English':'Português';
      const link=page.locator('footer').getByRole('link',{name,exact:true});
      await link.focus();
      await page.keyboard.press('Enter');
      await page.locator('html[lang="'+alternate+'"] .auth-brand').waitFor();
      await page.goto(base+'/legal?view=terms');
      await page.locator('.cf-reading p[lang="'+alternate+'"]').waitFor();
      await page.goto(base+'/cadastro');
      await page.locator('section button').first().click();
      await page.locator('button[type=submit]').click();
      await page.locator('#username').waitFor();
      assert.equal(new URL(page.url()).searchParams.get('ui_locales'),alternate);
      assert.ok((await page.locator('html').getAttribute('lang')).startsWith(alternate.slice(0,2)));
      assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
      await shot('idp');
      await page.locator('footer a[hreflang="'+locale+'"]').click();
      await page.locator('html[lang^="'+locale.slice(0,2)+'"] #username').waitFor();
      assert.equal(await page.locator('html').getAttribute('data-theme'),theme);
      console.log('PASS locale, layouts and OIDC',theme,alternate);
    }finally{await context.close();}
  }
};
