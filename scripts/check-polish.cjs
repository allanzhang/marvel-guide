const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const base=process.env.GUIDE_URL||'http://127.0.0.1:4325/marvel-guide/';
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try{
    for(const width of [390,320,1440]){
      const p=await browser.newPage({viewport:{width,height:844},hasTouch:width<500,isMobile:width<500});
      p.setDefaultTimeout(5000);
      p.on('pageerror',e=>{console.error(e);process.exitCode=1});
      const go=s=>p.goto(base+s);
      const shot=async (name,selector)=>{
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        if(!process.env.REVIEW_DIR||width!==390)return;
        await p.locator(selector).evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center'}));
        await p.screenshot({path:process.env.REVIEW_DIR+'/'+name+'.jpg',quality:92,animations:'disabled'});
      };
      await go('plan/?target=avengers-doomsday&mode=short');
      await p.click('#preferences summary');
      await p.click('[data-limit="120"]');
      await p.check('#films');
      await p.click('#preferences summary');
      await p.selectOption('#goal','loki');
      await p.reload();
      assert.match(await p.innerText('#conditions'),/沿用.*|上次/);
      assert.match(await p.innerText('#empty'),/终局之战.*超出 1 小时 1 分钟/);
      assert.doesNotMatch(await p.innerText('#empty'),/排除.*剧集/);
      await shot('跨目标限制','#conditions');
      await shot('未安排原因','#empty');
      await p.click('#relax');
      assert.equal(await p.locator('#queue li').count(),1);
      assert(!(await p.isVisible('#conditions')));
      await p.reload();
      assert.equal(await p.inputValue('#budget'),'');
      assert(!(await p.isChecked('#films')));
      await p.selectOption('#goal','avengers-doomsday');
      await p.click('#preferences summary');
      await p.check('#films');
      await p.click('#active-filters button');
      assert.equal(await p.locator('#queue li').count(),3);
      await go('characters/loki/');
      assert.equal(await p.locator('.history li').count(),5);
      assert.equal(await p.locator('.history .branch').count(),1);
      assert.match(await p.getAttribute('.history .branch','href'),/person=loki-2012/);
      await shot('洛基经历','.history');
      await p.click('#shield');
      assert(!(await p.isVisible('.history')));
      await p.click('#shield');
      await p.click('.history .branch');
      await p.waitForURL(/person=loki-2012/);
      assert.equal(await p.inputValue('#center'),'loki-2012');
      for(const route of ['characters/tony-stark/','works/avengers-doomsday/','works/loki/','concepts/space-stone/','plan/','']){
        await go(route);
        const href=await p.getAttribute('meta[property="og:image"]','content');
        const img=await p.request.get(new URL(base).origin+new URL(href).pathname);
        assert.equal(img.status(),200);
        assert.match(img.headers()['content-type'],/image\/jpeg/);
        if(route)assert(await p.isVisible('.crumbs'));
        assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route);
      }
      console.log(width,'筛选继承、清除、版本跳转、防剧透、面包屑与分享图片通过');
      await p.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
