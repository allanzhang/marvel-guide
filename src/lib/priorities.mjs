// 历史枚举用于兼容现有筛选链接，展示时统一为全系列编辑分级。
export const priorityMeta={
  'must-watch':{label:'主线核心',reason:'奠定系列主线、改变团队格局或确立跨作品规则'},
  recommended:{label:'背景推荐',reason:'交代关键人物、阵营或后续会用到的设定'},
  optional:{label:'支线拓展',reason:'主要丰富独立故事，按兴趣选择'}
};
export const priorityChoices=Object.entries(priorityMeta).map(([id,v])=>[id,v.label]);
