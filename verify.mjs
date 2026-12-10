import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';

const site = JSON.parse(await readFile('src/site.json', 'utf8'));
const origin = new URL(process.env.SITE_ORIGIN || site.url).origin;
const base = (process.env.BASE_PATH || '').replace(/^\/+|\/+$/g, '');
const prefix = base ? '/' + base + '/' : '/';
const pages = (await readdir('dist', { recursive: true })).filter(file => file.endsWith('.html'));
assert(pages.length >= 7);

async function checkPath(path) {
  assert(path.startsWith(prefix), 'Incorrect base path: ' + path);
  const file = join('dist', path.slice(prefix.length), path.endsWith('/') ? 'index.html' : '');
  assert((await stat(file)).isFile(), 'Missing target: ' + path);
}

for (const page of pages) {
  const html = await readFile(join('dist', page), 'utf8');
  for (const value of ['mailto:' + site.email, 'tel:' + site.phone, site.displayPhone, site.privacy, site.developer, site.address]) {
    assert(html.includes(value), page + ' is missing ' + value);
  }
  assert(!html.includes('test@gmail.com'));
  assert(html.includes('property="og:title"'));
  for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (url.startsWith('/')) await checkPath(url);
    if (url.startsWith(origin + '/')) await checkPath(new URL(url).pathname);
  }
}
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const entries = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)];
assert.equal(entries.length, pages.length - 1);
for (const [, url] of entries) {
  assert.equal(new URL(url).origin, origin);
  await checkPath(new URL(url).pathname);
}
assert((await readFile('dist/robots.txt', 'utf8')).includes(origin + prefix + 'sitemap.xml'));
console.log('Verified ' + pages.length + ' pages, link and asset targets, contact details, and sitemap at ' + prefix);

