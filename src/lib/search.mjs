const franchises = [
  ['复联 复仇者联盟 Avengers','avengers-1 age-of-ultron infinity-war endgame avengers-doomsday avengers-secret-wars'],
  ['美队 美国队长','captain-america-first-avenger winter-soldier civil-war captain-america-4'],
  ['蜘蛛侠 小蜘蛛 荷兰弟版蜘蛛侠','spider-man-homecoming far-from-home spider-man-no-way-home spider-man-brand-new-day'],
  ['钢铁侠 铁人','iron-man-1 iron-man-2 iron-man-3'],
  ['雷神','thor-1 thor-2 ragnarok thor-4'],
  ['银护 银河护卫队','guardians-1 guardians-2 guardians-3'],
  ['奇异博士 奇博','doctor-strange-1 doctor-strange-2'],
  ['黑豹','black-panther-1 black-panther-2'],
  ['蚁人','ant-man-1 ant-man-and-wasp ant-man-3'],
  ['惊奇队长 惊队','captain-marvel-1 the-marvels']
];
export const aliases = {
  'steve-rogers':['美队','盾队','初代美队'], 'sam-wilson':['新美队','二代美队'],
  'tony-stark':['铁人','妮妮'], 'peter-parker':['小蜘蛛'], 'bucky-barnes':['冬兵'],
  'stephen-strange':['奇博','卷福'], 'natasha-romanoff':['寡姐'], 'wanda-maximoff':['旺达','绯红女巫'],
  'deadpool-3':['死侍3','死侍与金钢狼'], 'fantastic-four-1':['神奇四侠','神奇四侠1'],
  'victor-von-doom':['杜姆','末日博士','毁灭博士'], 'mutants':['X战警','X-Men','变种人'],
  'thunderbolts':['雷霆特攻队*','雷霆特工队']
};
for(const [names,ids] of franchises){
  ids.split(' ').forEach((id,i)=>{
    aliases[id]=names.split(' ').flatMap(n=>[n+(i+1),n+'一二三四五六'[i]]);
  });
}
export const norm=s=>s.normalize('NFKC').toLowerCase().replace(/[\s·：:（）()\-–—《》*]/g,'');
export function search(pool,q){
  const term=norm(q);
  if(!term)return pool.slice(0,6);
  return pool.map(item=>{
    const label=norm(item.label);
    const exact=item.names.some(s=>norm(s)===term);
    const rank=exact && item.kind==='人物'?0:label===term?1:exact?2:label.startsWith(term)?3:4;
    return {item,rank};
  }).filter(r=>r.rank<4||norm(r.item.terms).includes(term))
    .sort((a,b)=>a.rank-b.rank).map(r=>r.item);
}

// Only store the non-repeated part of the search terms. The full names
// suffix is reconstructed on load, preserving substring and alias matching.
export function pack({kind,label,href,names,terms,requires,safeLabel}){
  const prefix=terms.slice(0,-names.join(' ').length);
  const row=[kind,label,href.slice(1),names.slice(1),prefix===label+' '?'':prefix];
  if(requires)row.push(requires,safeLabel);
  return row;
}
export function unpack([kind,label,path,aliases,prefix,requires,safeLabel],base){
  const names=[label,...aliases];
  const terms=(prefix||label+' ')+names.join(' ');
  return {kind,label,href:base+path,names,terms,...(requires?{requires,safeLabel}:{})};
}
