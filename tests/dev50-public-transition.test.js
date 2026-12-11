'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs/promises');
const {selectPublicTransition,selectDevTransition,selectRelease,eligibleUpdate,register}=require('../src/extension/update-manager');
const current='1.1.4-dev.50',bytes=Buffer.from('PK transition fixture');
const digest='sha256:'+crypto.createHash('sha256').update(bytes).digest('hex');
const row=(version,id=1)=>({tag_name:'v'+version,draft:false,prerelease:version.includes('-dev.'),published_at:'2026-12-10T17:31:59Z',body:'Notes '+version,assets:[{id,name:'visual-web-builder-'+(version.includes('-dev.')?'dev-':'')+version+'.vsix',state:'uploaded',size:bytes.length,digest}]});
test('DEV can graduate to its matching stable or a newer stable, never an older version',()=>{
 assert.equal(selectPublicTransition([row('1.1.3'),row('1.1.4')],current).version,'1.1.4');
 assert.equal(selectPublicTransition([row('1.1.4'),row('1.1.5')],current).version,'1.1.5');
 assert.equal(selectPublicTransition([row('1.1.3')],current),null);
 assert.equal(selectPublicTransition([row('1.1.4')],'1.1.5-dev.1'),null);
 assert.equal(selectPublicTransition([row('1.1.5')],'1.1.4'),null);
 assert.equal(selectRelease([row('1.1.4')],current),null);
 assert(eligibleUpdate(current,'1.1.4'));assert(eligibleUpdate(current,'1.1.4-dev.51'));
 assert(!eligibleUpdate(current,'1.1.3'));assert(!eligibleUpdate(current,'1.1.4-dev.49'));
 assert(eligibleUpdate('1.1.4','1.1.5-dev.1'));assert(!eligibleUpdate('1.1.4','1.1.4-dev.51'));assert.equal(selectDevTransition([row('1.1.4-dev.51'),row('1.1.5-dev.1')],'1.1.4').version,'1.1.5-dev.1');assert(!eligibleUpdate('1.1.4','1.1.4'));
});
test('public transition rejects draft, prerelease, duplicate, corrupt and wrong-name assets',()=>{
 const r=row('1.1.4');
 for(const bad of [{...r,draft:true},{...r,prerelease:true},{...r,assets:[...r.assets,...r.assets]},{...r,assets:[{...r.assets[0],digest:null}]},{...r,assets:[{...r.assets[0],name:'visual-web-builder-dev-1.1.4.vsix'}]},{...r,assets:[{...r.assets[0],state:'new'}]}])assert.equal(selectPublicTransition([bad],current),null);
});
function harness(rows,version=current,secret='github_pat_test',data=bytes){
 const msgs=[],calls=[],downloads=[];
 const panel={active:true,visible:true,onDidDispose(){},webview:{postMessage:m=>msgs.push(m)}};
 const vscode={env:{},Uri:{file:p=>p},commands:{registerCommand:()=>({}),executeCommand:async(n,p)=>{calls.push(n);if(n==='workbench.extensions.installExtension')assert.deepEqual(await fs.readFile(p),bytes);}},window:{}};
 const context={extension:{packageJSON:{version}},subscriptions:[],secrets:{get:async()=>secret}};
 const service=register(vscode,context,{disableTimer:true,listReleases:async()=>rows,download:async(asset,token,progress)=>{downloads.push([asset.name,token]);progress(data.length);return data;}});
 return {service,panel,msgs,calls,downloads,async open(){service.watch(panel,'classic');await service.check(true);service.open(panel);return msgs.at(-1).instance;}};
}
test('DEV50 sees the already published stable notes, requires separate download and install, uses private token safely',async()=>{
 const h=harness([row(current),row('1.1.4',4),row('1.1.3')]);
 try{const id=await h.open(),s=h.service.getState();assert.equal(s.version,'1.1.4');assert.equal(s.transition,true);assert.equal(s.channel,'DEV');assert.equal(s.notes,'Notes 1.1.4');assert.equal(JSON.parse(s.notesCatalog)[0].version,'1.1.4');assert(!JSON.stringify(h.msgs).includes('github_pat_test'));assert.equal(h.calls.length,0);
 await h.service.action(h.panel,id,'install');assert.equal(h.calls.length,0);
 await h.service.action(h.panel,id,'download');assert.deepEqual(h.downloads,[['visual-web-builder-1.1.4.vsix','github_pat_test']]);assert.equal(h.service.getState().phase,'ready');assert.equal(h.calls.length,0);
 await h.service.action(h.panel,id,'install');assert.equal(h.service.getState().phase,'done');assert.deepEqual(h.calls,['workbench.extensions.installExtension']);
 }finally{h.service.dispose();}
});
test('same-channel DEV remains default; explicit switch works and is blocked during staged install',async()=>{
 const h=harness([row(current),row('1.1.4',4),row('1.1.4-dev.51',51)]);
 try{const id=await h.open();assert.equal(h.service.getState().version,'1.1.4-dev.51');assert.equal(h.service.getState().publicVersion,'1.1.4');
 await h.service.action(h.panel,'stale','select-public');assert.equal(h.service.getState().version,'1.1.4-dev.51');
 await h.service.action(h.panel,id,'select-public');assert.equal(h.service.getState().version,'1.1.4');await h.service.check(true);assert.equal(h.service.getState().version,'1.1.4');
 await h.service.action(h.panel,id,'select-dev');assert.equal(h.service.getState().version,'1.1.4-dev.51');
 await h.service.action(h.panel,id,'select-public');await h.service.action(h.panel,id,'download');await h.service.action(h.panel,id,'select-dev');assert.equal(h.service.getState().version,'1.1.4');
 }finally{h.service.dispose();}
});
test('public clients require confirmation for DEV releases and invalid stable download never installs',async()=>{
 const h=harness([row('1.1.5-dev.1'),row('1.1.4')],'1.1.4');
 try{const id=await h.open();assert.equal(h.service.getState().phase,'current');await h.service.action(h.panel,id,'confirm-dev');assert.equal(h.service.getState().phase,'current');await h.service.action(h.panel,id,'select-dev');assert.equal(h.service.getState().phase,'confirm-dev');await h.service.action(h.panel,id,'download');assert.equal(h.downloads.length,0);await h.service.action(h.panel,id,'cancel-dev');assert.equal(h.service.getState().phase,'current');await h.service.action(h.panel,id,'select-dev');await h.service.action(h.panel,id,'confirm-dev');assert.equal(h.service.getState().version,'1.1.5-dev.1');assert.equal(h.service.getState().toDev,true);assert.equal(h.service.getState().notes,'Notes 1.1.5-dev.1');await h.service.action(h.panel,id,'select-public');assert.equal(h.service.getState().phase,'current');await h.service.action(h.panel,id,'select-dev');await h.service.action(h.panel,id,'confirm-dev');await h.service.action(h.panel,id,'download');assert.deepEqual(h.downloads,[['visual-web-builder-dev-1.1.5-dev.1.vsix',null]]);await h.service.action(h.panel,id,'install');assert.equal(h.service.getState().phase,'done');}finally{h.service.dispose();}
 const bad=harness([row('1.1.4')],current,'github_pat_test',Buffer.from('PK wrong fixture'));
 try{const id=await bad.open();await bad.service.action(bad.panel,id,'download');assert.equal(bad.service.getState().phase,'error');await bad.service.action(bad.panel,id,'install');assert.equal(bad.calls.length,0);}finally{bad.service.dispose();}
});

test('no rollback, empty alternative channel, cancel on close and installed-channel badge default',async()=>{
 const h=harness([row('1.1.4'),row('1.1.4-dev.99')],'1.1.5-dev.1');
 try{const id=await h.open();assert.equal(h.service.getState().phase,'current');await h.service.action(h.panel,id,'select-public');assert.equal(h.service.getState().selectedChannel,'Public');assert.equal(h.service.getState().available,false);assert.equal(h.service.getState().version,null);await h.service.action(h.panel,id,'select-dev');assert.equal(h.service.getState().selectedChannel,'DEV');}finally{h.service.dispose();}
 const pub=harness([row('1.1.4'),row('1.1.5-dev.1')],'1.1.4');try{let id=await pub.open();assert.equal(pub.service.getState().available,false);await pub.service.action(pub.panel,id,'select-dev');await pub.service.action(pub.panel,id,'close');assert.equal(pub.service.getState().selectedChannel,'Public');assert.equal(pub.service.getState().phase,'current');}finally{pub.service.dispose();}
});
