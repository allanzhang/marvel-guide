// 合并相互引用的记录。方向保留在原始关系中，避免把“导师”反过来解释。
export function network(people) {
  const links = new Map(people.map(p => [p.id, new Map()]));
  for (const person of people) {
    for (const rel of person.characterArc.relationships) {
      const a = person.id, b = rel.with;
      if (!links.has(b) || a === b) throw Error('无效人物关系 '+a+' '+b);
      const edge = links.get(a).get(b) || { records: [], works: new Set() };
      edge.records.push({ from:a, type:rel.type, text:rel.evolution });
      for (const w of rel.keyWorks || []) edge.works.add(w);
      links.get(a).set(b,edge);
      links.get(b).set(a,edge);
    }
  }
  return links;
}

export function shortestPath(links, start, end) {
  const queue = [[start]], seen = new Set([start]);
  for (const path of queue) {
    const last = path.at(-1);
    if (last === end) return path;
    for (const id of links.get(last).keys()) {
      if (!seen.has(id)) {
        seen.add(id);
        queue.push([...path,id]);
      }
    }
  }
  return [];
}

// 同一段关系可以同时属于多种类型，如养父与仇人、盟友与对手。
export function categories(edge) {
  const types=edge.records.map(r=>r.type).join(' ');
  const groups=[];
  if (/挚爱|爱人|伴侣|家人|父|母|兄|姐弟|姐妹|姨母|暧昧/.test(types)) groups.push('亲密关系');
  if (/导师|师徒|继承|传承/.test(types)) groups.push('师徒传承');
  if (/对手|对立|仇人|冲突|宿敌|追捕|利用|牺牲品|工具|毁灭者|背叛|误会|镜像/.test(types)) groups.push('对立冲突');
  if (/搭档|盟友|队友|朋友|伙伴|战友|好友|挚友|同类|庇护|知己|共事|下属|守护|信任|托付/.test(types)) groups.push('伙伴盟友');
  return groups;
}
