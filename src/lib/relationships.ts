import {aliases,norm} from './search.mjs';
import { protectedMode,unlocked } from './shield';
import { network, shortestPath, categories } from './network.mjs';

import {splitVersions,originals} from './versions.mjs';
type Person = {terms:string[];world?:string;base?:string;variant?:{note:string;href:string};id:string;name:string;label:string;alias:string;portrait:string;href:string;works:string[]};
type Edge = {records:{from:string;type:string;text:string}[];works:Set<string>};
// Native lazy loading can still pull the entire filmography on a phone.
const filmImages=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(!isIntersecting || !target.isConnected)continue;
    const img=target as HTMLImageElement;
    img.src=img.dataset.poster!;
    filmImages.unobserve(img);
  }
},{rootMargin:'180px 0px'});
const el = (id:string) => document.getElementById(id)!;
const data = el('dataset').dataset;
const people:Person[] = splitVersions(JSON.parse(data.people!), JSON.parse(data.versions!));
const works:Record<string,{poster:string;label:string;href:string}> = JSON.parse(data.works!);
const byId = new Map(people.map(p=>[p.id,p]));
const complete:Map<string,Map<string,Edge>> = network(people);
let graph=complete;
let preview=false;
function limitGraph(){
  const limited=protectedMode()&&!preview;
  for(const option of document.querySelectorAll<HTMLOptionElement>('#center option,#target option')){
    const p=byId.get(option.value);
    if(!p)continue;
    option.hidden=limited&&!!p.base;
    if(originals[p.id])option.textContent=limited?p.label:p.label+' · '+originals[p.id];
  }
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
let page=0;
const expanded=new Set<string>();
const nameOf=(id:string)=>label(id)+(originals[id]&&graph===complete?' · '+originals[id]:'');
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
  img.decoding='async';
  img.fetchPriority=index===undefined?'high':'auto';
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
        el('relation').scrollIntoView({block:'center',behavior:'instant'});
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
  const editions=el('editions');
  editions.replaceChildren();
  const base=person(root).base||root;
  if(originals[base] && graph===complete){
    for(const p of people.filter(p=>p.id===base||p.base===base)){
      const button=document.createElement('button');
      button.textContent=p.id===base?originals[base]:p.world!;
      button.disabled=p.id===root;
      button.onclick=()=>{display(p.id,'',target.value);updateUrl()};
      editions.append(button);
    }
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
    text.textContent=variant.note+' 不同版本共用人物档案肖像。';
    version.append(link,text);
  }
  version.hidden=!version.childElementCount;
  const ids=edge?Array.from(edge.works):(graph===complete?person(root).works:[]);
  el('sources').hidden=!ids.length;
  filmImages.disconnect();
  el('films').replaceChildren(...ids.map(key=>{
    const a=document.createElement('a'),img=new Image();
    a.href=works[key].href;
    img.loading='lazy';
    img.fetchPriority='low';
    img.dataset.poster=works[key].poster;
    filmImages.observe(img);
    img.alt='';
    a.append(img,works[key].label+' ↗');
    return a;
  }));
}

function display(root:string, picked='', to='', filter='全部'){
  if(graph!==complete){
    root=person(root).base||root;
    if(to)to=person(to).base||to;
  }
  if(root!==center.dataset.last)expanded.clear();
  center.dataset.last=root;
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
  const matches=[...links.keys()].filter(id=>match(id,kind));
  route=target.value?shortestPath(graph,root,target.value):[];
  const choice=matches.includes(picked)?picked:route[1];
  const size=7;
  page=Math.max(0,Math.floor(matches.indexOf(choice)/size));
  const neighbors=matches.slice(page*size,page*size+size);
  const pages=el('ring-pages');
  pages.replaceChildren();
  pages.hidden=matches.length<=size;
  for(let i=0;i<matches.length;i+=size){
    const btn=document.createElement('button');
    btn.textContent=(i+1)+'–'+Math.min(matches.length,i+size)+' 位';
    btn.setAttribute('aria-pressed',String(page===i/size));
    btn.onclick=()=>{display(root,matches[i],to,kind);updateUrl()};
    pages.append(btn);
  }
  for(const id of expanded)if(!matches.includes(id))expanded.delete(id);
  function fans(){
    const controls=el('expanders'),panels=el('fans');
    controls.replaceChildren();panels.replaceChildren();
    for(const id of neighbors){
      const btn=document.createElement('button');
      btn.textContent=(expanded.has(id)?'− ':'＋ ')+label(id);
      btn.setAttribute('aria-expanded',String(expanded.has(id)));
      btn.onclick=()=>{if(expanded.has(id))expanded.delete(id);else expanded.add(id);fans()};
      controls.append(btn);
    }
    for(const id of expanded){
      const branch=document.createElement('section');
      const close=document.createElement('button');
      close.textContent=label(root)+' → '+label(id)+'　收起 ×';
      close.onclick=()=>{expanded.delete(id);fans()};
      branch.append(close);
      for(const [next,edge] of graph.get(id)!){
        if(next===root)continue;
        const button=document.createElement('button');
        const img=new Image();img.loading='lazy';img.src=person(next).portrait;img.alt='';
        button.append(img,label(next)+' · '+edge.records[0].type);
        button.onclick=()=>{display(id,next);updateUrl();el('orbit').scrollIntoView({block:'center'})};
        branch.append(button);
      }
      if(branch.childElementCount===1)branch.append('暂无更多可见关系');
      panels.append(branch);
    }
  }
  fans();
  el('count').textContent=nameOf(root)+' · '+matches.length+' 位关联人物';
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
  if(target.value){
    const caption=document.createElement('p');
    caption.textContent=route.length?'最短路径 · '+(route.length-1)+' 段关系，点击任一段查看依据':'当前收录的关系中找不到连接这两人的路径。';
    const compact = route.length>3;
    const segments = document.createElement('details');
    if(compact){
      const summary=document.createElement('summary');
      summary.textContent='最短路径 · '+(route.length-1)+' 段关系 · 查看依据';
      segments.append(summary);
      tray.append(segments);
    }else tray.append(caption);
    if(!route.length){
      const chips=document.createElement('div');
      chips.className='chips';
      for(const id of [root,target.value]){
        const link=document.createElement('a');
        link.href=person(id).href;
        link.textContent=label(id)+' · 人物档案 ↗';
        chips.append(link);
        if(graph===complete && person(id).works.length){
          const w=works[person(id).works[0]];
          const film=document.createElement('a');film.href=w.href;film.textContent=w.label+' ↗';
          chips.append(film);
        }
      }
      tray.append(chips);
    }
    route.slice(1).forEach((id,i)=>{
      const btn=document.createElement('button');
      const edge=graph.get(route[i])!.get(id)!;
      const photo=new Image();photo.loading='lazy';photo.src=person(route[i]).portrait;photo.alt='';
      const end=new Image();end.loading='lazy';end.src=person(id).portrait;end.alt='';
      const note=document.createElement('small');
      note.textContent=edge.records[0].type;
      btn.append(photo,nameOf(route[i]),note,end,nameOf(id));
      btn.setAttribute('aria-expanded','false');
      const explanation=document.createElement('p');
      explanation.hidden=true;
      explanation.textContent=edge.records[0].text+' · '+[...edge.works].map(w=>works[w].label).join('、');
      btn.onclick=()=>{explanation.hidden=!explanation.hidden;btn.setAttribute('aria-expanded',String(!explanation.hidden))};
      (compact?segments:tray).append(btn,explanation);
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
function choose(){
  display(center.value,'',target.value);updateUrl();
  if(matchMedia('(max-width:900px)').matches && el('nodes').querySelector('a')!.getBoundingClientRect().bottom>innerHeight)
    el('orbit').scrollIntoView({block:'center',behavior:'instant'});
}
center.onchange=target.onchange=choose;
const picker=el('picker') as HTMLDialogElement;
const query=picker.querySelector('input')!;
function results(){
  const term=norm(query.value);
  const matches=people.filter(p=>!(p.base&&graph!==complete)&&
    [p.id.replaceAll('-',' '),p.name,p.alias,p.label,p.world,...p.terms,...(aliases[p.base||p.id]||[])].some(s=>s&&norm(s).includes(term)));
  const list=el('matches');
  list.replaceChildren();
  for(const p of matches){
    const row=document.createElement('div'),name=document.createElement('span');
    name.textContent=p.label+(p.world?' · '+p.world:'');
    row.append(name);
    for(const select of [center,target]){
      const button=document.createElement('button');
      button.textContent=select===center?'设为中心':'查找联系';
      button.disabled=p.id===center.value;
      button.onclick=()=>{select.value=p.id;picker.close();choose()};
      row.append(button);
    }
    list.append(row);
  }
  if(!matches.length)list.textContent='没有匹配的人物，试试其他名字。';
}
query.oninput=results;
el('lookup').onclick=()=>{query.value='';results();picker.showModal()};
window.addEventListener('shieldchange',()=>picker.close());
focusButton.onclick=()=>{display(selected,center.value);updateUrl()};
el('reset').onclick=()=>{expanded.clear();display('tony-stark');updateUrl()};
el('show-graph').onclick=()=>{preview=!preview;limitGraph();restore()};
window.addEventListener('shieldchange',()=>{preview=false;limitGraph();restore()});
window.addEventListener('popstate',restore);
limitGraph();
restore();
