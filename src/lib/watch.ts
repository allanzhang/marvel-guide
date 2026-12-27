export const watchLabels = { later:'想看', seen:'看过', none:'' };
export type State = keyof typeof watchLabels;
const key = (id:string) => 'marvel-guide:watch:'+id;
export function readWatch(id:string):State {
  try {
    const value=localStorage.getItem(key(id));
    if(value==='seen:later')return 'seen';
    if(value==='later'||value==='seen')return value;
  } catch { /* 浏览器禁止存储时仍可阅读 */ }
  return 'none';
}
export function writeWatch(id:string,value:State){
  // 用同一个键原子保存原状态，兼容旧版 later / seen 记录。
  const old=localStorage.getItem(key(id));
  if(value==='none' && old!=='seen:later')localStorage.removeItem(key(id));
  else if(value==='none')localStorage.setItem(key(id),'later');
  else if(value==='seen' && (old==='later'||old==='seen:later'))localStorage.setItem(key(id),'seen:later');
  else localStorage.setItem(key(id),value);
  window.dispatchEvent(new Event('watchchange'));
}

// 撤销只恢复这次操作前的原值。如果另一个标签页已经改变记录，则保留新值。
export function markWithFeedback(id:string,state:State,title:string){
  const before=localStorage.getItem(key(id));
  writeWatch(id,state);
  const after=localStorage.getItem(key(id));
  const note=document.getElementById('watch-note')!;
  const undo=document.createElement('button');
  undo.textContent='撤销';
  undo.onclick=()=>{
    try{
      if(localStorage.getItem(key(id))!==after){note.textContent='记录已在其他页面变更，保留最新状态';return}
      if(before===null)localStorage.removeItem(key(id));else localStorage.setItem(key(id),before);
      window.dispatchEvent(new Event('watchchange'));
      note.textContent='已撤销 · '+title;
    }catch{note.textContent='浏览器不允许保存，撤销失败'}
  };
  const current=readWatch(id);
  note.replaceChildren('《'+title+'》'+(current==='none'?'已取消标记':current==='later'?'已加入想看':'已标为看过'),undo);
  note.hidden=false;
  clearTimeout(timer);
  timer=window.setTimeout(()=>{if(note.contains(undo))note.hidden=true},6500);
}
let timer:number;
