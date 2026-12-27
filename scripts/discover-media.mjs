// 只更新候选目录。凭据经 stdin 传给 curl，不出现在 URL、日志或进程参数中。
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
const file=existsSync('.env.local')?readFileSync('.env.local','utf8'):'';
const value=k=>process.env[k] || file.match(new RegExp('^'+k+'=(.*)$','m'))?.[1].trim().replace(/^['"]|['"]$/g,'');
const token=value('TMDB_ACCESS_TOKEN') || value('TMDB_READ_ACCESS_TOKEN');
const apiKey=value('TMDB_API_KEY');
const cache=process.env.TMDB_CACHE || '.tmdb-cache';
const offline=process.argv.includes('--offline');
if(!offline && !/^[A-Za-z0-9._-]+$/.test(token||apiKey||''))throw Error('请设置 TMDB_ACCESS_TOKEN 或 TMDB_API_KEY');
mkdirSync(cache,{recursive:true});
const {works,illustrations}=JSON.parse(readFileSync('content/media.json','utf8'));
let total=0;
for(const [id,w] of Object.entries(works)){
  const file=join(cache,id+'.json');
  if(!offline){
    const url='https://api.themoviedb.org/3/'+w.type+'/'+Number(w.tmdbId)+'?language=zh-CN&append_to_response=images&include_image_language=zh,en,null';
    const input=token?'header = "Authorization: Bearer '+token+'"':'url = "'+url+'&api_key='+apiKey+'"';
    const data=JSON.parse(execFileSync('curl',['-fsS','--retry','2','--max-time','45','-K','-',...(token?[url]:[])],{input:input+'\n',maxBuffer:8*1024*1024}));
    if(data.id!==w.tmdbId || !data.images)throw Error('目录不匹配 '+id);
    writeFileSync(file,JSON.stringify(data));
  }
  const data=JSON.parse(readFileSync(file,'utf8'));
  if(data.id!==w.tmdbId)throw Error(id);
  const selected=[w.poster,w.backdrop,...w.gallery,...Object.values(illustrations).filter(a=>a.work===id).map(a=>a.image)];
  const candidates=['posters','backdrops'].flatMap(kind=>data.images[kind].map(pic=>({
    kind, path:pic.file_path, language:pic.iso_639_1, width:pic.width, height:pic.height,
    preview:'https://image.tmdb.org/t/p/'+(kind==='posters'?'w342':'w300')+pic.file_path
  })));
  const paths=candidates.map(c=>c.path);
  const history=join(cache,id+'.known.json');
  const known=new Set(existsSync(history)?JSON.parse(readFileSync(history,'utf8')):selected);
  const added=candidates.filter(c=>!known.has(c.path));
  const missing=selected.filter(p=>!paths.includes(p));
  if(missing.length)console.warn(id,'已选图在当前目录消失',missing);
  total+=added.length;
  writeFileSync(join(cache,id+'.candidates.json'),JSON.stringify({selected,missing,added,candidates},null,2));
  writeFileSync(history,JSON.stringify([...new Set([...known,...paths])]));
}
console.log(Object.keys(works).length+' 部作品，发现 '+total+' 个未记录候选，已选图未变动。');
