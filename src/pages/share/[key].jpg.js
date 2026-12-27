import sharp from 'sharp';
import {cards} from '../../lib/page-meta.mjs';
import {existsSync} from 'node:fs';
import {join} from 'node:path';

export function getStaticPaths(){
  return [...cards.values()].map(card=>({params:{key:card.key},props:{card}}));
}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const xml=content=>Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">${content}</svg>`);

// 只排印公开名称和站内已有宣传素材。剧情、关系、角色结局不进入分享摘要。
export async function GET({props:{card}}){
  const file=join(process.cwd(),'public',card.file);
  const art=existsSync(file)?file:join(process.cwd(),'public/favicon.svg');
  const square=card.type==='DefinedTerm';
  const width=square?460:354, height=square?460:530;
  const panel=await sharp(art).resize(width,height,{position:card.type==='Person'?'north':'centre'}).png().toBuffer();
  const [heading,sub]=card.name.split('：');
  const line2=sub||card.alias||'';
  const size=Math.min(94,Math.floor(592/heading.length));
  const frame=xml(`
    <defs>
      <linearGradient id="bg" x2="100%" y2="50%"><stop stop-color="#101723"/><stop offset="1" stop-color="#19263e"/></linearGradient>
      <radialGradient id="glow"><stop stop-color="#863044"/><stop offset="1" stop-color="#222840" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#bg)"/>
    <circle cx="935" cy="290" r="510" fill="url(#glow)"/>
    <path d="M780 0L570 630M800 0L590 630" stroke="#d7bc8a" stroke-opacity=".18" stroke-width="2"/>
    <g fill="#f7f8fb" font-family="PingFang SC, Noto Sans CJK SC, sans-serif" font-weight="bold">
      <rect x="72" y="68" width="10" height="38" fill="#ed4456"/>
      <text x="100" y="100" font-size="33">漫威图鉴</text>
      <text x="72" y="218" font-size="31" fill="#f1cb90">${escape(card.section)}</text>
      <text x="68" y="347" font-size="${size}">${escape(heading)}</text>
      <text x="73" y="430" font-size="${sub?53:40}" fill="#dbe3ef">${escape(line2)}</text>
      <path d="M72 512H510" stroke="#55647c" stroke-width="2"/>
      <text x="73" y="563" font-size="24" letter-spacing="4" fill="#acbdd3">MARVEL GUIDE</text>
    </g>`);
  const jpeg=await sharp(frame).composite([{input:panel,left:920-Math.floor(width/2),top:315-Math.floor(height/2)}]).jpeg({quality:86,mozjpeg:true}).toBuffer();
  return new Response(jpeg,{headers:{'Content-Type':'image/jpeg'}});
}
