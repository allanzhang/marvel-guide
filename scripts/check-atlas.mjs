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
for(const [id,[event,note]] of Object.entries(read('variants')))assert(graph.has(id)&&eventIds.has(event)&&note,id);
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
