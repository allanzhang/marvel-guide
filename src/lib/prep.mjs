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
