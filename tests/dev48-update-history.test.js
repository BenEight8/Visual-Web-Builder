'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {releaseNotesBetween,selectRelease,register}=require('../src/extension/update-manager');
const v=n=>'1.1.4-dev.'+n;
const release=(n,body='Fix '+n)=>({tag_name:'v'+v(n),draft:false,prerelease:true,body,assets:[{id:n,name:'visual-web-builder-dev-'+v(n)+'.vsix',state:'uploaded',size:10,digest:'sha256:'+'a'.repeat(64)}]});
const fixtures=[release(45),release(43),release(47),release(44),release(46),release(42),release(41),{...release(50),draft:true},{...release(49),prerelease:false},{...release(44),body:'duplicate'}, {tag_name:'v1.1.5',draft:false,prerelease:false,body:'Public only'}];
test('all missing DEV releases, sorted numerically, excluding installed, drafts, public and duplicates',()=>{
 const target=selectRelease(fixtures,v(42));assert.equal(target.version,v(47));
 const result=releaseNotesBetween(fixtures,v(42),target.version);
 assert.equal(result.notesCount,5);
 assert.deepEqual([...result.notes.matchAll(/Fix (\d+)/g)].map(m=>Number(m[1])),[47,46,45,44,43]);
 assert.doesNotMatch(result.notes,/duplicate|Public only|Fix 42|Fix 41|Fix 50/);
 assert.equal(releaseNotesBetween(fixtures,v(47),v(47)).notesCount,0);
 assert.equal(releaseNotesBetween(fixtures,v(46),v(47)).notes,'Fix 47');
});
test('include published intermediate notes without an asset but not versions after the installable target',()=>{
 const rows=[release(43),{...release(44),assets:[]},release(45),{...release(46),assets:[]}];
 const target=selectRelease(rows,v(42));assert.equal(target.version,v(45));
 const result=releaseNotesBetween(rows,v(42),target.version);
 assert.equal(result.notesCount,3);assert.match(result.notes,/Fix 44/);assert.doesNotMatch(result.notes,/Fix 46/);
});
test('compatibility recap appears only on old clients, without duplicated previous versions on new clients',()=>{
 const r=release(48,'# VWB 1.1.4-dev.48 — History\n\nOwn changes\n\n## Historique de compatibilité (versions précédentes)\n\nFix 47\nFix 46');
 const out=releaseNotesBetween([r,...fixtures],v(42),v(48));
 assert.equal(out.notesCount,6);assert.equal((out.notes.match(/Fix 47/g)||[]).length,1);assert.match(out.notes,/Own changes/);
 assert.doesNotMatch(out.notes,/Historique de compatibilité/);
 assert.doesNotMatch(releaseNotesBetween([r],v(47),v(48)).notes,/Fix 47/);
});
test('stable channel, empty release notes and bounded output',()=>{
 const rows=[{tag_name:'v1.1.5',draft:false,prerelease:false,body:''},{tag_name:'v1.1.6',draft:false,prerelease:false,body:'x'.repeat(13000)},release(47)];
 const out=releaseNotesBetween(rows,'1.1.4','1.1.6');
 assert.equal(out.notesCount,2);assert.match(out.notes,/Aucune note publiée/);assert.match(out.notes,/Notes tronquées/);assert.doesNotMatch(out.notes,/Fix 47/);
 assert.deepEqual(releaseNotesBetween(rows,'1.1.4',v(47)),{notes:'',notesCount:0});
});
test('update manager sends accumulated notes and selects only latest asset',async()=>{
 const vscode={env:{},commands:{registerCommand:()=>({})},window:{}};
 const context={extension:{packageJSON:{version:v(42)}},subscriptions:[],secrets:{get:async()=>null}};
 const service=register(vscode,context,{disableTimer:true,listReleases:async()=>fixtures});
 try{await service.check(true);const s=service.getState();assert.equal(s.version,v(47));assert.equal(s.notesCount,5);assert.match(s.notes,/Fix 43/);assert.equal(s.phase,'available');}finally{service.dispose();}
});
