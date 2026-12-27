import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import sharp from 'sharp';
import {site} from '../site.mjs';
import {biography} from '../src/lib/biography.mjs';
import {versions} from '../src/lib/versions.mjs';

const read=name=>JSON.parse(readFileSync('content/'+name+'.json','utf8'));
const expected=new Map();
for(const [file,folder,type] of [['movies','works','Movie'],['series','works','TVSeries'],['characters','characters','Person'],['concepts','concepts','DefinedTerm']]){
  for(const item of read(file)){
    const route=folder+'/'+item.id;
    expected.set(route,{type,name:(item.name||item.title).split('（')[0]});
    if(type==='Person'){
      const rows=biography(item);
      assert(rows.length&&rows.every(r=>r.text&&!/（[A-Za-z]/.test(r.text)),route);
      for(const row of rows)if(row.node&&row.node!==item.id)
        assert(versions.some(([id,parent])=>row.node===id&&parent===item.id),route);
    }
  }
}
const images=new Set(), hashes=new Set();
let crumbs=0;
for(const file of readdirSync('dist',{recursive:true}).filter(f=>f.endsWith('.html'))){
  const html=readFileSync('dist/'+file,'utf8');
  const path=file.replace(/\/?index\.html$/,'');
  const canonical=site+'/'+(path?path+'/':'');
  const image=html.match(/property="og:image" content="([^"]+)"/)?.[1];
  assert(image?.startsWith(site+'/share/')&&image.endsWith('.jpg'),file);
  assert(html.includes('name="twitter:image" content="'+image+'"'),file);
  assert(!images.has(image),file);
  images.add(image);
  const data=readFileSync('dist'+image.slice(site.length));
  const hash=createHash('sha256').update(data).digest('hex');
  assert(!hashes.has(hash),'重复封面 '+file);
  hashes.add(hash);
  const meta=await sharp(data).metadata();
  assert.deepEqual([meta.format,meta.width,meta.height],['jpeg',1200,630],file);
  const json=JSON.parse(html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)?.[1]);
  assert.equal(json['@context'],'https://schema.org');
  const graph=json['@graph'];
  const page=graph.find(o=>o['@id']===canonical+'#page');
  assert(page&&page.url===canonical&&page.image===image,file);
  if(path){
    const items=graph.find(o=>o['@type']==='BreadcrumbList')?.itemListElement;
    assert.equal(items?.length,path.split('/').length+1,file);
    assert.equal(items[0].item,site+'/');
    assert.equal(items.at(-1).item,canonical);
    assert(html.includes('aria-label="面包屑导航"'),file);
    items.forEach((item,i)=>assert(item.name&&item.position===i+1&&item.item.startsWith(site+'/'),file));
    crumbs++;
  }
  if(expected.has(path)){
    const subject=graph.find(o=>o['@id']===page.mainEntity?.['@id']);
    assert.equal(subject['@type'],expected.get(path).type,file);
    assert.equal(subject.name,expected.get(path).name,file);
    assert.equal(subject.url,canonical,file);
    expected.delete(path);
  }
}
assert.equal(expected.size,0);
console.log(images.size+' 页的独立分享图片、JSON-LD 和 '+crumbs+' 条面包屑通过。');
