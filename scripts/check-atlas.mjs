import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {network,shortestPath,categories} from '../src/lib/network.mjs';
const read = name => JSON.parse(readFileSync(new URL('../content/'+name+'.json',import.meta.url)));
const people = read('characters');
const graph = network(people);
const works = new Map([...read('movies'),...read('series')].map(w=>[w.id,w]));
const {lanes,events}=read('branches');
const trackIds=new Set(lanes.map(l=>l[0]));
const eventIds=new Set();
assert.equal(trackIds.size,lanes.length);
for(const [id,title,work,tracks,cast,body] of events){
  assert(id && title && body && !eventIds.has(id),id);
  eventIds.add(id);
  assert(works.get(work)?.stills?.length,work);
  assert(tracks.length && new Set(tracks).size===tracks.length && tracks.every(t=>trackIds.has(t)),id);
  assert(cast.length && cast.every(c=>graph.has(c)),id);
}
for(const id of trackIds)assert(events.some(e=>e[3].includes(id)),id);
const notes=read('variants');
let total=0;
for(const [a,links] of graph){
  for(const [b,edge] of links){
    assert.equal(graph.get(b).get(a),edge);
    assert(categories(edge).length,a+' '+b);
    assert.deepEqual(shortestPath(graph,a,b),[a,b]);
    total++;
  }
}
const example=new Map([['a',new Map([['b',1],['c',1]])],['b',new Map([['c',1]])],['c',new Map([['d',1]])],['d',new Map()]]);
assert.deepEqual(shortestPath(example,'a','d'),['a','c','d']);
assert.deepEqual(shortestPath(example,'d','a'),[]);
console.log('交互图鉴校验通过，'+events.length+' 个事件，'+total/2+' 对关系。');

import {splitVersions,versions,originals} from '../src/lib/versions.mjs';
const nodes=splitVersions(people,notes);
const resolved=network(nodes);
assert.deepEqual(new Set(Object.keys(notes)),new Set([...Object.keys(originals),...versions.map(v=>v[0])]));
for(const [id,[event,note]] of Object.entries(notes))assert(resolved.has(id)&&eventIds.has(event)&&note,id);
for(const node of nodes.filter(p=>p.base)){
  assert.deepEqual(node.variant,notes[node.id]);
  assert.notEqual(node.variant[1],notes[node.base][1]);
  assert(node.works.includes(events.find(e=>e[0]===node.variant[0])[2]),node.id);
}
for(const [id,edges] of resolved){
  for(const edge of edges.values()){
    assert(edge.works.size,id);
    for(const key of edge.works)assert(works.has(key),key);
  }
}
assert(!resolved.get('loki').has('kang'));
assert(resolved.get('loki-2012').has('remains'));
assert(!resolved.get('reed-838').has('sue-storm'));
assert(shortestPath(resolved,'gambit','tony-stark').length);
for(const [i,[id,,,,,,flow]] of events.entries()){
  assert(flow.kind && flow.route,id);
  for(const key of [flow.previous,...flow.context||[]].filter(Boolean))
    assert(events.slice(0,i).some(e=>e[0]===key),id+' → '+key);
}
for(const p of people){
  const appearances=new Set([...p.movies,...p.series||[]]);
  for(const stage of p.characterArc.stages)assert(appearances.has(stage.work),p.id+' '+stage.work);
  for(const w of works.values())assert.equal(appearances.has(w.id),w.characters.includes(p.id),p.id+' '+w.id);
}
console.log('按版本拆分后共 '+resolved.size+' 个节点、'+[...resolved.values()].reduce((n,m)=>n+m.size,0)/2+' 对关系。');
for(const p of people)for(const s of p.characterArc.stages)if(s.node)assert(resolved.has(s.node),s.node);
for(const w of works.values())for(const s of w.aftermath?.characterStates||[])assert(w.characters.includes(s.id),w.id+' '+s.id);
