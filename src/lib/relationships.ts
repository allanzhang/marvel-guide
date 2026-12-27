import { protectedMode,unlocked } from './shield';
import { network, shortestPath, categories } from './network.mjs';

type Person = {variant?:{note:string;href:string};id:string;name:string;label:string;alias:string;portrait:string;href:string;works:string[]};
type Edge = {records:{from:string;type:string;text:string}[];works:Set<string>};
const el = (id:string) => document.getElementById(id)!;
const data = el('dataset').dataset;
const people:Person[] = JSON.parse(data.people!);
const works:Record<string,{poster:string;label:string;href:string}> = JSON.parse(data.works!);
const byId = new Map(people.map(p=>[p.id,p]));
const complete:Map<string,Map<string,Edge>> = network(people);
let graph=complete;
let preview=false;
function limitGraph(){
  const limited=protectedMode()&&!preview;
  graph=limited?new Map([...complete].map(([id,edges])=>[id,new Map([...edges].filter(([,edge])=>unlocked([...edge.works])))])):complete;
  el('show-graph').textContent=preview?'恢复防剧透':'临时查看完整图谱';
}
const center = el('center') as HTMLSelectElement;
const target = el('target') as HTMLSelectElement;
const person = (id:string) => byId.get(id)!;
const label = (id:string) => person(id).label;
const tray = el('pathway');
const focusButton = el('refocus') as HTMLButtonElement;
const other = el('other') as HTMLAnchorElement;
const kinds=Array.from(document.querySelectorAll<HTMLButtonElement>('[data-kind]'));
let kind='全部';
let selected = '';
let route:string[] = [];

function updateUrl(){
  const url=new URL(location.href);
  for (const [key,v] of Object.entries({person:center.value,with:selected,to:target.value})) {
    if(v)url.searchParams.set(key,v);
    else url.searchParams.delete(key);
  }
  if(kind==='全部')url.searchParams.delete('kind');else url.searchParams.set('kind',kind);
  history.pushState(null,'',url);
}

function avatar(id:string, index?:number){
  const p=person(id);
  const node=document.createElement(index===undefined?'a':'button');
  node.className='node';
  const img=new Image();
  img.src=p.portrait;
  img.alt='';
  const text=document.createElement('span');
  text.textContent=p.label;
  node.append(img,text);
  node.title=p.name;
  if(node instanceof HTMLAnchorElement)node.href=p.href;
  else {
    node.dataset.neighbor=id;
    node.setAttribute('aria-label','查看与'+p.name+'的关系');
    node.onclick=()=>{
      select(id);
      updateUrl();
      if(matchMedia('(max-width:900px)').matches && el('relation').getBoundingClientRect().bottom>innerHeight)
        el('orbit').scrollIntoView({block:'start',behavior:'instant'});
    };
  }
  return node;
}

function select(id:string){
  const root=center.value;
  const edge=graph.get(root)!.get(id);
  selected=edge?id:'';
  document.querySelectorAll<HTMLElement>('[data-neighbor]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.neighbor===selected)));
  document.querySelectorAll('#edges line').forEach(n=>n.classList.toggle('on',n.getAttribute('data-id')===selected));
  const record=edge?.records.find(r=>r.from===root)||edge?.records[0];
  el('direction').textContent=record?person(record.from).name+' → '+person(record.from===root?id:root).name:person(root).name;
  el('relation').textContent=record?.type||(graph!==complete?'暂无可见关系':'暂无已收录关系');
  el('note').textContent=record?.text||(graph!==complete?'看过关联作品后会自动解锁，也可以临时查看完整图谱。':'目前没有与其他已收录人物的直接关系。可以先从以下作品了解这个角色。');
  focusButton.hidden=other.hidden=!edge;
  if(edge){
    focusButton.textContent='以'+label(id)+'为中心';
    other.href=person(id).href;
  }
  const version=el('version');
  version.replaceChildren();
  for (const key of [root,selected]) {
    if(graph!==complete || !key || !person(key).variant)continue;
    const variant=person(key).variant!;
    const text=document.createElement('p'),link=document.createElement('a');
    link.href=variant.href;
    link.className='gold';
    link.textContent=label(key)+' · 版本辨析 ↗';
    text.textContent=variant.note;
    version.append(link,text);
  }
  version.hidden=!version.childElementCount;
  const ids=edge?Array.from(edge.works):(graph===complete?person(root).works:[]);
  el('sources').hidden=!ids.length;
  el('films').replaceChildren(...ids.map(key=>{
    const a=document.createElement('a'),img=new Image();
    a.href=works[key].href;
    img.src=works[key].poster;
    img.alt='';
    a.append(img,works[key].label+' ↗');
    return a;
  }));
}

function display(root:string, picked='', to='', filter='全部'){
  center.value=root;
  target.value=to===root?'':to;
  for(const option of target.options)option.disabled=option.value===root;
  const links=graph.get(root)!;
  const match=(id:string,k:string)=>k==='全部'||categories(links.get(id)).includes(k);
  kind=[...links.keys()].some(id=>match(id,filter)) ? filter : '全部';
  for(const b of kinds){
    b.disabled=b.dataset.kind!=='全部'&&![...links.keys()].some(id=>match(id,b.dataset.kind!));
    b.setAttribute('aria-pressed',String(b.dataset.kind===kind));
  }
  const neighbors=[...links.keys()].filter(id=>match(id,kind));
  el('count').textContent=label(root)+' · '+neighbors.length+' 位关联人物';
  (el('profile') as HTMLAnchorElement).href=person(root).href;
  el('nodes').replaceChildren(avatar(root));
  el('edges').replaceChildren();
  neighbors.forEach((id,i)=>{
    const theta=2*Math.PI*i/neighbors.length-Math.PI/2;
    const x=50+37*Math.cos(theta),y=50+37*Math.sin(theta);
    const node=avatar(id,i);
    node.style.left=x+'%';
    node.style.top=y+'%';
    el('nodes').append(node);
    const line=document.createElementNS('http://www.w3.org/2000/svg','line');
    for(const [key,value] of Object.entries({x1:50,y1:50,x2:x,y2:y,'data-id':id}))line.setAttribute(key,String(value));
    el('edges').append(line);
  });
  tray.hidden=!target.value;
  tray.replaceChildren();
  route=target.value?shortestPath(graph,root,target.value):[];
  if(target.value){
    const caption=document.createElement('p');
    caption.textContent=route.length?'最短路径 · '+(route.length-1)+' 段关系，点击任一段查看依据':'当前收录的关系中找不到连接这两人的路径。';
    tray.append(caption);
    route.slice(1).forEach((id,i)=>{
      const btn=document.createElement('button');
      btn.textContent=label(route[i])+' → '+label(id);
      btn.onclick=()=>{display(route[i],id);updateUrl()};
      tray.append(btn);
    });
  }
  select(neighbors.includes(picked)?picked:((neighbors.includes(route[1])&&route[1])||neighbors[0]||''));
}
function restore(){
  const params=new URLSearchParams(location.search);
  const from=params.get('person')||'', to=params.get('to')||'';
  display(byId.has(from)?from:'tony-stark',params.get('with')||'',byId.has(to)?to:'',params.get('kind')||'全部');
}
kinds.forEach(b=>b.onclick=()=>{display(center.value,selected,'',b.dataset.kind);updateUrl()});
center.onchange=()=>{display(center.value,'',target.value);updateUrl()};
target.onchange=()=>{display(center.value,'',target.value);updateUrl()};
focusButton.onclick=()=>{display(selected,center.value);updateUrl()};
el('reset').onclick=()=>{display('tony-stark');updateUrl()};
el('show-graph').onclick=()=>{preview=!preview;limitGraph();restore()};
window.addEventListener('shieldchange',()=>{preview=false;limitGraph();restore()});
window.addEventListener('popstate',restore);
limitGraph();
restore();
