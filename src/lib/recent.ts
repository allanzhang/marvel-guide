type Visit={href:string,title:string,position?:number};
const base=new URL(document.querySelector<HTMLAnchorElement>('.brand')!.href);
const key='marvel-guide:recent';
function load():Visit[]{
  try{
    const items=JSON.parse(localStorage.getItem(key)||'[]');
    return items.filter((v:Visit)=>{
      const u=new URL(v.href);
      return u.origin===base.origin && u.pathname.startsWith(base.pathname) && typeof v.title==='string';
    }).slice(0,8);
  }catch{return []}
}
export function remember(id?:string,position?:number){
  if(location.pathname===base.pathname)return;
  const current=new URL(location.href);
  // 只保留站内筛选与阅读锚点，不保存外部传入的任意查询参数。
  const allowed=['target','mode','person','with','to','kind','lane','event','era','type','priority','watch','group','category'];
  for(const k of [...current.searchParams.keys()])if(!allowed.includes(k))current.searchParams.delete(k);
  const section=current.pathname.replace(/\/$/,'').split('/').at(-1);
  const long=section==='timeline'||section==='recap';
  const items=load();
  const same=(v:Visit)=>new URL(v.href).pathname===current.pathname;
  if(long&&!id&&items.some(same))return;
  if(!long&&items[0]?.href===current.href)return;
  if(id)current.hash=id;
  const title=document.title.split(/ · |｜|（/)[0].trim();
  const visit={href:current.href,title,position};
  try{localStorage.setItem(key,JSON.stringify([visit,...items.filter(v=>!same(v))].slice(0,8)))}catch{}
}
export function recentHome(){
  const container=document.getElementById('recent');
  if(!container)return;
  const list=container.querySelector('nav')!;
  function update(){
    const items=load();
    container!.hidden=!items.length;
    list.replaceChildren();
    for(const [i,item] of items.entries()){
      const a=document.createElement('a');
      a.href=item.href;
      a.textContent=(i===0?'继续阅读 · ':'')+item.title+(item.position?' · 第 '+item.position+' 项':'');
      list.append(a);
    }
  }
  container.querySelector('button')!.onclick=()=>{
    try{
      localStorage.removeItem(key);
      for(const store of [sessionStorage,localStorage]){
        for(const k of Object.keys(store))if(k.startsWith('marvel-guide:position:'))store.removeItem(k);
      }
      sessionStorage.removeItem('marvel-guide:trail');
      update();
    }catch{}
  };
  window.addEventListener('pageshow',update);
  window.addEventListener('storage',update);
  update();
}
