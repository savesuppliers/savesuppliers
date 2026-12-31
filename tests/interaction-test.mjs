import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const code=await readFile(new URL('../assets/site.js',import.meta.url),'utf8');
const apps=JSON.parse(await readFile(new URL('../apps.json',import.meta.url),'utf8'));
class E {
 constructor(props={}){Object.assign(this,{hidden:false,value:'',textContent:'',dataset:{},listeners:{},attributes:{},children:[]},props);}
 setAttribute(k,v){this.attributes[k]=v;}
 addEventListener(n,f){this.listeners[n]=f;}
 fire(n){this.listeners[n]?.();}
 focus(){}
 querySelector(q){return this.selectors?.[q]||null;}
 querySelectorAll(q){return this.collections?.[q]||[];}
 append(e){this.children=this.children.filter(x=>x!==e);this.children.push(e);}
}
const storage=new Map();
function context(privacy=false) {
 const root={classList:{add(){}}};
 const cards=apps.map(a=>new E({dataset:{slug:a.slug,name:a.name,category:a.category,available:a.play?'1':'0'},selectors:{'[data-save-app]':new E(),'.card-body':new E({textContent:a.name+' '+a.description})}}));
 const catalog=new E({children:[...cards],collections:{'.card':cards}});
 const search=new E(),sort=new E({value:'default'}),saved=new E(),status=new E(),empty=new E(),reset=new E();
 const filters=['all',...new Set(apps.map(a=>a.category))].map(c=>new E({dataset:{filter:c}}));
 const psearch=new E(),pstatus=new E(),pempty=new E(),pitems=apps.map(a=>new E({textContent:a.name}));
 const ids={'catalog':privacy?null:catalog,'search':search,'catalog-sort':sort,'catalog-status':status,'empty':empty,'privacy-search':privacy?psearch:null,'privacy-status':pstatus,'privacy-empty':pempty};
 const doc={documentElement:root,getElementById:id=>ids[id],querySelector:q=>({'[data-saved-filter]':saved,'[data-clear-filters]':reset})[q]||null,querySelectorAll:q=>({'[data-filter]':filters,'.privacy-directory .panel p':pitems})[q]||[]};
 vm.runInNewContext(code,{document:doc,window:{scrollY:0,addEventListener(){}},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},location:{search:''},URLSearchParams,Array,Set,JSON,String,Number});
 return {cards,catalog,search,sort,saved,status,empty,reset,filters,psearch,pstatus,pempty,pitems};
}
const n=x=>x.filter(c=>!c.hidden).length;
let c=context();assert.equal(n(c.cards),apps.length);
c.search.value='Mobile Data Checker';c.search.fire('input');assert.equal(n(c.cards),1);assert.equal(c.cards.find(a=>a.dataset.slug==='mobile-data-checker').hidden,false);
c.search.value='GoldenCast';c.search.fire('input');assert.equal(n(c.cards),1);
c.search.value='unfindablexyz';c.search.fire('input');assert.equal(n(c.cards),0);assert.equal(c.empty.hidden,false);
c.reset.fire('click');assert.equal(n(c.cards),apps.length);
c.filters.find(b=>b.dataset.filter==='Photography').fire('click');assert.equal(n(c.cards),3);
c.filters.find(b=>b.dataset.filter==='all').fire('click');
c.cards.find(a=>a.dataset.slug==='goldencast').selectors['[data-save-app]'].fire('click');
c.saved.fire('click');assert.equal(n(c.cards),1);assert.equal(c.saved.textContent,'Saved (1)');
c=context();c.saved.fire('click');assert.equal(n(c.cards),1);c.saved.fire('click');
c.sort.value='az';c.sort.fire('change');
assert.equal(c.catalog.children[0].dataset.name,[...apps].sort((a,b)=>a.name.localeCompare(b.name))[0].name);
c.sort.value='available';c.sort.fire('change');assert.equal(c.catalog.children[0].dataset.available,'1');
const p=context(true);p.psearch.value='Mobile Data Checker';p.psearch.fire('input');assert.equal(n(p.pitems),1);
p.psearch.value='Smallify';p.psearch.fire('input');assert.equal(n(p.pitems),2);
p.psearch.value='unknownnotfound';p.psearch.fire('input');assert.equal(p.pempty.hidden,false);
console.log('Interaction logic passed (DOM simulation): search, empty/reset, category, sort, save and persisted favorites, privacy search.');
