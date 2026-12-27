const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const context=await browser.newContext();
 const root=process.env.GUIDE_URL||'http://127.0.0.1:4325/marvel-guide/';
 const page=async()=>{
   const p=await context.newPage();
   p.setDefaultTimeout(4200);
   p.on('pageerror',e=>{console.error(e);process.exitCode=1});
   return p;
 };
 let p=await page();
 const go=s=>p.goto(root+s);
 const shot=async name=>{
   if(process.env.REVIEW_DIR)await p.screenshot({path:process.env.REVIEW_DIR+'/'+name+'.jpg',quality:92,animations:'disabled'});
 };
 const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url());
 try{
 for(const width of [390,1440,320,820]){
  const size={width,height:width>900?920:844};
  await p.setViewportSize(size);
  await go('');await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()});await p.reload();
  if(width===1440||width===390)await shot('P2-首页-'+width);
  await p.locator('.switches button').nth(1).click();
  assert.match(await p.innerText('.marquee article:visible h1'),/终局之战/);
  await p.keyboard.press('ArrowRight');assert.match(await p.innerText('.marquee article:visible h1'),/时间的尽头/);
  const original=await p.innerText('.people');
  await go('works/iron-man-1/');await p.click('[value=later]');
  await p.click('#watch-note button');assert.equal(await p.getAttribute('[value=later]','aria-pressed'),'false');
  await p.click('[value=later]');
  await go('works/endgame/');await p.click('[value=seen]');
  await go('');assert.match(await p.locator('.rail a').first().getAttribute('href'),/iron-man-1/);
  assert.equal(await p.locator('.rail a[href*="endgame"]').count(),0);
  assert.notEqual(await p.innerText('.people'),original);
  await p.click('#shield');assert(!await p.isVisible('.people'));await p.click('#shield');
  await go('timeline/');await p.selectOption('#locator select',{index:9});
  await p.waitForFunction(()=>localStorage.getItem('marvel-guide:position:'+location.pathname)===location.hash.slice(1));
  const hash=new URL(p.url()).hash;
  await p.close();p=await page();await p.setViewportSize(size);await go('');
  assert((await p.locator('#recent a').first().getAttribute('href')).endsWith(hash));
  await p.locator('#recent a').first().click();await p.waitForURL('**/timeline/'+hash);
  await go('');
  if(width===1440){
    await p.evaluate(()=>document.querySelector('#recent').scrollIntoView({block:'center',behavior:'instant'}));
    await shot('P2-个性化首页');
  }
  await p.locator('#recent button').click();assert(!await p.isVisible('#recent'));
  assert.match(await p.locator('.rail a').first().getAttribute('href'),/iron-man-1/);
  await go('plan/?target=avengers-doomsday&mode=standard');await p.click('#preferences summary');
  await p.click('[data-limit="180"]');await p.check('#films');await fit();
  assert.equal(await p.locator('#queue li').count(),1);
  assert.match(await p.innerText('#queue'),/神奇四侠/);
  await p.click('#deferred summary');assert.match(await p.innerText('#deferred'),/仅看电影/);
  await p.click('[data-limit="360"]');await p.selectOption('#memory','some');
  await p.locator('#revisit input').first().check();await fit();
  assert.match(await p.innerText('#queue'),/重温/);
  if(width===1440){
    await p.click('#deferred summary');
    await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
    await shot('P2-智能补课');
  }
  await p.reload();await p.click('#preferences summary');assert(await p.isChecked('#films'));
  assert.equal(await p.inputValue('#budget'),'360');
  await p.getByText('重温完成',{exact:true}).click();
  assert(!await p.isVisible('#queue button:text("重温完成")'));
  assert.equal(await p.evaluate(()=>localStorage.getItem('marvel-guide:watch:endgame')),'seen');
  await p.reload();await p.click('#preferences summary');
  assert(!await p.isVisible('#queue button:text("重温完成")'));
  assert.match(await p.innerText('#duration'),/看完还余 1 小时 4 分钟 · 已用 3 小时 1 分钟/);
  await p.click('#restart');assert(await p.isVisible('#queue button:text("重温完成")'));
  await p.click('#clear-prefs');
  await p.locator('#queue button').first().click();
  assert.match(await p.innerText('#watch-note'),/已标为看过/);await p.click('#watch-note button');
  assert.equal(await p.locator('#queue li').count(),7);
  await p.fill('#budget','15');await p.locator('#budget').press('Tab');assert.equal(await p.locator('#queue li').count(),0);
  assert.match(await p.innerText('#empty'),/没有能安排/);
  await go('works/?priority=recommended');await fit();
  for(const id of ['ant-man-3','deadpool-3','fantastic-four-1'])assert(await p.isVisible('[data-id="'+id+'"]'));
  await p.click('.priority-guide summary');assert.match(await p.innerText('.priority-guide'),/主线核心/);
  await go('concepts/');await fit();
  const count=await p.evaluate(async()=>{
    const images=[...document.querySelectorAll('.ccard img')];
    await Promise.all(images.map(i=>{i.loading='eager';return i.decode()}));
    return new Set(images.map(i=>i.src)).size;
  });
  assert.equal(count,52);
  if(width===1440)await shot('P2-概念库');
  console.log(width,'P2 passed');
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
