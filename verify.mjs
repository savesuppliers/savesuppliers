import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, dirname, resolve, relative } from 'node:path';
const root = resolve('release');
const appList=JSON.parse(await readFile(join(root,'apps.json'),'utf8'));
const has=async p=>(await stat(p)).isFile();
const pages=(await readdir(root,{recursive:true})).filter(f=>f.endsWith('.html') && !f.startsWith('dist/') && !f.endsWith('/policy.html'));
assert.equal(pages.length, appList.length*2+7);
for(const app of appList){
  assert(await has(join(root,app.slug,'index.html')));
  assert(await has(join(root,app.slug,'privacy','index.html')));
  const page=await readFile(join(root,app.slug,'index.html'),'utf8');
  assert(page.includes('href="privacy/"'));
}
for(const page of pages){
  const html=await readFile(join(root,page),'utf8');
  assert(!/<a\b[^>]*href="[^"]*app-ads\.txt"/i.test(html),page+" displays an app-ads.txt link");
  assert(html.includes('data-ss-redesign="1"'),page+' is not using the current design');
  for(const [,href] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    if(/^(?:[a-z]+:|\/\/)/i.test(href))continue;
    const [path,hash]=href.split('#');
    let target=path?resolve(dirname(join(root,page)),decodeURIComponent(path.split('?')[0])):join(root,page);
    assert(!relative(root,target).startsWith('..'),page+': out-of-root path '+href);
    if((await stat(target)).isDirectory())target=join(target,'index.html');
    assert(await has(target),page+' missing '+href);
    if(hash&&target.endsWith('.html'))assert((await readFile(target,'utf8')).includes('id="'+hash+'"'),page+' missing anchor '+href);
  }
}
const sitemap=await readFile(join(root,'sitemap.xml'),'utf8');
assert.equal([...sitemap.matchAll(/<loc>/g)].length,pages.length-1);
assert.equal(await readFile(join(root,'app-ads.txt'),'utf8'),await readFile('app-ads.txt','utf8'));
console.log('Verified '+appList.length+' apps, '+pages.length+' pages, sitemap, local links and app-ads.txt.');
