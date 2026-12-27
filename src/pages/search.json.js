import { sortedEntries, characters, concepts, faq, recap, pageUrl } from '../lib/data.mjs';

import {events} from '../../content/branches.json';
import {versions} from '../lib/versions.mjs';
import {aliases} from '../lib/search.mjs';
export function GET() {
  const row = (kind, label, path, extra = []) => {
    const title=label.split('（')[0];
    const names=[title, ...extra, ...(aliases[path.split('/')[1]]||[])].filter(Boolean).map(s=>s.split('（')[0]);
    if(kind==='电影' && title.includes('：'))names.push(title.split('：').at(-1));
    return {kind,label:title,href:pageUrl(path),names,terms:[label,...extra,...names].join(' ')};
  };
  return Response.json([
    ...sortedEntries.slice().reverse().map(w => row(w.type === 'series' ? '剧集' : '电影', w.title, 'works/'+w.id, w.aliases)),
    row('探索','时间线','timeline',['剧情时序','故事时间线']),
    row('探索','主线复盘','recap',['复盘']),
    row('探索','智能补课路线','plan/', ['补课','观影顺序','推荐']),
    row('探索','多元宇宙时间线','multiverse/', ['宇宙分支','时间轴']),
    row('探索','人物关系图谱','relationships/', ['人物图谱','关系网']),
    ...characters.map(c => row('人物', c.name, 'characters/'+c.id, [c.alias, c.id, ...(c.searchTerms || [])])),
    ...concepts.map(c => row('概念', c.name, 'concepts/'+c.id)),
    ...events.map(([id,title,work])=>({
      ...row('事件',title,'multiverse/?event='+id,[id,...(id==='838'?['地球838']:[])]),
      requires:[work],safeLabel:'多元宇宙事件 · 含剧透'
    })),
    ...versions.map(([id,,label,world,works])=>({
      ...row('人物版本',label+' · '+world,'relationships/?person='+id,[world,id]),
      requires:works.split(' '),safeLabel:'图谱人物版本 · 含剧透'
    })),
    row('观后回顾','复联 5 结局解读','works/avengers-doomsday/#after',['复联5结局','毁灭之日结局','复仇者联盟5结局']),
    ...faq.questions.map(q => row('问答', q.question, 'faq#'+q.id)),
    ...recap.eras.flatMap(e => e.events.map(v => row('主线', v.title, 'recap#'+v.id)))
  ]);
}
