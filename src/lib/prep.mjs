// 先找要看的作品，再在选中范围内排序，避免为了排序引入额外前置作品。
export function plan(rules, target, mode, seen) {
  const deps=(id,core=false)=>rules[id].slice(0,core?1:2).flatMap(s=>s.split(' ').filter(Boolean));
  const chosen=new Map();
  function add(id,parent){
    if(chosen.has(id))return;
    chosen.set(id,parent);
    if(mode==='full'&&!seen.has(id)) for(const prev of deps(id))add(prev,id);
  }
  for(const id of deps(target,mode==='short'))add(id,target);
  const done=new Set(), active=new Set(), ordered=[];
  function visit(id){
    if(done.has(id))return;
    if(active.has(id))throw Error('补课路线循环引用 '+id);
    active.add(id);
    for(const prev of deps(id))if(chosen.has(prev))visit(prev);
    active.delete(id);
    done.add(id);
    ordered.push({id,parent:chosen.get(id),core:deps(chosen.get(id),true).includes(id),seen:seen.has(id)});
  }
  for(const id of chosen.keys())visit(id);
  return ordered;
}

// 预算限制本次观看，不改变整条路线或观影记录。先保留用户指定的重温，
// 再按目标核心、直接前作、间接前作分配时间，输出仍沿用依赖顺序。
export function schedule(steps,target,minutes,series,{budget=Infinity,films=false,review=new Set()}={}){
  const pool=steps.filter(s=>!s.seen||review.has(s.id));
  const rank=s=>review.has(s.id)?0:s.parent===target?(s.core?1:2):(s.core?3:4);
  const reasons=new Map();
  let duration=0;
  for(const s of [...pool].sort((a,b)=>rank(a)-rank(b))){
    if(films && series.has(s.id))reasons.set(s.id,'仅看电影');
    else if(duration+minutes[s.id]>budget)reasons.set(s.id,'超出预算');
    else duration+=minutes[s.id];
  }
  return {duration,queue:pool.filter(s=>!reasons.has(s.id)),reasons};
}
export const durationLabel=n=>n<60?n+' 分钟':Math.floor(n/60)+' 小时'+(n%60?' '+n%60+' 分钟':'');
