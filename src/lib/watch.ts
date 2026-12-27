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
