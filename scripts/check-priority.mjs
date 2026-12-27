// 构建后的搜索索引与剧情数据回归。避免只验证源 JSON、漏掉页面映射问题。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { search } from '../src/lib/search.mjs';

const read = file => JSON.parse(readFileSync(file,'utf8'));
const pool = read('dist/search.json');
for (const [q, path] of Object.entries({
  '复联４':'works/endgame','复联 5':'works/avengers-doomsday','美队':'characters/steve-rogers',
  '蜘蛛侠3':'works/spider-man-no-way-home','钢铁侠':'characters/tony-stark',
  'X战警':'concepts/mutants','时间线':'timeline','奇异博士2':'works/doctor-strange-2'
})) assert(search(pool,q)[0]?.href.replace(/\/$/,'').endsWith('/'+path), q);

const index = rows => Object.fromEntries(rows.map(x=>[x.id,x]));
const works = index([...read('content/movies.json'),...read('content/series.json')]);
const people = index(read('content/characters.json'));
for (const w of Object.values(works)) {
  assert(w.releaseLabel && w.yearLabel,w.id);
  for (const id of w.aftermath?.setupWorks || []) assert(works[id] && id!==w.id,id);
}
for (const id of ['guardians-1','age-of-ultron']) {
  assert(works[id].aftermath.setupWorks.includes('infinity-war'));
  const html=readFileSync('dist/works/'+id+'/index.html','utf8');
  assert.match(html,/wd-aftermath[^]*?data-guard="[^"]*infinity-war/);
}
assert.deepEqual(read('content/faq.json').questions.find(q=>q.id==='loki-throne').relatedWorks,['loki']);
assert.match(works['agent-carter'].yearLabel,/1946/);
assert.match(works.wandavision.yearLabel,/2023/);
assert.match(works['fantastic-four-1'].yearLabel,/828/);
assert.match(works['captain-america-4'].summary,/艾德曼合金/);
assert.match(works['the-marvels'].summary,/成年宇航员莫妮卡/);
assert.match(works.thunderbolts.keyTakeaways.join(''),/虚无.*新复仇者/);
assert.doesNotMatch(JSON.stringify([works['ant-man-3'],works.loki,read('content/concepts.json')]),/康议会和秘密战争预计成为未来主线|时代的核心反派|为量子狂潮和秘密战争铺路/);
const team=works['avengers-doomsday'].characters;
assert.equal(team.length,new Set(team).size);
assert(team.length>=31);
for (const id of team) assert(people[id].movies.includes('avengers-doomsday'),id);
for (const id of ['charles-xavier','magneto','bob-reynolds','johnny-storm','ben-grimm','shuri','namor','steve-rogers']) assert(team.includes(id),id);
console.log('搜索排序、跨作品剧透依赖、剧情时间与人物关联校验通过。');
