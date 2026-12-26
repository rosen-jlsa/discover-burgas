import fs from 'node:fs/promises';
const queries={
 'archaeological-museum':'incategory:"Burgas Archaeological Museum"',
 'ethnographic-museum':'incategory:"Burgas Ethnographic Museum"',
 'historical-museum':'incategory:"Burgas Historical Museum"',
 'saints-cyril-methodius-cathedral':'Burgas Cyril Methodius cathedral',
 'burgas-clock':'Burgas clock',
 'aquae-calidae':'incategory:"Aquae Calidae"',
 'st-anastasia-island':'incategory:"St. Anastasia Island"',
 'ancient-nessebar':'Nessebar panorama',
 'sozopol-archaeological-museum':'Sozopol museum archaeological',
 'begliktash':'Begliktash',
 'ropotamo-boat-pier':'Ropotamo boat river',
 'pomorie-salt-museum':'Pomorie salt museum',
 'pomorie-ancient-tomb':'Pomorie tomb interior',
 'arena-burgas':'Arena Burgas',
};
const plain=s=>(s||'').replace(/<[^>]*>/g,'').replaceAll('&amp;','&');
await fs.mkdir('artifacts/photo-research',{recursive:true});
const all=JSON.parse(await fs.readFile('artifacts/photo-research/candidates.json','utf8').catch(()=>'{}'));
for(const [slug,q] of Object.entries(queries)){
 if(all[slug]?.length)continue;
 await new Promise(r=>setTimeout(r,3000));
 const url=new URL('https://commons.wikimedia.org/w/api.php');url.search=new URLSearchParams({action:'query',generator:'search',gsrsearch:q,gsrnamespace:'6',gsrlimit:'8',prop:'imageinfo',iiprop:'url|size|extmetadata',iiurlwidth:'500',format:'json'});
 const response=await fetch(url,{headers:{'User-Agent':'DiscoverBurgas/1.1 (licensed photo editorial research)'},signal:AbortSignal.timeout(25000)});if(!response.ok){console.log(slug,response.status);await fs.writeFile('artifacts/photo-research/candidates.json',JSON.stringify(all,null,2));break;}
 const data=await response.json();all[slug]=Object.values(data.query?.pages||{}).map(p=>{const i=p.imageinfo?.[0];if(!i)return null;return {title:p.title,url:i.url,thumb:i.thumburl,source:i.descriptionurl,width:i.width,height:i.height,creator:plain(i.extmetadata.Artist?.value),license:plain(i.extmetadata.LicenseShortName?.value),licenseUrl:i.extmetadata.LicenseUrl?.value,description:plain(i.extmetadata.ImageDescription?.value)}}).filter(Boolean);
 await fs.writeFile('artifacts/photo-research/candidates.json',JSON.stringify(all,null,2));
 console.log(slug,all[slug].length);
}
await fs.mkdir('artifacts/photo-research',{recursive:true});await fs.writeFile('artifacts/photo-research/candidates.json',JSON.stringify(all,null,2));
