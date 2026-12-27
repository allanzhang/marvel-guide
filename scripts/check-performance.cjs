// Run against a preview or Pages. No request interception or pre-warmed browser cache.
const assert = require('node:assert/strict');
const {chromium} = require('playwright-core');
const base = process.env.GUIDE_URL || 'http://127.0.0.1:4325/marvel-guide/';
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    for (const width of [390,1440]) {
      const page=await browser.newPage({viewport:{width,height:844},deviceScaleFactor:width===390?2:1});
      const requests=[];
      page.on('request',r=>requests.push(r.url()));
      await page.goto(base,{waitUntil:'domcontentloaded'});
      const duration=await page.evaluate(()=>{
        const start=performance.now();
        document.querySelector('#find').click();
        const input=document.querySelector('#finder input');
        input.value='钢铁侠';
        input.dispatchEvent(new Event('input'));
        const first=document.querySelector('.results a');
        if(!first?.href.includes('/characters/tony-stark'))throw Error('首次输入未同步返回托尼');
        document.querySelector('#finder').close();
        return performance.now()-start;
      });
      assert(!requests.some(url=>url.includes('/search.json')));
      assert(duration<250,'搜索响应耗时 '+duration+' ms');
      const hero=await page.locator('.marquee article:not([hidden]) img[data-guard]').evaluate(i=>i.currentSrc);
      assert(hero.includes(width===390?'-768.webp':'/backdrops/'),hero);
      const rail=page.locator('.rail img').first();
      await rail.evaluate(i=>i.scrollIntoView({block:'center',behavior:'instant'}));
      await page.waitForFunction(()=>document.querySelector('.rail img').naturalWidth>0);
      assert.match(await rail.getAttribute('src'),/thumbs\/\w+-300\.webp$/);
      await page.goto(base+'relationships/',{waitUntil:'domcontentloaded'});
      assert.match(await page.locator('#nodes a img').getAttribute('src'),/thumbs\/\w+-224\.webp$/);
      await page.locator('#films img').first().scrollIntoViewIfNeeded();
      await page.waitForFunction(()=>document.querySelector('#films img')?.naturalWidth>0);
      console.log(width,'search DOM',duration.toFixed(1),'ms, responsive hero, posters, node and deferred films passed');
      await page.close();
    }
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
