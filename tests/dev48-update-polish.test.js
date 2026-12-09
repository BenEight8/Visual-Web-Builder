'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {installedReleaseNotes,register}=require('../src/extension/update-manager');
const {mountUpdatePopup}=require('../src/extension/update-popup');
const version='1.1.4-dev.48';
const releases=[{tag_name:'v'+version,draft:false,prerelease:true,body:'# VWB DEV.48\n- Nouvelle interface\n\n## Historique de compatibilité (versions précédentes)\n- Anciennes notes DEV.47'},{tag_name:'v1.1.4-dev.47',draft:false,prerelease:true,body:'Anciennes notes DEV.47'}];
test('installed notes: exact channel/version, no compatibility recap or draft',()=>{
 assert.deepEqual(installedReleaseNotes(releases,version),{notes:'# VWB DEV.48\n- Nouvelle interface',notesCount:1});
 assert.deepEqual(installedReleaseNotes([{...releases[0],draft:true}],version),{notes:'',notesCount:0});
 assert.deepEqual(installedReleaseNotes([{...releases[0],prerelease:false}],version),{notes:'',notesCount:0});
 assert.equal(installedReleaseNotes([{tag_name:'v1.1.4',draft:false,prerelease:false,body:'Stable'}],'1.1.4').notes,'Stable');
});
test('up-to-date state has installed notes; rapid toggle does not restart checks or suppress openings',async()=>{
 const vscode={env:{},commands:{registerCommand:()=>({})},window:{}};
 const context={extension:{packageJSON:{version}},subscriptions:[],secrets:{get:async()=>null}};
 let reads=0;const service=register(vscode,context,{disableTimer:true,listReleases:async()=>{reads++;return releases;}});
 const messages=[],panel={active:true,visible:true,onDidDispose(){},webview:{postMessage:m=>messages.push(m)}};
 try{
  await service.check(true);assert.equal(service.getState().phase,'current');assert.equal(service.getState().available,false);assert.match(service.getState().notes,/Nouvelle interface/);
  service.watch(panel,'classic');for(let i=0;i<20;i++)service.open(panel);
  const pop=messages.filter(m=>m.command==='vwb-update-popup');assert.equal(pop.length,20);assert.equal(pop.filter(m=>m.open).length,10);assert.equal(reads,1);
 }finally{service.dispose();}
});
test('popup renders current notes, exact SVG, animated note rows and immediate close without stale timer',async()=>{
 const children=[],emitted=[],styles=[];const make=tag=>{const el={tag,className:'',textContent:'',style:{setProperty(){}},children:[],classList:{add(){},remove(){}},attrs:{},setAttribute(k,v){this.attrs[k]=v;},addEventListener(){},append(...a){this.children.push(...a);},appendChild(n){this.children.push(n);if(n.tag==='style')styles.push(n.textContent);},replaceChildren(){this.children=[];},remove(){this.removed=true;},attachShadow(){const s=make('shadow');this.shadow=s;return s;}};return el;};
 global.document={createElement:make,createElementNS:(_ns,tag)=>make(tag),body:{appendChild(n){children.push(n);}}};
 global.window={innerWidth:1000,innerHeight:800,addEventListener(){}};global.matchMedia=()=>({matches:false});
 const walk=n=>[n,...n.children.flatMap(walk)];const snapshot=()=>walk(children[0].shadow).filter(n=>!n.removed);
 try{
  const p=mountUpdatePopup((action,id)=>emitted.push([action,id]));const state={phase:'current',current:version,notes:'- Nouvelle interface',notesCount:1};
  p.receive({open:true,instance:'one',state});
  let all=snapshot();assert(all.some(n=>n.textContent==='Nouveautés de cette version'));assert(all.some(n=>n.textContent==='Nouvelle interface'&&n.className==='note-line'));
  assert(!all.some(n=>n.className==='meta'));assert(!all.some(n=>n.textContent==='Télécharger'));
  const icon=all.find(n=>n.className==='icon');const bootstrap=fs.readFileSync(path.join(__dirname,'../src/client/runtime/00-bootstrap.part.jsfrag'),'utf8');const svg=bootstrap.match(/<button id="__vwb_update"[^>]*>(<svg[^>]*>[\s\S]*?<\/svg>)<\/button>/)[1];assert.equal(icon.children[0].attrs.viewBox,'0 0 24 24');assert.equal(icon.children[0].children[0].attrs.d,svg.match(/<path d="([^"]+)"/)[1]);
  assert.match(styles[0],/\.note-line:hover\{color:#9ac9ff;background-color:#83b9ff18;transform:translateY\(-2px\)/);
  p.dismiss();assert.deepEqual(emitted,[['close','one']]);p.receive({open:false,instance:'one'});p.receive({open:true,instance:'two',state});await new Promise(r=>setTimeout(r,190));assert.equal(children[0].style.display,'block');p.dismiss();assert.deepEqual(emitted.at(-1),['close','two']);await new Promise(r=>setTimeout(r,190));
 }finally{delete global.document;delete global.window;delete global.matchMedia;}
});
