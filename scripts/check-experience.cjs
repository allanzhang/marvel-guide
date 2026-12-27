const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    const p=await browser.newPage();
    p.setDefaultTimeout(4000);
    p.on('pageerror',e=>{console.error(e);process.exitCode=1});
    const go=path=>p.goto((process.env.GUIDE_URL||'http://127.0.0.1:4325/marvel-guide/')+path);
    const shot=async name=>{
      if(process.env.REVIEW_DIR)await p.screenshot({path:process.env.REVIEW_DIR+'/'+name+'.jpg',quality:90,animations:'disabled'});
    };
    for(const width of [390,1440,320,820,850,1024]){
      await p.setViewportSize({width,height:width>900?900:844});
      await go('');
      await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()});
      await p.reload();
      for(const path of ['','works/','timeline/','recap/','relationships/','plan/','faq/','multiverse/','characters/','concepts/']){
        await go(path);
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),width+' '+path);
        if(width===390||width===1440)await shot('P1-'+width+'-'+(path.split('/')[0]||'home'));
        if(!path)console.log(width,'rail',Math.round((await p.locator('.rail').first().boundingBox()).y));
        if(path==='plan/'){
          const b=await p.locator('#queue li').first().boundingBox();
          console.log(width,'first bottom',Math.round(b.y+b.height));
        }
      }
      if(width<1221)await p.click('#menu');
      await p.click('#nav-links a[href*="plan/"]');
      await p.click('[data-mode=full]');
      const total=await p.getAttribute('#progress','max');
      await p.locator('#queue button').first().click();
      await p.getByRole('button',{name:'复仇者联盟4：终局之战 标为看过',exact:true}).click();
      assert.equal(await p.getAttribute('#progress','max'),total);
      assert.match(await p.innerText('#count'),/已看 2 /);
      assert(await p.isVisible('#omitted'));
      await p.reload();
      assert.equal(await p.getAttribute('#progress','max'),total);
      await p.click('#find');
      await p.fill('#finder input','钢铁侠');
      await p.waitForSelector('.results a');
      assert((await p.locator('.results h3').count())>=2);
      await p.keyboard.press('Enter');
      await p.waitForURL(/characters\/tony-stark/);
      assert(await p.isVisible('#trail a'));
      await p.locator('#trail a').last().click();
      await p.waitForURL(/plan\/.*mode=full/);
      await go('relationships/?person=loki-2012');
      assert(await p.isVisible('[data-neighbor=remains]'));
      await p.selectOption('#center','loki');
      assert(!await p.isVisible('[data-neighbor=remains]'));
      await p.selectOption('#center','tony-stark');
      await p.locator('#expanders button').nth(0).click();
      await p.locator('#expanders button').nth(1).click();
      assert.equal(await p.locator('#fans section').count(),2);
      await p.selectOption('#target','gambit');
      assert((await p.locator('#pathway button').count())>1);
      if(await p.isVisible('#pathway summary'))await p.click('#pathway summary');
      await p.locator('#pathway button').first().click();
      assert(await p.isVisible('#pathway button+p'));
      if(width===1440)await shot('P1-跨人物路径');
      await p.click('#shield');
      assert.equal(await p.locator('#fans section').count(),0);
      await go('multiverse/?event=battleworld');
      assert(!await p.isVisible('#story-battleworld h2'));
      await go('works/avengers-doomsday/#after');
      assert(!await p.isVisible('#after summary'));
      await p.click('#shield');
      assert(await p.isVisible('#after p'));
      await go('multiverse/?event=heist');
      await p.locator('#story-heist .causes a').first().click();
      await p.waitForURL(/event=new-york/);
      for(const path of ['timeline/','recap/']){
        await go(path);
        const count=await p.locator('#locator option').count();
        assert.equal(count,path==='timeline/'?57:26);
        await p.selectOption('#locator select',{index:6});
        await p.waitForFunction(()=>window.scrollY>150);
        await p.waitForFunction(()=>sessionStorage.getItem('marvel-guide:position:'+location.pathname)===location.hash.slice(1));
        await go(path);
        await p.locator('#locator a').waitFor({state:'visible'});
      }
      console.log(width,'experience passed');
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
