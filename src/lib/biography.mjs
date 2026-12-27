// 名称及英文别名在档案头部保留，正文只移除英文注音，保留中文说明。
export const chinese = text => text.replace(/（[A-Za-z][^（）\u3400-\u9fff]*）/gu,'');
export function biography(person){
  const result=[];
  const hasVersions=person.characterArc.stages.some(s=>s.node);
  for(const sentence of chinese(person.storyline).split(/(?<=[。！？；])|(?<=，)(?=\d{4}\s*年)/u)){
    if(!sentence.trim())continue;
    const time=sentence.match(/^(\d{4})\s*年[，、]?/);
    const node=person.storyNodes?.[result.length] || (hasVersions?person.id:null);
    const variant=node && node!==person.id;
    result.push({
      time:time?time[1]+' 年':variant?'分支':'第 '+(result.length+1)+' 节',
      text:sentence.slice(time?.[0].length||0).replace(/[，；]$/,'。'),
      node
    });
  }
  if(person.storyNodes && person.storyNodes.length!==result.length)
    throw new Error(person.id+' 的版本标注与事件数不一致');
  return result;
}
