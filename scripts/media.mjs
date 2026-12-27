import sharp from 'sharp';
import {readFileSync,existsSync,mkdirSync,writeFileSync,renameSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join,dirname} from 'node:path';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const read=name=>JSON.parse(readFileSync('content/'+name+'.json','utf8'));
const manifest=read('media');
const works=[...read('movies'),...read('series')];
const people=read('characters');
const cache=process.env.TMDB_CACHE || '.tmdb-cache';
const command=process.argv[2] || 'check';
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const images=[];
const hashes=new Set();
function add(target,path,size,frame){
  assert(/^\/[a-zA-Z0-9_-]+\.(jpg|png)$/.test(path),target);
  images.push({target:'public/'+target+'.webp',path,size,frame});
}
assert.equal(Object.keys(manifest.works).length,works.length);
for(const w of works){
  const id=w.id,m=manifest.works[id];
  assert.equal(m.tmdbId,w.tmdbId,id);
  assert.equal(m.type,w.type==='series'?'tv':'movie',id);
  add('posters/poster-'+id,m.poster,'w780');
  add('backdrops/work-'+id,m.backdrop,'w1280');
  assert.equal(m.gallery.length,w.stills.length,id);
  m.gallery.forEach((path,k)=>{
    assert.equal(w.stills[k],'/stills/still-'+id+'-'+(k+1)+'.webp');
    add('stills/still-'+id+'-'+(k+1),path,'w1280');
  });
}
const art=manifest.illustrations;
const expected=[...read('concepts'),...read('eras')].map(item=>item.id);
assert.deepEqual(Object.keys(art).sort(),expected.sort(),'每个概念和篇章需要独立配图');
const sources=new Set(images.map(item=>item.path));
for(const [id,{work,image}] of Object.entries(art)){
  assert(manifest.works[work]&&!sources.has(image),'图片来源重复或作品不存在 '+id);
  sources.add(image);
  add('backdrops/'+id,image,'w1280');
}
const portraits=Object.entries(manifest.portraits);
assert.deepEqual(Object.keys(manifest.portraits).sort(),people.map(c=>c.id).sort(),'每位人物必须在选图清单中有造型照');
for(const [id,p] of portraits){
  assert(['movie','tv'].includes(p.type) && Number.isInteger(p.tmdbId) && p.tmdbId>0,id);
  assert(p.frame.length===3 && p.frame.every(n=>n>=0 && n<=1) && p.frame[1]+p.frame[2]<=1,id);
  add('portraits/portrait-'+id,p.image,'original',p.frame);
}
function source({size,path}){
  const dest=join(cache,size+'-'+path.slice(1));
  if(!existsSync(dest)){
    mkdirSync(cache,{recursive:true});
    execFileSync('curl',['--fail','--silent','--show-error','--retry','2','--max-time','60','-o',dest+'.part','https://image.tmdb.org/t/p/'+size+path]);
    renameSync(dest+'.part',dest);
  }
  return dest;
}
async function encode(asset){
  const img=sharp(source(asset));
  const {width,height}=await img.metadata();
  if(asset.frame){
    // 水平中心、顶部、高度均为原图比例。构图同时适配竖卡和圆形头像。
    const [cx,y,h]=asset.frame;
    const H=Math.min(Math.round(height*h),Math.floor(width*4/3));
    const W=Math.round(H*3/4);
    const left=Math.max(0,Math.min(width-W,Math.round(width*cx-W/2)));
    img.extract({left,top:Math.min(height-H,Math.round(height*y)),width:W,height:H})
       .resize({width:540,withoutEnlargement:true});
  } else if(asset.size==='w780')img.resize({width:720,withoutEnlargement:true});
  return img.webp({quality:asset.frame?88:asset.size==='w780'?85:82,effort:4}).toBuffer();
}
const lockPath='content/media-lock.json';
const lock=existsSync(lockPath)?read('media-lock'):{};
const updated={};
const pending=new Map();
assert(['check','sync'].includes(command));
for(const a of images){
  const {target}=a;
  const key=digest(JSON.stringify(a)).slice(0,16);
  const old=lock[target];
  let bytes=existsSync(target)?readFileSync(target):null;
  if(command==='sync' && (!bytes || key!==old?.key)){
    if(old && bytes && digest(bytes)!==old.sha256)throw Error('检测到本地改图，已保护 '+target);
    bytes=await encode(a);
    pending.set(target,bytes);
  }
  assert(bytes,target);
  const sha256=digest(bytes);
  if(command==='check'||key===old?.key){
    assert.equal(old?.key,key,'选图尚未同步 '+target);
    assert.equal(old.sha256,sha256,'文件与锁定版本不同 '+target);
  }
  assert(!hashes.has(sha256),'重复图片 '+target);
  hashes.add(sha256);
  const {format,width,height}=await sharp(bytes).metadata();
  assert.equal(format,'webp');
  const aspect=a.frame?.length?0.75:a.size==='w780'?2/3:16/9;
  assert(Math.abs(width/height-aspect)<0.04 && width>=(a.frame?220:a.size==='w780'?470:1200),target+' '+width+'x'+height);
  updated[target]={key,sha256};
}
// 全批下载、解码与校验成功后再替换，避免一次失败导致之前的选图失去锁定。
for(const [target,bytes] of pending){
  mkdirSync(dirname(target),{recursive:true});
  writeFileSync(target+'.tmp',bytes);
  renameSync(target+'.tmp',target);
}
if(command==='sync' && pending.size){
  writeFileSync(lockPath+'.tmp',JSON.stringify(updated,null,2)+'\n');
  renameSync(lockPath+'.tmp',lockPath);
}
console.log('图片检查通过，共 '+images.length+' 张锁定素材，本次更新 '+pending.size+' 张。');
