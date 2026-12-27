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
