import {movies,series,characters,concepts} from './data.mjs';

const pages = {
  '':['漫威图鉴','观影指南','avengers-1'],
  works:['作品图鉴','电影与剧集','iron-man-1'],
  characters:['人物墙','人物档案','captain-america-first-avenger'],
  concepts:['概念库','世界观','doctor-strange-1'],
  faq:['常见疑问','漫威问答','ant-man-1'],
  multiverse:['多元宇宙时间线','宇宙分支','doctor-strange-2'],
  timeline:['剧情时间线','故事时序','avengers-1'],
  relationships:['人物关系图谱','人物探索','civil-war'],
  plan:['智能补课路线','观影计划','fantastic-four-1'],
  recap:['主线复盘','篇章回顾','endgame'],
};
const zh = name => name.split('（')[0].trim();
const poster = id => 'posters/poster-'+id+'.webp';
export const cards = new Map();
for(const [path,[name,section,id]] of Object.entries(pages)){
  cards.set(path,{name,section,file:poster(id),key:path||'home'});
}
for(const item of [...movies,...series]){
  const tv=item.type==='series';
  cards.set('works/'+item.id,{name:zh(item.title),section:tv?'剧集档案':'电影档案',
    type:tv?'TVSeries':'Movie',file:poster(item.id),key:'works-'+item.id});
}
for(const person of characters){
  const name=zh(person.name),alias=zh(person.alias||'');
  cards.set('characters/'+person.id,{name,alias:alias===name?'':alias,section:'人物档案',
    type:'Person',file:'portraits/portrait-'+person.id+'.webp',key:'characters-'+person.id});
}
for(const term of concepts){
  cards.set('concepts/'+term.id,{name:zh(term.name),section:'概念词条',type:'DefinedTerm',
    file:'backdrops/'+term.id+'.webp',key:'concepts-'+term.id});
}

export function pageMeta(canonical,base,title,description){
  const home=new URL(base,canonical).href;
  const route=canonical.slice(home.length).replace(/\/$/,'');
  const card=cards.get(route)||cards.get('');
  const image=home+'share/'+card.key+'.jpg';
  const crumbs=[{name:'首页',url:home}];
  const parent=route.split('/')[0];
  if(route.includes('/'))crumbs.push({name:pages[parent][0],url:home+parent+'/'});
  if(route)crumbs.push({name:card.name,url:canonical});
  const site={'@type':'WebSite','@id':home+'#site',url:home,name:'漫威图鉴',inLanguage:'zh-CN'};
  const page={'@type':['characters','works','concepts','timeline','recap','faq'].includes(route)?'CollectionPage':'WebPage','@id':canonical+'#page',
    url:canonical,name:title,description,inLanguage:'zh-CN',image,isPartOf:{'@id':site['@id']}};
  const graph=[site,page];
  if(route){
    const breadcrumb={'@type':'BreadcrumbList','@id':canonical+'#breadcrumbs',
      itemListElement:crumbs.map(({name,url},i)=>({'@type':'ListItem',position:i+1,name,item:url}))};
    graph.push(breadcrumb);
    page.breadcrumb={'@id':breadcrumb['@id']};
  }
  if(card.type){
    const subject={'@type':card.type,'@id':canonical+'#subject',url:canonical,name:card.name,image};
    if(card.alias)subject.alternateName=card.alias;
    graph.push(subject);
    page.mainEntity={'@id':subject['@id']};
  }
  return {image,crumbs,alt:card.section+' · '+card.name,json:JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')};
}
