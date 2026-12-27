// 校验静态输出，包括 GitHub Pages 子路径和站内深链接。
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = 'dist';
import {site,base} from '../site.mjs';
const pages = new Map();
const errors = new Set();
const refs = [];
for (const file of readdirSync(root, { recursive:true })) {
  if (!file.endsWith('.html')) continue;
  const html = readFileSync(join(root,file),'utf8');
  const url = base + file.replace(/index\.html$/, '');
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  if (new Set(ids).size !== ids.length) errors.add(url+' 存在重复 id');
  if (/title="[^"]*<span/.test(html)) errors.add(url+' 术语提示包含非法标签');
  if (!html.includes('rel="canonical" href="'+new URL(site).origin+url+'"')) errors.add('canonical 不匹配 '+url);
  pages.set(url, new Set(ids));
  for (const [,ref] of html.matchAll(/\s(?:href|src|srcset|data-later|data-original)="([^"]+)"/g)) refs.push([url,ref.replace(/&(?:amp|#38);/g,'&')]);
}
for (const item of JSON.parse(readFileSync(join(root,'search.json'),'utf8'))) refs.push([base,item.href]);
for (const [source,ref] of refs) {
  const link = new URL(ref,'https://guide.invalid'+source);
  if (link.origin !== 'https://guide.invalid') continue;
  const path = decodeURIComponent(link.pathname);
  const route = path.endsWith('/') ? path : path+'/';
  if (!path.startsWith(base) || (!pages.has(route) && !existsSync(join(root,path.slice(base.length))))) {
    errors.add('无效路径 '+path+' 来自 '+source);
  } else if (link.hash && !pages.get(route)?.has(decodeURIComponent(link.hash.slice(1)))) {
    errors.add('无效锚点 '+ref+' 来自 '+source);
  }
}
const robots=readFileSync(join(root,'robots.txt'),'utf8');
if(!robots.includes('Sitemap: '+site+'/sitemap.xml')||robots.includes('example.com')) errors.add('robots 站点地图配置错误');
const sitemap=readFileSync(join(root,'sitemap.xml'),'utf8');
for(const url of pages.keys()) if(!sitemap.includes('<loc>'+new URL(site).origin+url+'</loc>'))errors.add('站点地图缺少 '+url);
if (errors.size) {
  console.error([...errors].join('\n'));
  process.exitCode=1;
} else console.log('站点检查通过，共 '+pages.size+' 页，检查 '+refs.length+' 处链接和资源引用。');
