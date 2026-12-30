(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const fallback = (img) => {
    if (img.dataset.fallbackApplied) return;
    img.dataset.fallbackApplied = 'true';
    const replacement = document.createElement('span');
    replacement.className = 'icon-fallback';
    replacement.setAttribute('role','img');
    replacement.setAttribute('aria-label', img.alt || 'App icon');
    replacement.textContent = img.dataset.initials || 'S';
    img.insertAdjacentElement('afterend', replacement);
    img.hidden = true;
  };
  document.querySelectorAll('img.appicon').forEach(img => {
    img.addEventListener('error', () => fallback(img), {once:true});
    if (img.complete && !img.naturalWidth) fallback(img);
  });
  const top = document.querySelector('.float-top');
  if (top) {
    const toggle = () => {top.hidden = window.scrollY < 500;};
    window.addEventListener('scroll',toggle,{passive:true}); toggle();
  }
  const catalog = document.getElementById('catalog');
  if (catalog) {
    const cards = [...catalog.querySelectorAll('.card')], search = document.getElementById('search');
    const filterButtons = [...document.querySelectorAll('[data-filter]')];
    const savedFilter = document.querySelector('[data-saved-filter]');
    const sorter = document.getElementById('catalog-sort'), status = document.getElementById('catalog-status');
    const empty = document.getElementById('empty'), reset = document.querySelector('[data-clear-filters]');
    const KEY = 'savesuppliers.savedApps.v1';
    let saved = new Set(), category = 'all', onlySaved = false;
    try {const parsed=JSON.parse(localStorage.getItem(KEY)||'[]'); if(Array.isArray(parsed)) saved=new Set(parsed.filter(x=>typeof x==='string'));}catch{}
    const persist = () => {try{localStorage.setItem(KEY,JSON.stringify([...saved]));}catch{}};
    const syncSave = () => {
      cards.forEach(card => {
        const button=card.querySelector('[data-save-app]');
        if(!button)return;
        const selected=saved.has(card.dataset.slug);
        button.setAttribute('aria-pressed',String(selected));
        button.setAttribute('aria-label', (selected?'Remove saved app: ':'Save app: ')+card.dataset.name);
        button.textContent=selected?'★':'☆';
      });
      if(savedFilter)savedFilter.textContent='Saved ('+cards.filter(c=>saved.has(c.dataset.slug)).length+')';
    };
    const apply = () => {
      const words=(search?.value||'').toLowerCase().trim().split(/\s+/).filter(Boolean);
      let order=[...cards];
      if(sorter?.value==='az')order.sort((a,b)=>a.dataset.name.localeCompare(b.dataset.name));
      if(sorter?.value==='available')order.sort((a,b)=>Number(b.dataset.available)-Number(a.dataset.available));
      if(order.some((card,i)=>catalog.children[i]!==card))order.forEach(card=>catalog.append(card));
      let count=0;
      order.forEach(card => {
        const hay=(card.dataset.name+' '+card.dataset.category+' '+card.querySelector('.card-body').textContent).toLowerCase();
        const show=(category==='all'||card.dataset.category===category)&&(!onlySaved||saved.has(card.dataset.slug))&&words.every(w=>hay.includes(w));
        card.hidden=!show;if(show)count++;
      });
      if(status)status.textContent=count+' of '+cards.length+' apps';
      if(empty)empty.hidden=count!==0;
      filterButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===category)));
      if(savedFilter)savedFilter.setAttribute('aria-pressed',String(onlySaved));
      syncSave();
    };
    cards.forEach(card => card.querySelector('[data-save-app]')?.addEventListener('click',() => {
      const key=card.dataset.slug; saved.has(key)?saved.delete(key):saved.add(key);persist();apply();
    }));
    filterButtons.forEach(b=>b.addEventListener('click',()=>{category=b.dataset.filter;apply();}));
    savedFilter?.addEventListener('click',()=>{onlySaved=!onlySaved;apply();});
    sorter?.addEventListener('change',apply);search?.addEventListener('input',apply);
    reset?.addEventListener('click',()=>{if(search)search.value='';category='all';onlySaved=false;if(sorter)sorter.value='default';apply();search?.focus();});
    const q=new URLSearchParams(location.search).get('q');if(q&&search)search.value=q;
    document.querySelectorAll('[data-catalog-enhancement]').forEach(e=>e.hidden=false);
    apply();
  }
  const privacySearch=document.getElementById('privacy-search');
  if(privacySearch){
    const items=[...document.querySelectorAll('.privacy-directory .panel p')],status=document.getElementById('privacy-status'),empty=document.getElementById('privacy-empty');
    const apply=()=>{let n=0;const value=privacySearch.value.toLowerCase().trim();items.forEach(item=>{item.hidden=!item.textContent.toLowerCase().includes(value);if(!item.hidden)n++;});status.textContent=n+' of '+items.length+' policies';empty.hidden=n!==0;};
    privacySearch.addEventListener('input',apply);
    document.querySelectorAll('[data-privacy-enhancement]').forEach(e=>e.hidden=false);
    apply();
  }
})();
