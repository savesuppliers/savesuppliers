import { readFile, writeFile, mkdir, rm, cp } from 'node:fs/promises';
import { dirname, join } from 'node:path';

const site = JSON.parse(await readFile('src/site.json', 'utf8'));
const apps = JSON.parse(await readFile('src/apps.json', 'utf8'));
const origin = new URL(process.env.SITE_ORIGIN || site.url).origin;
const prefix = (process.env.BASE_PATH || '').replace(/^\/+|\/+$/g, '');
const path = route => (prefix ? '/' + prefix : '') + route;
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const link = (url, label) => '<a href="' + escape(url) + '">' + escape(label) + '</a>';
const local = (route, label) => link(path(route), label);
const email = link('mailto:' + site.email, site.email);
const phone = link('tel:' + site.phone, site.displayPhone);
const privacy = link(site.privacy, 'Privacy Policy');
const support = '<address>' + email + '<br>' + phone + '</address>';
const developer = '<address><strong>' + escape(site.developer) + '</strong><br>' +
  escape(site.address) + '<br>' + email + '<br>' + phone + '</address>';
const nav = [['/', 'Home'], ['/apps/', 'Apps'], ['/about/', 'About'], ['/contact/', 'Contact']];
const cards = list => '<div class="grid">' + list.map(app =>
  '<article class="card"><h3>' + local('/apps/' + app.slug + '/', app.name) +
  '</h3><p>' + escape(app.description) + '</p></article>'
).join('') + '</div>';
const button = (url, label) => '<a class="button" href="' + escape(url) + '">' + escape(label) + '</a>';
const pages = [
  ['/', site.brand, 'Browse tools for supplier records, invoicing and stock tracking.',
    '<section class="hero"><h1>' + escape(site.brand) + '</h1><p>Explore tools for managing supplier records, invoices and inventory.</p>' +
    button(path('/apps/'), 'Browse apps') + '</section><section><h2>Featured apps</h2>' + cards(apps.slice(0, 3)) + '</section>'],
  ['/apps/', 'Apps', 'Browse the SAVE SUPPLIERS app directory.', '<h1>Apps</h1>' + cards(apps)],
  ['/about/', 'About', 'About SAVE SUPPLIERS and its developer.',
    '<h1>About</h1><p>SAVE SUPPLIERS is an app directory for everyday business tasks.</p><h2>About the developer</h2>' + developer],
  ['/contact/', 'Contact', 'Contact SAVE SUPPLIERS for support.',
    '<h1>Contact</h1><section><h2>Support</h2>' + support + '</section><section><h2>About the developer</h2>' + developer +
    '</section><p>' + privacy + '</p>'],
  ['/privacy/', 'Privacy', 'Find the SAVE SUPPLIERS Privacy Policy.',
    '<h1>Privacy</h1><p>Read the developer’s ' + privacy + '.</p><p>For privacy questions, contact ' + email + '.</p>'],
  ['/terms/', 'Terms', 'Find terms information for the SAVE SUPPLIERS app directory.',
    '<h1>Terms</h1><p>For questions about the terms that apply to an app, contact ' + email + '.</p>'],
  ['/404.html', 'Page not found', 'The requested page could not be found.',
    '<h1>Page not found</h1><p>This link may have moved.</p>' + button(path('/'), 'Back to home')]
];

const slugs = new Set();
for (const app of apps) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(app.slug) || slugs.has(app.slug)) {
    throw new Error('Invalid or duplicate app slug: ' + app.slug);
  }
  slugs.add(app.slug);
  const related = apps.filter(item => item !== app).slice(0, 3);
  pages.push(['/apps/' + app.slug + '/', app.name, app.description,
    '<p>' + local('/apps/', 'All apps') + '</p><h1>' + escape(app.name) + '</h1><p>' +
    escape(app.description) + '</p>' +
    (related.length ? '<section><h2>Related apps</h2>' + cards(related) + '</section>' : '')]);
}

function render(route, title, description, body) {
  const fullTitle = route === '/' ? site.brand : title + ' | ' + site.brand;
  const canonical = origin + path(route);
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>' + escape(fullTitle) + '</title><meta name="description" content="' + escape(description) + '">' +
    (route === '/404.html' ? '<meta name="robots" content="noindex">' : '<link rel="canonical" href="' + escape(canonical) + '">') +
    '<meta property="og:type" content="website"><meta property="og:site_name" content="' + escape(site.brand) + '">' +
    '<meta property="og:title" content="' + escape(fullTitle) + '"><meta property="og:description" content="' + escape(description) + '">' +
    '<meta property="og:url" content="' + escape(canonical) + '">' +
    '<link rel="icon" type="image/svg+xml" href="' + path('/assets/icon.svg') + '">' +
    '<link rel="stylesheet" href="' + path('/assets/style.css') + '">' +
    '<script defer src="' + path('/assets/menu.js') + '"></script></head><body>\n' +
    '<header class="bar"><div class="wrap"><a class="brand" href="' + path('/') + '">' + escape(site.brand) + '</a>' +
    '<button class="toggle" aria-controls="primary" aria-expanded="false">Menu</button>' +
    '<nav id="primary" class="nav" aria-label="Main">' + nav.map(([url, label]) => local(url, label)).join('') + '</nav>' +
    '</div></header>\n<main class="wrap">' + body + '</main>\n' +
    '<footer><div class="wrap grid"><div><strong>' + escape(site.brand) + '</strong><p>' +
    privacy + ' · ' + local('/terms/', 'Terms') + '</p></div><div><strong>Support</strong>' + support +
    '</div><div><strong>About the developer</strong>' + developer + '</div></div></footer>\n</body></html>\n';
}

await rm('dist', { recursive: true, force: true });
await mkdir('dist');
await cp('src/assets', 'dist/assets', { recursive: true });
for (const [route, title, description, body] of pages) {
  const file = join('dist', route.slice(1), route.endsWith('/') ? 'index.html' : '');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, render(route, title, description, body));
}
const sitemap = pages.filter(([route]) => route !== '/404.html').map(([route]) =>
  '<url><loc>' + escape(origin + path(route)) + '</loc></url>').join('\n');
await writeFile('dist/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + sitemap + '\n</urlset>\n');
await writeFile('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + origin + path('/sitemap.xml') + '\n');
await writeFile('dist/.nojekyll', '');

