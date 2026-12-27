// 与 check-browser.cjs 共用本地预览地址和 Playwright 环境。
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const notes = require('../content/variants.json');
const base = process.env.GUIDE_URL || 'http://127.0.0.1:4325/marvel-guide/';

(async () => {
  const { versions } = await import('../src/lib/versions.mjs');
  const browser = await chromium.launch({ channel:'chrome', headless:true });
  try {
    for (const width of [390, 1440]) {
      const context = await browser.newContext({ viewport:{ width, height:844 }, hasTouch:width===390 });
      const p = await context.newPage();
      p.setDefaultTimeout(5000);
      p.on('pageerror', e => { console.error(e); process.exitCode=1; });
      const go = path => p.goto(base+path);
      const shot = async (name,selector) => {
        if (!process.env.REVIEW_DIR || width!==390) return;
        await p.locator(selector).evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
        await p.screenshot({path:process.env.REVIEW_DIR+'/'+name+'.jpg',quality:90,animations:'disabled'});
      };
      await go('works/ant-man-3/');
      await p.click('#shield');
      await p.click('[value=seen]');
      await p.click('#after summary');
      const block = p.locator('#after [data-guard="loki"]');
      const veil = block.locator('.veil');
      const leak = /希尔维杀死了遗留之人/;
      assert.match(await veil.innerText(), /《洛基》/);
      assert.doesNotMatch(await p.innerText('body'), leak);
      assert.match(await p.innerText('#after'), /康议会/);
      await shot('跨片保护','#after');
      await veil.click();
      assert.match(await p.innerText('#after'), leak);
      await p.reload();
      await p.click('#after summary');
      assert.doesNotMatch(await p.innerText('body'), leak);

      const other = await context.newPage();
      await other.goto(base+'works/loki/');
      await other.click('[value=seen]');
      await block.locator('.guard-body span').first().waitFor({state:'visible'});
      assert.match(await p.innerText('#after'), leak);
      await other.click('#watch-note button');
      await veil.waitFor({state:'visible'});
      assert.doesNotMatch(await p.innerText('body'), leak);
      await other.close();
      await p.click('#shield');
      for (const [id,parent,label] of versions) {
        await go('relationships/?person='+id);
        const check = async key => {
          assert.equal(await p.inputValue('#center'),key);
          assert((await p.locator('#version p').first().innerText()).startsWith(notes[key][1]),key);
          assert((await p.locator('#version a').first().getAttribute('href')).endsWith('?event='+notes[key][0]),key);
        };
        await check(id);
        assert((await p.innerText('#direction')).includes(label),id);
        if(id==='reed-838') await shot('光照会里德','#version');
        await p.locator('#editions button').first().click();
        await check(parent);
        await p.goBack();
        await check(id);
      }
      await p.click('#shield');
      assert(!(await p.isVisible('#version')));
      await p.click('#shield');
      for (const [path,pattern] of [
        ['characters/groot/',/初代格鲁特的儿子/],
        ['characters/loki/',/主线洛基的最后一战/],
        ['works/spider-man-no-way-home/',/知道彼得·帕克就是蜘蛛侠/]
      ]) {
        await go(path);
        assert.match((await p.innerText('main')).replace(/\s/g,''),pattern);
      }
      console.log(width,'跨片保护、临时查看、刷新、跨标签页解锁与撤销、8 个版本直达切换和返回、剧情正文通过');
      await context.close();
    }
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
