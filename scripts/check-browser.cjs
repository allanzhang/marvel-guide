const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const page=await browser.newPage({deviceScaleFactor:0.7});
page.setDefaultTimeout(2800);
page.on('pageerror',err=>{console.error(err);process.exitCode=1});
page.on('response',r=>{if(r.status()>=400)console.error('HTTP',r.status(),r.url())});
const base=process.env.GUIDE_URL || 'http://127.0.0.1:4325/marvel-guide/';
const go=async path=>{await page.goto(base+path);await page.waitForLoadState('load')};
const visible=async(sel,state=true)=>assert.equal(await page.isVisible(sel),state,sel+' '+page.url());
// 图鉴和图谱必须复用同一张造型照和同一个角色短名。
await go('characters/');
const wall=await page.locator('.card[data-entry]').evaluateAll(cards=>Object.fromEntries(cards.map(card=>[
  card.href.split('/').filter(Boolean).at(-1),
  [card.querySelector('img').getAttribute('src'),card.querySelector('h3').textContent]
])));
await go('relationships/');
const people=JSON.parse(await page.getAttribute('#dataset','data-people'));
assert.equal(Object.keys(wall).length,people.length);
for(const p of people)assert.deepEqual(wall[p.id],[p.portrait,p.label],p.id);
for (const width of [390,1440]){
 await page.setViewportSize({width,height:900});
 await go(''); await page.evaluate(()=>localStorage.clear());await page.reload();
 await page.click('#find'); await page.waitForSelector('.results a');
 for(const [q,id] of Object.entries({'复联4':'endgame','复联 ５':'avengers-doomsday','钢铁侠':'tony-stark','美队':'steve-rogers','蜘蛛侠3':'spider-man-no-way-home','时间线':'timeline','X战警':'mutants'})){
  await page.fill('#finder input',q);
  assert((await page.locator('.results a').first().getAttribute('href')).includes('/'+id),q)
 }
 await page.keyboard.press('Escape');
 await go('works/iron-man-1/');await page.click('[value=later]');
 await go('plan/?target=iron-man-2&mode=short');await page.click('#queue button');
 await page.reload();await page.click('#done summary');await page.click('#done button');
 await go('works/iron-man-1/');assert.equal(await page.getAttribute('[value=later]','aria-pressed'),'true');
 await page.click('#shield');
 for(const [id,leak] of [['guardians-1','沃米尔牺牲'],['age-of-ultron','旺达失去幻视']]){
  await go('works/'+id+'/');await page.click('[value=seen]');await page.click('.wd-aftermath summary');
  assert(!(await page.innerText('body')).includes(leak));await visible('.wd-body');await visible('.wd-reviews',false);
  await page.click('.wd-aftermath .veil');assert((await page.innerText('body')).includes(leak));
  await page.reload();await page.click('.wd-aftermath summary');assert(!(await page.innerText('body')).includes(leak));
 }
 await go('works/infinity-war/');await page.click('[value=seen]');
 await go('works/guardians-1/');await page.click('.wd-aftermath summary');assert((await page.innerText('body')).includes('沃米尔牺牲'));
 await go('works/loki/');await page.click('[value=seen]');
 await go('faq/');await visible('#loki-throne h3');
 await go('characters/loki/');await visible('.pd-hero__tag.only-safe');await visible('.pd-body',false);
 await page.click('#shield');
 await go('timeline/');assert((await page.innerText('#agent-carter .entry__year')).includes('1946'));await visible('.parallel-heading');
 for(const id of ['avengers-doomsday','thunderbolts','captain-america-4','the-marvels','fantastic-four-1','loki','agent-carter']){
  await go('works/'+id+'/');assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id);
  if(id==='avengers-doomsday')assert.equal(await page.locator('.wd-cast__grid a.cast').count(),31);
 }
 console.log(width,'priority passed');
}
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
