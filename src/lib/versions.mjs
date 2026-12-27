// 同一档案的不同剧情实体。只记录作品里存在的关系，不用同名自动连接两人。
export const versions = [
  ['loki-2012','loki','逃走的洛基','2012 分支','endgame loki'],
  ['remains','kang','遗留之人','时间尽头','loki'],
  ['kang-council','kang','康议会','其他变体','ant-man-3'],
  ['gamora-2014','gamora','分支卡魔拉','2014 分支','endgame guardians-3'],
  ['logan-original','wolverine','原世界罗根','地球 10005','deadpool-3'],
  ['peter-two','peter-parker','彼得二号','托比版','spider-man-no-way-home'],
  ['peter-three','peter-parker','彼得三号','加菲版','spider-man-no-way-home'],
  ['reed-838','reed-richards','光照会里德','地球 838','doctor-strange-2']
];
export const originals={loki:'主时间线',kang:'征服者',gamora:'原时间线',wolverine:'与韦德同行的异界罗根','peter-parker':'主世界','reed-richards':'地球 828'};
export function splitVersions(people, notes = {}){
  const all=structuredClone(people);
  const byId=new Map(all.map(p=>[p.id,p]));
  for(const [id,base,label,world,works] of versions){
    const p={...byId.get(base),id,label,name:label,world,base,variant:notes[id],works:works.split(' '),characterArc:{relationships:[]}};
    all.push(p);
    byId.set(id,p);
  }
  for(const p of all){
    p.characterArc.relationships=p.characterArc.relationships.filter(r=>[p.id,r.with].sort().join(':')!=='kang:loki');
    for(const r of p.characterArc.relationships){
      if([p.id,r.with].includes('gamora') && [p.id,r.with].includes('star-lord')){
        r.keyWorks=['guardians-1','guardians-2','infinity-war'];
        r.evolution='从互相追杀到彼此相爱，这位卡魔拉在沃米尔牺牲。';
      }
    }
  }
  function edge(a,b,type,evolution,...keyWorks){
    byId.get(a).characterArc.relationships.push({with:b,type,evolution,keyWorks});
  }
  edge('loki-2012','remains','时间线对手','洛基试图阻止希尔维杀死遗留之人。','loki');
  edge('loki-2012','tony-stark','对手','托尼回到纽约取宝石的行动意外给了洛基逃走的机会。','endgame');
  edge('kang-council','kang','对立阵营','议会讨论被放逐的征服者之死。','ant-man-3');
  edge('gamora-2014','star-lord','临时伙伴','她和奎尔一起营救火箭，但没有与他相爱的记忆。','guardians-3');
  edge('gamora-2014','nebula','姐妹','她听信未来星云的话，选择背叛灭霸。','endgame');
  edge('logan-original','deadpool','同一世界的同类','韦德寻找原世界罗根的遗骸，确认他已经死去。','deadpool-3');
  for(const id of ['peter-two','peter-three'])edge(id,'peter-parker','跨界伙伴','三人在自由女神像并肩作战，试图治愈失控的来客。','spider-man-no-way-home');
  edge('peter-two','peter-three','伙伴','两人交流各自的失去和遗憾。','spider-man-no-way-home');
  edge('reed-838','stephen-strange','临时对立','光照会审问来自主世界的斯特兰奇，警告他宇宙碰撞的风险。','doctor-strange-2');
  edge('reed-838','wanda-maximoff','对手','里德没能阻止梦行的旺达袭击光照会。','doctor-strange-2');
  return all;
}
