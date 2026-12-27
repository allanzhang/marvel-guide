import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {plan} from '../src/lib/prep.mjs';
const read=name=>JSON.parse(readFileSync(new URL('../content/'+name+'.json',import.meta.url)));
const rules=read('prep');
const all=[...read('movies'),...read('series')];
const released=new Set(all.filter(w=>w.releaseStatus!=='upcoming').map(w=>w.id));
assert.deepEqual(new Set(Object.keys(rules)),new Set(all.map(w=>w.id)));
for(const {id} of all){
  const direct=rules[id].join(' ').split(' ').filter(Boolean);
  assert(direct.every(w=>released.has(w)),id);
  assert.equal(direct.length,new Set(direct).size);
  for(const mode of ['short','standard','full']){
    const steps=plan(rules,id,mode,new Set());
    assert(!steps.some(s=>s.id===id));
    assert.equal(steps.length,new Set(steps.map(s=>s.id)).size);
    assert(plan(rules,id,mode,released).every(s=>s.seen));
  }
}
const todo=plan(rules,'avengers-doomsday','short',new Set(['endgame'])).filter(s=>!s.seen);
assert.deepEqual(todo.map(s=>s.id),['loki','fantastic-four-1']);
assert(!plan(rules,'loki','full',new Set(['endgame'])).some(s=>s.id==='infinity-war'));
console.log('补课路线校验通过，覆盖 '+all.length+' 个目标的三档路线。');

import {schedule} from '../src/lib/prep.mjs';
import {priorityMeta} from '../src/lib/priorities.mjs';
const minutes=read('minutes');
const series=new Set(read('series').map(w=>w.id));
assert.deepEqual(new Set(Object.keys(minutes)),released);
let count=0;
for(const w of all){
  if(released.has(w.id)){
    assert(Number.isInteger(minutes[w.id])&&minutes[w.id]>0,w.id);
    assert(priorityMeta[w.watchPriority]&&w.skipImpact,w.id);
  }
  for(const mode of ['short','standard','full']){
    const steps=plan(rules,w.id,mode,new Set());
    const review=new Set(steps.filter((_,i)=>i%2===0).map(s=>s.id));
    for(const budget of [15,120,180,360,720,Infinity])for(const films of [true,false]){
      const pool=steps.map(s=>({...s,seen:review.has(s.id)}));
      const {queue,duration,reasons}=schedule(pool,w.id,minutes,series,{budget,films,review});
      assert(duration<=budget && duration===queue.reduce((n,s)=>n+minutes[s.id],0));
      assert(!films||queue.every(s=>!series.has(s.id)));
      assert.deepEqual(queue,pool.filter(s=>!reasons.has(s.id)));
      assert.deepEqual(schedule(pool,w.id,minutes,series).queue,pool.filter(s=>!s.seen));
      count++;
    }
  }
}
console.log('时长、预算、重温与电影筛选校验通过，共 '+count+' 组。');
