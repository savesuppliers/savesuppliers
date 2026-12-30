// Stage the actual root website, never the historical sample catalogue in dist/.
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
const root = resolve('.');
const output = join(root, 'release');
await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
const skip = new Set(['release','src','node_modules','.git','.github','__pycache__','tests','build.mjs','build.py','verify.mjs','enhance.py','package.json','README.md','DEPLOY-GITHUB-PAGES.md']);
for (const item of await readdir(root,{withFileTypes:true})) {
  if(skip.has(item.name))continue;
  await cp(join(root,item.name),join(output,item.name),{recursive:true});
}
const original = await readFile(join(root,'sitemap.xml'),'utf8');
const locs = [...original.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const from = [...locs].sort((a,b)=>a.length-b.length)[0].replace(/\/$/,'');
const origin = new URL(process.env.SITE_ORIGIN || 'https://savesuppliers.github.io').origin;
const base = process.env.BASE_PATH === undefined ? 'savesuppliers' : process.env.BASE_PATH.replace(/^\/+|\/+$/g,'');
const to = origin+(base?'/'+base:'');
const xml = original.replaceAll(from,to);
await writeFile(join(output,'sitemap.xml'),xml);
await writeFile(join(output,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+to+'/sitemap.xml\n');
await writeFile(join(output,'.nojekyll'),'');
console.log('Staged the real app website in release/ ('+locs.length+' sitemap entries). Legacy dist/ preserved.');
