// A production build and a fresh dev server both prepare these files before Astro starts.
import {mkdir,writeFile,readFile,stat} from 'node:fs/promises';
import sharp from 'sharp';
import {widths,thumbnail,mobileWidth} from '../src/lib/thumbnails.mjs';
import {GET} from '../src/pages/search.json.js';
import {pack} from '../src/lib/search.mjs';

// The browser module shares its source of truth with the public search endpoint.
const rows=await GET().json();
await mkdir('src/generated',{recursive:true});
await writeFile('src/generated/index.json',JSON.stringify(rows.map(pack)));

const lock=JSON.parse(await readFile('content/media-lock.json','utf8'));
const jobs=[];
for(const [path,{sha256}] of Object.entries(lock)){
  const width=widths[path.split('/')[1]];
  if(!width)continue;
  jobs.push({path,sha256,width});
  if(path.startsWith('public/backdrops/work-'))jobs.push({path,sha256,width:mobileWidth});
}
await mkdir('public/thumbs',{recursive:true});
async function worker(){
  while(jobs.length){
    const {path,sha256,width}=jobs.pop();
    const target='public/'+thumbnail(path,sha256,width);
    if((await stat(target).catch(()=>null))?.size)continue;
    await sharp(path).resize({width,withoutEnlargement:true}).webp({quality:78}).toFile(target);
  }
}
await Promise.all(Array.from({length:4},worker));
