import { sortedEntries, characters, concepts, faq, recap, pageUrl } from '../lib/data.mjs';

export function GET() {
  const row = (kind, label, path, aliases = []) => ({
    kind, label: label.split('（')[0], href: pageUrl(path), terms: [label, ...aliases].join(' ')
  });
  return Response.json([
    ...sortedEntries.slice().reverse().map(w => row(w.type === 'series' ? '剧集' : '电影', w.title, 'works/'+w.id, w.aliases)),
    ...characters.map(c => row('人物', c.name, 'characters/'+c.id, [c.alias, c.id])),
    ...concepts.map(c => row('概念', c.name, 'concepts/'+c.id)),
    ...faq.questions.map(q => row('问答', q.question, 'faq#'+q.id)),
    ...recap.eras.flatMap(e => e.events.map(v => row('主线', v.title, 'recap#'+v.id)))
  ]);
}
