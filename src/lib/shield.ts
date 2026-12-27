import {readWatch} from './watch';
export function protectedMode(){return document.documentElement.hasAttribute('data-safe')}
export function unlocked(ids:string[]){
  return !protectedMode() || (ids.length>0 && ids.every(id=>readWatch(id)==='seen'));
}

const key='marvel-guide:shield';
const root=document.documentElement;
const toggle=document.getElementById('shield')!;
const note=document.getElementById('shield-note')!;
let timer:number;
function notify(text:string){
  note.textContent=text;
  note.hidden=false;
  clearTimeout(timer);
  timer=window.setTimeout(()=>note.hidden=true,4600);
}
function refresh(){
  toggle.setAttribute('aria-pressed',String(protectedMode()));
  toggle.title=protectedMode()?'关闭防剧透，显示全部剧情':'开启防剧透，隐藏未看作品的剧情';
  const cache=new Map<string,boolean>();
  for(const block of document.querySelectorAll<HTMLElement>('[data-guard]')){
    const needs=block.dataset.guard!;
    if(!cache.has(needs))cache.set(needs,unlocked(needs.split(' ').filter(Boolean)));
    block.toggleAttribute('data-clear',cache.get(needs));
    block.removeAttribute('data-peek');
    const b=block.querySelector<HTMLButtonElement>(':scope > .veil');
    if(b){
      b.textContent=(b.dataset.prompt||'含未看剧情')+' · 临时查看';
      b.setAttribute('aria-expanded','false');
    }
  }
  window.dispatchEvent(new Event('shieldchange'));
}
function load(){
  try{root.toggleAttribute('data-safe',localStorage.getItem(key)==='on')}catch{}
  refresh();
}
toggle.onclick=()=>{
  const on=!protectedMode();
  try{localStorage.setItem(key,on?'on':'off')}catch{
    notify('无法保存设置，仅本页生效。');
    root.toggleAttribute('data-safe',on);refresh();return;
  }
  root.toggleAttribute('data-safe',on);
  refresh();
  notify(on?'防剧透已开启。看过的作品自动解锁，片名、海报与人物名仍显示。':'防剧透已关闭，恢复全部内容。');
};
document.addEventListener('click',event=>{
  const b=(event.target as HTMLElement).closest<HTMLButtonElement>('button.veil');
  if(!b)return;
  const open=b.parentElement!.toggleAttribute('data-peek');
  b.textContent=open?'重新隐藏剧情':(b.dataset.prompt||'含未看剧情')+' · 临时查看';
  b.setAttribute('aria-expanded',String(open));
});
window.addEventListener('pageshow',load);
window.addEventListener('storage',e=>{if(!e.key||e.key===key||e.key.startsWith('marvel-guide:watch:'))load()});
window.addEventListener('watchchange',refresh);
load();
