import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';

const base = new URL(process.env.AUDIT_BASE_URL || 'http://localhost:3001');
const queue = ['/bg', '/en', '/bg/preview', '/en/preview', '/bg/map', '/en/map', '/bg/eat', '/en/eat', '/bg/stay', '/bg/story', '/bg/demo', '/bg/install', '/bg/privacy', '/bg/sources', '/bg/report'];
const seen = new Set();
const failures = [];
const pages = [];
const images = [];
const codes = [];
const decode = value => value.replaceAll('&amp;', '&').replaceAll('&#x27;', "'");
const get = url => fetch(url, { signal: AbortSignal.timeout(25000) });
while (queue.length && seen.size < 300) {
  const pathname = queue.shift(); if (seen.has(pathname)) continue; seen.add(pathname);
  try {
    const response = await get(new URL(pathname, base));
    const final = new URL(response.url);
    pages.push({ path: pathname, status: response.status, final: final.pathname + final.search });
    if (!response.ok || final.origin !== base.origin) { failures.push({ path: pathname, status: response.status, destination: response.url }); continue; }
    if (!(response.headers.get('content-type') || '').includes('text/html')) continue;
    const html = await response.text();
    for (const match of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
      const target = new URL(decode(match[1]), response.url);
      if (target.origin !== base.origin) {
        if (/^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(target.href)) failures.push({ path: pathname, wrongLocalOrigin: target.href });
        continue;
      }
      if (target.pathname.startsWith('/admin')) continue;
      if (target.pathname === final.pathname && target.hash && !html.includes(`id="${decodeURIComponent(target.hash.slice(1))}"`)) failures.push({ path: pathname, missingAnchor: target.hash });
      queue.push(target.pathname + target.search);
    }
  } catch (error) { failures.push({ path: pathname, error: error.message }); }
}
const collection = await (await get(new URL('/api/places?locale=bg&pageSize=50', base))).json();
if (!Array.isArray(collection.items) || !collection.items.length) throw new Error("Landmark collection unavailable");
for (const item of collection.items) {
  const detail = await (await get(new URL(`/api/places/${item.slug}`, base))).json();
  for (const photo of detail.images || []) {
    try {
      const response = await get(new URL(photo.path, base));
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const metadata = await sharp(Buffer.from(await response.arrayBuffer())).metadata();
      images.push({ slug: item.slug, path: photo.path, width: metadata.width, height: metadata.height, attributed: Boolean(photo.creator && photo.license && photo.sourceUrl) });
      if (!photo.creator || !photo.license || !photo.sourceUrl) failures.push({ slug: item.slug, photo: photo.path, attribution: 'missing' });
    } catch (error) { failures.push({ slug: item.slug, photo: photo.path, error: error.message }); }
  }
  try {
    const response = await get(new URL(`/api/qr/${item.slug}?format=png`, base));
    const png = PNG.sync.read(Buffer.from(await response.arrayBuffer()));
    const decoded = jsQR(new Uint8ClampedArray(png.data), png.width, png.height)?.data;
    const expected = new URL(`/places/${item.slug}`, base).href;
    codes.push({ slug: item.slug, correct: decoded === expected });
    if (decoded !== expected) failures.push({ slug: item.slug, qrDestination: decoded, expected });
  } catch (error) { failures.push({ slug: item.slug, qrError: error.message }); }
}
await mkdir('artifacts', { recursive: true });
const report = { checkedAt: new Date().toISOString(), origin: base.origin, pages, images, codes, failures };
await writeFile('artifacts/link-and-media-audit.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify({ pages: pages.length, images: images.length, codes: codes.length, failures }, null, 2));
if (failures.length) process.exitCode = 1;

