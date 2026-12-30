"""Apply the SAVE SUPPLIERS design system to the generated root pages.

No dependency required; legacy src/ and dist/ directories are intentionally ignored.
This preserves original link hrefs and legal/policy copy.
"""
from pathlib import Path
from html import escape, unescape
import json,re,os

P=Path(__file__).resolve().parent
apps=json.loads((P/'apps.json').read_text())
appmap={a['slug']:a for a in apps}
site='https://savesuppliers.github.io'
# The current GitHub project-page address is configurable when staging a build.
base_url=os.environ.get('SITE_URL',site+'/savesuppliers').rstrip('/')
palette={
 'Photography':('#e5f4e8','#cde6d7','#5b9d77'),
 'Puzzle':('#f7ead1','#f1d8a7','#bd8b3c'),
 'Tools':('#e5eff7','#d3e3ef','#6392b9'),
 'Personalization':('#efe7f7','#dfd9f0','#9677b7'),
 'Weather':('#fff1d7','#f8dfb3','#d39839'),
 'Music & Audio':('#eceafa','#d7d7ef','#7774ae'),
 'Lifestyle':('#fae8e3','#f0d3cd','#ba8379')
}
def h(s):return escape(str(s),quote=True)
def initials(a):return a.get('label') or ''.join(x[0].upper() for x in re.findall(r'[A-Za-z0-9]+',a['name'])[:2])
def attr_img(mark,a):
 if mark.startswith('<img '):
  return mark.replace('<img ',f'<img data-initials="{h(initials(a))}" ',1) if 'data-initials=' not in mark else mark
 return mark

def get_art(a):
 if a.get('icon'):
  return f'<img class="appicon" data-initials="{h(initials(a))}" src="{h(a["icon"])}" alt="{h(a["name"])} icon" loading="lazy">'
 return f'<div class="appicon" role="img" aria-label="{h(a["name"])} placeholder icon" style="display:grid;place-items:center;font-size:26px;font-weight:800;color:#08775c;flex-shrink:0">{h(initials(a))}</div>'
def artwork(mark,a,saved=True):
 colors=palette.get(a['category'],('#e5f2ed','#d4e7df','#7eaa95'))
 style=f'--tile-a:{colors[0]};--tile-b:{colors[1]}'
 return f'<div class="card-art" style="{style}">'+attr_img(mark,a)+(f'<button class="save-button" type="button" data-save-app aria-label="Save app: {h(a["name"])}" aria-pressed="false" title="Save on this device" data-catalog-enhancement hidden>☆</button>' if saved else '')+'</div>'
def data(a):
 return f'data-slug="{h(a["slug"])}" data-category="{h(a["category"])}" data-name="{h(a["name"])}" data-available="{int(bool(a.get("play")))}"'
def enhance_card(m,base):
 old=m.group(1)
 slug=re.search(r'<a class="btn" href="[^"]*/([^/"]+)/">View app</a>',old).group(1)
 a=appmap[slug]
 icon=re.match(r'(<img\b[^>]*>|<div class="appicon"[^>]*>.*?</div>)',old,re.S)
 assert icon,slug
 copy=old[icon.end():]
 # Keep all original text and link attributes; group existing action area.
 i=copy.index('<a class="btn"')
 action=copy[i:]+f'<a class="text-link" href="{base}{h(slug)}/privacy/">Privacy</a>'
 return f'<article class="card" {data(a)}>{artwork(icon.group(1),a)}<div class="card-body">{copy[:i]}<div class="card-actions">{action}</div></div></article>'
def related_card(a,base):
 return f'<article class="card">{artwork(get_art(a),a,False)}<div class="card-body"><span class="eyebrow">{h(a["category"])}</span><h3>{h(a["name"])}</h3><p>{h(a["description"])}</p><div class="card-actions"><a class="btn" href="{base}{h(a["slug"])}/">View app</a><a class="text-link" href="{base}{h(a["slug"])}/privacy/">Privacy</a></div></div></article>'
def search_box(field='search',label='Find an app',placeholder='Search apps or categories',extra=''):
 return f'<label for="{field}">{label}</label><div class="search-wrap"><span class="search-symbol" aria-hidden="true"></span><input id="{field}" type="search" placeholder="{placeholder}" autocomplete="off"></div>{extra}'
def filter_tools():
 categories=list(dict.fromkeys(a['category'] for a in apps))
 filters='<button class="filter-button" type="button" data-filter="all" aria-pressed="true">All apps</button>'
 for cat in categories:
  color=palette.get(cat,('', '', '#80a69a'))[2]
  filters+=f'<button class="filter-button" type="button" data-filter="{h(cat)}" aria-pressed="false"><span class="filter-dot" style="--dot:{color}" aria-hidden="true"></span>{h(cat)}</button>'
 return '<div class="catalog-tools" data-catalog-enhancement hidden><div class="filter-bar"><div class="category-filters" role="group" aria-label="App categories">'+filters+'</div><div class="catalog-actions"><button type="button" class="saved-filter" data-saved-filter aria-pressed="false" title="Saved apps stay on this device">Saved (0)</button><label for="catalog-sort" class="sr-only">Sort apps</label><select class="sort-select" id="catalog-sort"><option value="default">Default order</option><option value="az">Name A–Z</option><option value="available">Google Play linked</option></select></div></div><p id="catalog-status" class="catalog-status" aria-live="polite"></p></div>'
def empty_box(old=None):
 # Retain existing "No matching apps." where it was already present.
 return '<div class="empty-state" id="empty" hidden><h2>No matching apps.</h2><p>Try a different search or category.</p><button class="clear-filters" type="button" data-clear-filters>Clear filters</button></div>'
def toc_missing(main):
 if 'On this page' in main or main.count('<h2>')<4:return main
 links=[]
 def set_id(m):
  title=m.group(1);num=re.match(r'(\d+)\.',title)
  if not num:return m.group(0)
  ident='section-'+num.group(1);links.append(f'<li><a href="#{ident}">{title}</a></li>')
  return f'<h2 id="{ident}">{title}</h2>'
 main=re.sub(r'<h2>(.*?)</h2>',set_id,main,flags=re.S)
 if links:
  t='<details class="section-menu" open><summary>On this page</summary><ol>'+''.join(links)+'</ol></details>'
  main=main.replace('<h2 id="section-1">',t+'<h2 id="section-1">',1)
 return main
def enhance(file):
 rel=file.relative_to(P).as_posix()
 txt=file.read_text()
 if 'data-ss-redesign="1"' in txt:return
 base='./' if file.parent==P else '../'*len(file.parent.relative_to(P).parts)
 slug=file.parent.name
 ishome=rel=='index.html';iscatalog=rel=='apps/index.html'
 isprivacy=rel=='privacy/index.html';islegal=rel=='terms/index.html' or rel.endswith('/privacy/index.html')
 isdetail=slug in appmap and rel==slug+'/index.html'
 pageclass='catalog-page' if ishome or iscatalog else 'privacy-directory' if isprivacy else 'legal-page' if islegal else 'app-detail' if isdetail else 'information-page'
 title=re.search(r'<title>(.*?)</title>',txt,re.S).group(1)
 path='/' if ishome else '/'+rel.removesuffix('index.html') if rel.endswith('/index.html') else '/'+rel
 head_add=f'<link rel="icon" type="image/png" href="{base}assets/favicon.png"><meta name="theme-color" content="#08766a"><meta property="og:type" content="website"><meta property="og:site_name" content="SAVE SUPPLIERS."><meta property="og:title" content="{title}"><script defer src="{base}assets/site.js"></script>'
 desc=re.search(r'<meta name="description" content="([^"]+)"',txt)
 if desc:head_add+=f'<meta property="og:description" content="{desc.group(1)}">'
 if rel=='404.html':
  # GitHub Pages can render this at a nonexistent nested URL. Resolve old relative
  # links against the site root or known project prefix without editing hrefs.
  head_add+='<meta name="robots" content="noindex">'
  txt=txt.replace('<head>','<head><script>if(location.protocol!=="file:"){const b=document.createElement("base");b.href=location.pathname.startsWith("/savesuppliers/")?"/savesuppliers/":"/";document.head.append(b)}</script>',1)
 txt=txt.replace('</head>',head_add+'</head>',1)
 txt=txt.replace('<body>','<body data-ss-redesign="1"><a class="skip-link" href="#main-content">Skip to content</a>',1)
 txt=txt.replace('<nav>','<nav aria-label="Main">',1)
 # Existing navigation href values stay exactly the same.
 active='Home' if ishome else 'Apps' if iscatalog or isdetail else 'About' if rel=='about/index.html' else 'Support' if rel=='support/index.html' else ''
 if active:txt=re.sub(r'(<a href="[^"]+")>'+active+r'</a>',r'\1 aria-current="page">'+active+'</a>',txt,count=1)
 txt=txt.replace('</div></nav>',f'<a class="nav-extra" href="{base}privacy/"'+(' aria-current="page"' if isprivacy else '')+'>Privacy</a></div></nav>',1)
 main_match=re.search(r'<main>(.*?)</main>',txt,re.S);assert main_match,rel
 main=main_match.group(1)
 if ishome or iscatalog:
  main=re.sub(r'<article class="card">(.*?)</article>',lambda m:enhance_card(m,base),main,flags=re.S)
  if ishome:
   main=main.replace('<section class="hero">','<section class="hero"><div class="hero-copy">',1)
   main=main.replace('</section>','</div><div class="hero-search">'+search_box(extra='<p class="search-hint">Search across the full app collection.</p>')+'</div></section>',1)
   main=main.replace('<h2>Explore our collection</h2>','<div class="catalog-heading"><h2>Explore our collection</h2><a class="text-link" href="./apps/">All apps ↗</a></div>'+filter_tools(),1)
   main+=empty_box()
  else:
   main=main.replace('<label for="search">Find an app</label><br><input id="search" type="search" placeholder="Search apps or categories">','<div class="search-area">'+search_box()+'</div>'+filter_tools(),1)
   main=re.sub(r'<p id="empty" hidden>No matching apps\.</p><script>.*?</script>',empty_box(),main,flags=re.S)
 elif isprivacy:
  main=main.replace('<div class="panel">','<div class="search-area" data-privacy-enhancement hidden>'+search_box('privacy-search','Find a privacy policy','Search by app name')+'<p id="privacy-status" class="catalog-status" aria-live="polite"></p></div><div class="panel">',1)
  main+='<div class="empty-state" id="privacy-empty" hidden><h2>No matching policies.</h2><p>Try another app name.</p></div>'
 elif islegal:
  main=toc_missing(main)
  main=f'<div class="legal-back"><a class="breadcrumb" href="{base}privacy/">← All privacy policies</a><a class="text-link" href="#main-content">Top of page</a></div>'+main if rel!='terms/index.html' else f'<a class="breadcrumb" href="{base}">← Home</a>'+main
 elif isdetail:
  a=appmap[slug];main=main.replace('<a href="../apps/">','<a class="breadcrumb" href="../apps/">',1)
  main=re.sub(r'<img class="appicon" ',f'<img class="appicon" data-initials="{h(initials(a))}" ',main,count=1)
  related=[x for x in apps if x['slug']!=slug and x['category']==a['category']]
  if related:
   main+='<section class="related" aria-labelledby="related-title"><h2 id="related-title">More apps in '+h(a['category'])+'</h2><div class="grid">'+''.join(related_card(x,base) for x in related[:3])+'</div></section>'
 elif rel=='support/index.html':
  main+='<section class="support-extra"><h2>Frequently asked questions</h2><details><summary>Where can I find an app’s privacy policy?</summary><p>Open the <a href="../privacy/">privacy policy directory</a> and select the app.</p></details><details><summary>How can I request data deletion?</summary><p>Find the retention and deletion instructions in the applicable app’s privacy policy. Use the contact information for that app.</p></details><details><summary>How do I manage purchases or subscriptions?</summary><p>Use the purchase or subscription settings associated with the store where you purchased the app. See the <a href="../terms/">Terms &amp; Conditions</a> for additional information.</p></details><details><summary>How do I contact the correct app support team?</summary><p>Open the app’s detail page in the <a href="../apps/">app catalogue</a> for its specific support email.</p></details><details><summary>How are saved apps stored on this website?</summary><p>The optional Saved feature keeps your choices in the local storage of this browser. No website account is required. Remove an app from Saved or clear this website’s browser data to erase those choices.</p></details></section>'
 elif rel=='404.html':
  main+='<p>Looking for an app or its privacy policy?</p><a class="btn secondary" href="./apps/">Browse apps</a><a class="text-link" href="./privacy/">Privacy policies</a>'
 txt=txt[:main_match.start()]+f'<main id="main-content" tabindex="-1" class="{pageclass}">{main}</main>'+txt[main_match.end():]
 # A published app-ads.txt can be reached directly as well, without changing its bytes.
 txt=txt.replace('<p>© 2026 SAVE SUPPLIERS.</p>',f'<a href="{base}app-ads.txt">app-ads.txt</a><p>© 2026 SAVE SUPPLIERS.</p>',1)
 txt=txt.replace('</body>','<a class="float-top" href="#main-content" aria-label="Back to top" hidden>↑</a></body>',1)
 file.write_text(txt,encoding='utf-8')

def main():
 # Canonical stylesheet is separate from the old builder's embedded CSS.
 (P/'style.css').write_bytes((P/'assets/site.css').read_bytes())
 pages=[f for f in P.rglob('*.html') if f.relative_to(P).parts[0] not in ('dist','src','release') and f.name!='policy.html']
 for f in pages:enhance(f)
 routes=[]
 for f in sorted(pages):
  rel=f.relative_to(P).as_posix()
  if rel=='404.html':continue
  route='/' if rel=='index.html' else '/'+rel.removesuffix('index.html') if rel.endswith('/index.html') else '/'+rel
  routes.append(base_url+route)
 (P/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{h(u)}</loc></url>\n' for u in routes)+'</urlset>\n')
 (P/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+base_url+'/sitemap.xml\n')
 (P/'.nojekyll').touch()
if __name__=='__main__':main()
