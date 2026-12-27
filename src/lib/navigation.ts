import {remember,recentHome} from './recent';
recentHome();
const menu=document.getElementById('menu')!;
const links=document.getElementById('nav-links')!;
function openMenu(active:boolean){
  links.classList.toggle('open',active);
  menu.setAttribute('aria-expanded',String(active));
  menu.textContent=active?'收起':'菜单';
}
menu.onclick=()=>openMenu(!links.classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){openMenu(false);menu.focus()}});
document.addEventListener('click',e=>{if(!menu.contains(e.target as Node))openMenu(false)});
const trail=document.getElementById('trail')!;
const key='marvel-guide:trail';
type Stop={href:string;title:string;top:number};
function openReview(){
  if(location.hash==='#after')document.querySelector<HTMLDetailsElement>('#after')?.setAttribute('open','');
}
openReview();
window.addEventListener('hashchange',openReview);
const base=new URL(document.querySelector<HTMLAnchorElement>('.brand')!.href);
function local(href:string){
  const u=new URL(href);
  return u.origin===base.origin&&u.pathname.startsWith(base.pathname);
}
let stops:Stop[]=[];
try{
  const stored:Stop[]=JSON.parse(sessionStorage.getItem(key)||'[]');
  stops=stored.filter(s=>local(s.href));
  const i=stops.findIndex(s=>s.href===location.href);
  if(i>=0){
    const top=stops[i].top;
    stops=stops.slice(0,i);
    if(top>0 && (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming)?.type==='navigate'){
      window.addEventListener('load',()=>requestAnimationFrame(()=>scrollTo({top,behavior:'instant'})));
    }
  }
}catch{}
if(location.pathname!==base.pathname && stops.length){
  trail.hidden=false;
  trail.append('探索路径');
  for(const s of stops.slice(-4)){
    const a=document.createElement('a');a.href=s.href;a.textContent=s.title;
    trail.append(a);
  }
  trail.scrollLeft=trail.scrollWidth;
}
document.addEventListener('click',e=>{
  const a=(e.target as Element)?.closest('a');
  if(!a||e.defaultPrevented||!local(a.href)||a.pathname===location.pathname||a.target==='_blank')return;
  const title=document.title.split(/ · |｜|（/)[0].trim();
  const item={href:location.href,title,top:scrollY};
  try{sessionStorage.setItem(key,JSON.stringify([...stops,item].slice(-12)))}catch{}
});

// 长页仅保存条目标识，切换防剧透时重新生成标题。
const entries=Array.from(document.querySelectorAll<HTMLElement>('article.entry,article.recap-event'));
if(!entries.length){
  remember();
  window.addEventListener('pageshow',()=>remember());
  window.addEventListener('pagehide',()=>remember());
  window.addEventListener('hashchange',()=>remember());
}
if(entries.length){
  const bookmark='marvel-guide:position:'+location.pathname;
  const nav=document.createElement('nav');
  nav.id='locator';nav.setAttribute('aria-label','阅读定位');
  const select=document.createElement('select');
  select.setAttribute('aria-label','跳到作品或事件');
  function titles(){
    select.replaceChildren(new Option('跳到作品或事件',''));
    entries.forEach((item,i)=>{
      const h=item.querySelector<HTMLElement>('h3');
      const text=h?.offsetHeight?h.innerText.split('（')[0]:'事件已隐藏';
      select.add(new Option((i+1)+' / '+entries.length+'　'+text,item.id));
    });
  }
  titles();
  window.addEventListener('shieldchange',titles);
  select.onchange=()=>{if(select.value)location.hash=select.value};
  nav.append(select);
  function showBookmark(){
    try{
      const last=localStorage.getItem(bookmark)||sessionStorage.getItem(bookmark);
      if(!last||!entries.some(el=>el.id===last))return;
      const a=nav.querySelector('a')||document.createElement('a');
      a.href='#'+last;
      a.textContent='上次读到';
      nav.append(a);
    }catch{}
  }
  showBookmark();
  // 移除深链锚点可能只触发同页导航，页面脚本不会重新运行。
  window.addEventListener('hashchange',()=>{if(!location.hash)showBookmark()});
  document.body.append(nav);
  let lastId='';
  remember();
  let scheduled=false;
  function update(){
    scheduled=false;
    const item=entries.filter(e=>e.getBoundingClientRect().top<=innerHeight*.45).at(-1);
    if(!item)return;
    if(document.activeElement!==select)select.value=item.id;
    if(lastId===item.id)return;
    lastId=item.id;
    try{sessionStorage.setItem(bookmark,item.id);localStorage.setItem(bookmark,item.id)}catch{}
    remember(item.id,entries.indexOf(item)+1);
  }
  window.addEventListener('scroll',()=>{if(!scheduled){requestAnimationFrame(update);scheduled=true}},{passive:true});
  update();
}
