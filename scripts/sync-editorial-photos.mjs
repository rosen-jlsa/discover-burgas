import fs from 'node:fs/promises';
import nextEnv from '@next/env';
import { createClient } from '@supabase/supabase-js';
nextEnv.loadEnvConfig(process.cwd());
const photos=JSON.parse(await fs.readFile('src/data/landmark-photos.json','utf8'));
const gallery=JSON.parse(await fs.readFile('src/data/landmark-gallery.json','utf8'));
const origin=process.env.PHOTO_DEPLOYMENT_ORIGIN || 'https://discover-burgas.vercel.app';
const apply=process.argv.includes('--apply');
const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SECRET_KEY,{auth:{persistSession:false}});
const slugs=Object.keys(photos);
const {data:before,error}=await db.from('landmarks').select('slug,images').in('slug',slugs).eq('status','PUBLISHED');
if(error)throw Error('Could not read the public image records');
if(before.length!==slugs.length)throw Error('Record count mismatch');
await fs.mkdir('artifacts/photo-research',{recursive:true});
await fs.writeFile('artifacts/photo-research/database-images-before.json',JSON.stringify(before,null,2));
for(const slug of slugs){
 const images=[photos[slug],...(gallery[slug]||[])];
 for(const image of images){if(!image.creator||!image.license||!image.sourceUrl)throw Error(`Incomplete rights: ${slug}`);await fs.access(`public${image.path}`);if(apply){const response=await fetch(new URL(image.path,origin),{method:'HEAD',signal:AbortSignal.timeout(15000)});if(!response.ok||!response.headers.get('content-type')?.startsWith('image/'))throw Error(`Asset not deployed: ${slug}`)}}
}
if(!apply){console.log('Dry run:',slugs.length,'records validated. No changes made.');} else {
for(const slug of slugs){const images=[photos[slug],...(gallery[slug]||[])];const {data,error}=await db.from('landmarks').update({images,updated_at:new Date().toISOString()}).eq('slug',slug).eq('status','PUBLISHED').select('slug,images').single();if(error||data.images[0]?.path!==images[0].path)throw Error(`Image update failed: ${slug}`)}
console.log('Updated and verified only the images of',slugs.length,'published landmarks.');

}
