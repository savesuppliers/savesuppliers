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
const appLink = app => path('/apps/' + app.slug + '/');
const mark = (app, index) => '<span class="app-mark tone-' + index % 3 + '" aria-hidden="true">' +
  escape(app.name.split(/\s+/).slice(0, 2).map(word => Array.from(word)[0]).join('')) + '</span>';
const cards = list => '<div class="grid">' + list.map((app, index) =>
  '<article class="card"><div class="card-art tone-' + index % 3 + '">' + mark(app, index) + '</div>' +
  '<div class="card-copy"><h3>' + escape(app.name) + '</h3><p>' + escape(app.description) +
  '</p>' + link(appLink(app), 'View details ↗') + '</div></article>'
).join('') + '</div>';
const button = (url, label) => '<a class="button" href="' + escape(url) + '">' + escape(label) + '</a>';
const showcase = apps.length ? '<aside class="showcase" aria-labelledby="showcase-title"><h2 id="showcase-title">App highlights</h2>' +
  apps.slice(0, 2).map((app, index) => '<a class="spotlight" href="' + appLink(app) + '">' + mark(app, index) +
    '<span><strong>' + escape(app.name) + '</strong><span class="summary">' + escape(app.description) +
    '</span></span><span aria-hidden="true">↗</span></a>').join('') + '</aside>' : '';
const pages = [
  ['/', site.brand, 'Browse tools for supplier records, invoicing and stock tracking.',
    '<section class="hero"><div><h1>From suppliers<br>to <em>stock.</em></h1>' +
    '<p>Explore apps for managing supplier records, invoices and inventory.</p><div class="actions">' +
    button(path('/apps/'), 'Explore apps ↗') + local('/about/', 'Meet the developer') + '</div></div>' + showcase +
    '</section><section class="section"><div class="section-head"><h2>Featured apps</h2>' + local('/apps/', 'See all apps ↗') +
    '</div>' + cards(apps.slice(0, 3)) + '</section><section class="info-band"><div><h2>About the developer</h2>' + developer +
    '</div><div><h2>Privacy and support</h2><p>Find the privacy policy or get help with an app.</p><div class="actions">' + privacy +
    local('/contact/', 'Contact support ↗') + '</div></div></section>'],
  ['/apps/', 'Apps', 'Browse the SAVE SUPPLIERS app directory.', '<h1>Apps</h1>' + cards(apps)],
  ['/about/', 'About', 'About SAVE SUPPLIERS and its developer.',
    '<h1>About</h1><p>SAVE SUPPLIERS is an app directory for everyday business tasks.</p>' +
    '<section class="info-band"><div><h2>About the developer</h2>' + developer + '</div><div><h2>Support</h2>' +
    support + '<p>' + privacy + '</p></div></section>'],
  ['/contact/', 'Contact', 'Contact SAVE SUPPLIERS for support.',
    '<h1>Contact</h1><div class="info-band"><section><h2>Support</h2>' + support + '<p>' + privacy +
    '</p></section><section><h2>About the developer</h2>' + developer + '</section></div>'],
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
    '<a class="skip" href="#main">Skip to content</a><header class="bar"><div class="wrap"><a class="brand" href="' + path('/') + '">' + '<span class="brand-mark" aria-hidden="true">SS</span>' + escape(site.brand) + '</a>' +
    '<button class="toggle" aria-controls="primary" aria-expanded="false">Menu</button>' +
    '<nav id="primary" class="nav" aria-label="Main">' + nav.map(([url, label]) => route === url
      ? '<a aria-current="page" href="' + path(url) + '">' + label + '</a>' : local(url, label)).join('') + '</nav>' +
    '</div></header>\n<main id="main" class="wrap" tabindex="-1">' + body + '</main>\n' +
    '<footer><div class="wrap grid"><div><strong>' + escape(site.brand) + '</strong><p>' +
    privacy + ' · ' + local('/terms/', 'Terms') + '</p></div><div><strong>Support</strong>' + support +
    '</div><div><strong>About the developer</strong>' + developer + '</div></div></footer>\n</body></html>\n';
}

await rm('dist', { recursive: true, force: true });
await mkdir('dist');
await cp('src/assets', 'dist/assets', { recursive: true });
await cp('src/app-ads.txt', 'dist/app-ads.txt');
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

