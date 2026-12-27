const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const base=process.env.GUIDE_URL||'http://127.0.0.1:4325/marvel-guide/';
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    for(const path of ['','timeline/']){
      const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
      await p.goto(base+path);
      await p.waitForTimeout(500);
      const stats=await p.evaluate(()=>{
        const entries=performance.getEntriesByType('resource');
        return {images:entries.filter(r=>r.initiatorType==='img').length,
          kib:Math.round([...entries,...performance.getEntriesByType('navigation')].reduce((a,r)=>a+r.transferSize,0)/1024)};
      });
      console.log(path||'home',stats);
      assert(stats.kib>0&&stats.kib<=(path?2048:1536));
      if(path){
        await p.goto(base+'timeline/#thor-2');
        await p.waitForFunction(()=>document.querySelector('#thor-2 img')?.naturalWidth>0);
        await p.waitForFunction(()=>Math.abs(document.querySelector('#thor-2').getBoundingClientRect().top)<300);
      }else{
        const c=await p.context().newCDPSession(p);
        for(let x=345;x>=65;x-=28)await c.send('Input.dispatchTouchEvent',{type:x===345?'touchStart':'touchMove',touchPoints:[{x,y:255}]});
        await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        await p.waitForFunction(()=>document.querySelector('.marquee article:not([hidden]) h1').innerText==='终局之战');
        await p.waitForFunction(()=>document.querySelector('.marquee article:not([hidden]) img[data-guard]').naturalWidth>0);
      }
      await p.close();
    }
    for(const width of [390,320,1440]){
      const p=await browser.newPage({viewport:{width,height:844},isMobile:width<500,hasTouch:width<500});
      p.setDefaultTimeout(5000);
      p.on('pageerror',e=>{console.error(e);process.exitCode=1});
      const go=s=>p.goto(base+s);
      const shot=async name=>{
        if(process.env.REVIEW_DIR&&width===390)await p.screenshot({path:process.env.REVIEW_DIR+'/'+name+'.jpg',quality:90,animations:'disabled'});
      };
      await go('works/');
      const title=await p.locator('.wks-card__title').first().boundingBox();
      console.log(width,'title bottom',Math.round(title.y+title.height));
      assert(title.y+title.height<844);
      await shot('作品图鉴');
      await p.click('#more-filters');await p.selectOption('[name=priority]','recommended');
      await p.click('#more-filters');assert.match(await p.innerText('#more-filters'),/背景推荐/);
      await p.click('.filter-bar [type=reset]');
      await go('relationships/?person=tony-stark&to=gambit');
      const center=await p.locator('#nodes a').boundingBox();
      console.log(width,'center bottom',Math.round(center.y+center.height));
      assert(center.y+center.height<844);
      await shot('关系图谱');
      await p.click('#lookup');await p.fill('#picker input','美队');
      await p.locator('#matches button').first().click();
      assert.equal(await p.inputValue('#center'),'steve-rogers');
      await go('works/avengers-doomsday/');await p.click('#shield');
      await p.click('#before summary');
      assert(await p.isVisible('#before h3'));assert(!(await p.isVisible('#after')));
      await p.locator('#before').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await shot('观前指南');
      await p.click('button[data-prompt="剧照与宣传图已隐藏"]');
      assert(await p.isVisible('.wd-stills'));assert(!(await p.isVisible('.wd-cast')));assert(!(await p.isVisible('#after')));
      await go('');await p.click('#find');await p.waitForSelector('.results a');
      for(const [key,url] of [['斗界','event=battleworld'],['Battleworld','event=battleworld'],['地球838','event=838'],['复联5结局','/#after']]){
        await p.fill('#finder input',key);
        assert(await p.isVisible('.results a[href*="'+url+'"]'),key);
        assert.doesNotMatch(await p.innerText('.results'),/斗界出现|光照会里德/);
      }
      await p.keyboard.press('Escape');await p.click('#shield');
      await go('plan/?target=avengers-doomsday&mode=short');
      assert.match(await p.innerText('[data-mode=short]'),/15小时11分钟/);
      await shot('补课路线');
      await p.click('#preferences summary');await p.click('[data-limit="180"]');await p.check('#films');
      assert.equal(await p.locator('#queue li').count(),1);
      await p.click('#queue button');assert.match(await p.innerText('#duration'),/本次已完成/);
      await p.reload();assert.match(await p.innerText('#empty'),/还剩 2 部/);
      await shot('本次完成');
      await p.click('#next-session');await p.click('[data-limit="360"]');
      assert(await p.isVisible('#queue button'));
      await p.evaluate(()=>localStorage.clear());
      await go('works/iron-man-1/');await p.click('[value=seen]');await go('');
      assert.match(await p.locator('.rail a').first().getAttribute('href'),/iron-man-2/);
      assert.equal(await p.locator('.rail a[href*="endgame"]').count(),0);
      await p.evaluate(()=>localStorage.clear());
      await go('works/avengers-doomsday/');await p.click('[value=seen]');await go('');
      assert(await p.isVisible('#post-film'));
      assert.match(await p.getAttribute('.marquee [data-plan]','href'),/#after$/);
      await p.locator('#post-film').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
      await shot('观后探索');
      await p.click('#post-film a[href*="#after"]');
      await p.waitForSelector('#after[open]');
      assert.match(await p.innerText('#after'),/游牧者/);
      console.log(width,'launch paths passed');
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
