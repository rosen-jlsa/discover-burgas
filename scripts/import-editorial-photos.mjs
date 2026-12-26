import fs from 'node:fs/promises';import sharp from 'sharp';
const selection=JSON.parse(await fs.readFile('src/data/photo-selection.json','utf8'));
const titles=[...new Set(Object.values(selection).flatMap(v=>[v.title,...v.gallery]))];
const url=new URL('https://commons.wikimedia.org/w/api.php');url.search=new URLSearchParams({action:'query',titles:titles.map(t=>'File:'+t).join('|'),prop:'imageinfo',iiprop:'url|size|extmetadata',iiurlwidth:'1920',format:'json'});
const response=await fetch(url,{headers:{'User-Agent':'DiscoverBurgas/1.1 (licensed editorial photography; https://discover-burgas.vercel.app)'},signal:AbortSignal.timeout(30000)});if(!response.ok)throw Error(`Metadata HTTP ${response.status}`);
const data=await response.json();await fs.writeFile('artifacts/photo-research/selected-metadata.json',JSON.stringify(data,null,2));
const pages=Object.values(data.query.pages);const plain=s=>(s||'').replace(/<[^>]*>/g,'').replaceAll('&amp;','&').trim();
const manifest={},galleries={},audit=[];
const previous=JSON.parse(await fs.readFile('src/data/landmark-photos.json','utf8'));
const completed=JSON.parse(await fs.readFile('artifacts/photo-research/import-progress.json','utf8').catch(()=>'[]'));
await fs.mkdir('public/images/editorial',{recursive:true});
for(const [slug,entry] of Object.entries(selection).sort(([a],[b])=>Number(a==='ropotamo-boat-pier')-Number(b==='ropotamo-boat-pier'))){
 const photos=[];
 for(const [i,title] of [entry.title,...entry.gallery].entries()){
  const p=pages.find(p=>p.title.replaceAll('_',' ')===('File:'+title).replaceAll('_',' '));const info=p?.imageinfo?.[0];if(!info)throw Error(`Missing ${title}`);
  const m=info.extmetadata,license=plain(m.LicenseShortName?.value),creator=plain(m.Artist?.value);
  if(!/^(CC BY|CC0|Public domain)/.test(license)||!creator)throw Error(`Rights review needed: ${title}: ${license}`);
  const path=`/images/editorial/${slug}${i?'-context':''}.webp`;
  const cached=completed.find(p=>p.slug===slug && p.path===path && p.title===title); if(cached){photos.push(cached);audit.push(cached);continue;}
  await new Promise(r=>setTimeout(r,3000));
  const legacyPaths={"archaeological-museum":"/images/archaeological.jpg","ethnographic-museum":"/images/ethnographic.jpg","saints-cyril-methodius-cathedral":"/images/cathedral.jpg","aquae-calidae":"/images/aquae.jpg","st-anastasia-island":"/images/island.jpg"};
  const oldSource=i>0?(previous[slug]?.path||legacyPaths[slug]):undefined;
  let raw;
  if(oldSource){raw=await fs.readFile(`public${oldSource}`);console.log(slug,'retained licensed context image');}
  else {let file;for(let attempt=0;attempt<2;attempt++){file=await fetch(info.thumburl||info.url,{headers:{'User-Agent':'DiscoverBurgas/1.1 licensed photo import'},signal:AbortSignal.timeout(45000)});if(file.status!==429)break;if(attempt===1)break;const wait=Math.min(60,Math.max(30,Number(file.headers.get('retry-after'))||30));console.log('Respecting provider rate limit',wait,'seconds');await new Promise(r=>setTimeout(r,wait*1000));}if(!file.ok)throw Error(`${title}: HTTP ${file.status}`);raw=Buffer.from(await file.arrayBuffer());}
  const meta=await sharp(raw).metadata();if(!meta.width||!meta.height||(!oldSource&&meta.width<1600))throw Error(`Original too small: ${title}`);
  await sharp(raw).rotate().resize({width:2800,height:3200,fit:'inside',withoutEnlargement:true}).webp({quality:90,effort:5}).toFile(`public${path}`);
  const output=await sharp(`public${path}`).metadata();
  const photo={path,creator,sourceUrl:info.descriptionurl,license,attribution:`${creator} / Wikimedia Commons / ${license} · resized and converted to WebP`,licenseUrl:m.LicenseUrl?.value,originalUrl:info.url,width:output.width,height:output.height,originalWidth:info.width,originalHeight:info.height,retrievedAt:'2026-11-28',caption:plain(m.ImageDescription?.value)};
  photos.push(photo);audit.push({slug,title,...photo,bytes:(await fs.stat(`public${path}`)).size});await fs.writeFile('artifacts/photo-research/import-progress.json',JSON.stringify(audit,null,2));console.log(slug,i,`${output.width}x${output.height}`,license);
 }
 manifest[slug]=photos[0];if(photos.length>1)galleries[slug]=photos.slice(1);
 await fs.writeFile('artifacts/photo-research/import-progress.json',JSON.stringify(audit,null,2));
}
await fs.writeFile('src/data/landmark-photos.json',JSON.stringify(manifest,null,2)+'\n');await fs.writeFile('src/data/landmark-gallery.json',JSON.stringify(galleries,null,2)+'\n');await fs.writeFile('artifacts/photo-research/import-audit.json',JSON.stringify(audit,null,2));console.log('Imported',audit.length,'reviewed licensed photographs');
