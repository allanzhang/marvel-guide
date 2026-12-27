export const watchLabels = { later:'想看', seen:'看过', none:'' };
export type State = keyof typeof watchLabels;
const key = (id:string) => 'marvel-guide:watch:'+id;
export function readWatch(id:string):State {
  try {
    const value=localStorage.getItem(key(id));
    if(value==='later'||value==='seen')return value;
  } catch { /* 浏览器禁止存储时仍可阅读 */ }
  return 'none';
}
export function writeWatch(id:string,value:State){
  if(value==='none')localStorage.removeItem(key(id));
  else localStorage.setItem(key(id),value);
  window.dispatchEvent(new Event('watchchange'));
}
