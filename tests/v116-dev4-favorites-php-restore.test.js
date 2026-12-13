'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
function section(s,a,b){const x=s.indexOf(a),y=s.indexOf(b,x);assert(x>=0&&y>x);return s.slice(x,y);}
test('favorites membership is live; explicit inclusion is unique and ordered',()=>{
 const base=[{kind:'css',prop:'color',label:'Color',category:'Texte'},{kind:'css',prop:'color',label:'Color',category:'Essentiel'},{kind:'css',prop:'width',label:'Width',category:'Position'}];
 const STATE={searchCategories:new Set(['Favoris']),searchExcludedCategories:new Set()},ctx={STATE,CSS_FAVORITES:['width','color'],CATEGORY_ORDER:['Position','Favoris','Texte','Essentiel'],normalizedCategoryOrder:x=>x,normalizeSearchText:x=>x.toLowerCase(),searchInput:{value:''},buildSearchIndex:()=>base,scoreSearchItem:()=>1};
 const get=vm.runInNewContext(section(read('src/client/runtime/09-inspector-tabs.part.jsfrag'),'function favoriteSearchItems(','function saveSearchCategoryFilters(')+'\ncollectSearchMatches',ctx);
 const names=()=>Array.from(get(),x=>x.item.category+'|'+x.item.prop);
 assert.deepEqual(names(),['Favoris|width','Favoris|color']);
 STATE.searchCategories.add('Texte');assert.deepEqual(names(),['Favoris|width','Favoris|color']);
 STATE.searchCategories.clear();assert.equal(names().length,3);assert.equal(names()[0],'Position|width');
 STATE.searchExcludedCategories.add('Favoris');assert.equal(names().length,0);
 STATE.searchExcludedCategories.clear();STATE.searchCategories.add('Favoris');ctx.CSS_FAVORITES.splice(0,1);assert.deepEqual(names(),['Favoris|color']);
});
test('PHP important toggles and ordinary edits preserve priority',async()=>{
 const source=read('src/client/runtime/12-history-ui.part.jsfrag'),body=section(source,'async function commitCss(','    if(!canMutate())')+'\n}';
 // Runtime parts are embedded in a template string; emulate its escape layer.
 const code=body.replace(/\\\\/g,'\\');
 const calls=[],ctx={NATIVE_DM:false,PHP_PREVIEW:true,STATE:{phpSource:{properties:[{property:'color',value:'red !important   '}]}},stripImportant:v=>String(v).replace(/\\s*!important\\s*$/i,'').trim(),validateFieldValue:()=>true,commitPhpCss:async changes=>{calls.push(changes[0].value);return true;}};
 const commit=vm.runInNewContext('('+code+')',ctx);
 await commit('color','blue');await commit('color','blue','normal');await commit('color','green','important');
 assert.deepEqual(calls,['blue !important','blue','green !important']);
 assert.match(read('src/client/runtime/09-inspector-tabs.part.jsfrag'),/priorityButton.disabled\|\|!canCssMutate\(\)/);
});
test('native inventory only lists existing tab metadata and never creates webviews',()=>{
 const rows=new Map([['/project/index.php',{entry:'/project/index.php',title:'Index'}],['/project/contact.php',{entry:'/project/contact.php',title:'Contact'}]]);
 const ctx={nativePreviewInventory:rows,nativeRestoreCancelled:new Set(),restoreWebviewsOnReload:()=>true,vscode:{workspace:{isTrusted:true},window:{tabGroups:{all:[{tabs:[{label:'Contact',input:{viewType:'visualWebBuilderDev.preview'}}]}]}}},previewFileKey:x=>x,restorableFile:()=>true};
 const get=vm.runInNewContext(section(read('src/extension/10-lifecycle.part.js'),'function nativePreviewFiles(','function beginNativePreviewInventory(')+'\n'+'nativePreviewFiles',ctx);
 assert.deepEqual(Array.from(get(),row=>row.entry),['/project/contact.php']);
 assert(!read('src/extension/10-lifecycle.part.js').includes('function restoreNativePreviewBatch('));
});
