import { sortedEntries, characters, concepts, faq, recap, pageUrl } from '../lib/data.mjs';

export function GET() {
  const row = (kind, label, path, aliases = []) => ({
    kind, label: label.split('（')[0], href: pageUrl(path), terms: [label, ...aliases].join(' ')
  });
  return Response.json([
    ...sortedEntries.slice().reverse().map(w => row(w.type === 'series' ? '剧集' : '电影', w.title, 'works/'+w.id, w.aliases)),
    row('探索','智能补课路线','plan/', ['补课','观影顺序','推荐']),
    row('探索','多元宇宙时间线','multiverse/', ['宇宙分支','时间轴']),
    row('探索','人物关系图谱','relationships/', ['人物图谱','关系网']),
    ...characters.map(c => row('人物', c.name, 'characters/'+c.id, [c.alias, c.id])),
    ...concepts.map(c => row('概念', c.name, 'concepts/'+c.id)),
    ...faq.questions.map(q => row('问答', q.question, 'faq#'+q.id)),
    ...recap.eras.flatMap(e => e.events.map(v => row('主线', v.title, 'recap#'+v.id)))
  ]);
}
