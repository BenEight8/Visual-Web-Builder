'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const vm=require('node:vm');
const crypto=require('node:crypto');
const {register,CHECK_INTERVAL,publicAssetUrl}=require('../src/extension/update-manager');
const {mountUpdatePopup}=require('../src/extension/update-popup');
const bytes=Buffer.from('PK mock vsix');
const asset={id:37,name:'visual-web-builder-dev-1.1.4-dev.32.vsix',state:'uploaded',size:bytes.length,digest:'sha256:'+crypto.createHash('sha256').update(bytes).digest('hex')};
const release={draft:false,prerelease:true,tag_name:'v1.1.4-dev.32',assets:[asset],body:'<script>bad()</script>\n- test'};
function mockPanel(){const msgs=[],disposers=[];let receive;return {active:true,visible:true,msgs,webview:{html:'',postMessage(m){msgs.push(m);return Promise.resolve(true);},onDidReceiveMessage(fn){receive=fn;return {dispose(){}};}},onDidDispose(fn){disposers.push(fn);return {dispose(){}};},dispose(){for(const fn of disposers.splice(0))fn();},reveal(){},message(m){return receive(m);}};}
function harness(secret,opts={}){
 const commands=new Map(),panels=[],calls=[];let prompts=0,reads=0,stored=secret,installed=0;
 const vscode={env:{},ViewColumn:{Active:1},Uri:{file:p=>p},commands:{registerCommand:(name,fn)=>{commands.set(name,fn);return{};},executeCommand:async(name,arg)=>{calls.push(name);if(name==='workbench.extensions.installExtension'){assert.deepEqual(await fs.readFile(arg),bytes);installed++;}}},window:{createWebviewPanel(){assert.fail('Update must not create another editor tab');},showInputBox:async()=>{prompts++;return 'github_pat_test';}}};
 const context={extension:{packageJSON:{version:'1.1.4-dev.31'}},subscriptions:[],secrets:{get:async()=>{reads++;return stored;},store:async(k,v)=>{stored=v;},delete:async()=>{stored=null;}}};
 const list=async token=>{if(!token)throw Object.assign(Error('private'),{status:404});return [release];};
 const service=register(vscode,context,{disableTimer:true,listReleases:list,download:async(a,t,report)=>{assert.equal(a.id,37);assert.equal(t,stored);report(bytes.length);return bytes;},...opts});
 return {service,commands,panels,calls,get prompts(){return prompts;},get reads(){return reads;},get installed(){return installed;}};
}
test('silent startup check broadcasts only availability, never prompts for secret',async()=>{
 assert.equal(CHECK_INTERVAL,20000);
 const h=harness(null),classic=mockPanel(),dm=mockPanel();
 try{h.service.watch(classic,'classic');h.service.watch(dm,'dm');await h.service.check(false);assert.equal(h.prompts,0);assert.equal(h.service.getState().phase,'auth');assert.equal(classic.msgs.at(-1).available,false);assert.equal(dm.msgs.at(-1).type,'vwb-update-status');assert.equal(h.panels.length,0);}finally{h.service.dispose();}
});
test('shared indicator, isolated install and reload, no implicit install',async()=>{
 const h=harness('github_pat_test'),classic=mockPanel(),dm=mockPanel();
 try{
  h.service.watch(classic,'classic');h.service.watch(dm,'dm');await h.service.check(false);
  assert.deepEqual(classic.msgs.at(-1),{command:'vwb-update-status',available:true,stage:'download'});assert.deepEqual(dm.msgs.at(-1),{type:'vwb-update-status',available:true,stage:'download'});
  assert.equal(h.installed,0);assert.equal(h.prompts,0);
  const p=classic;h.service.open(p,{left:10,right:30,top:200,bottom:220,panelTop:180,panelBottom:400});const opened=p.msgs.at(-1),id=opened.instance;
  assert.equal(opened.state.version,'1.1.4-dev.32');assert.ok(!JSON.stringify(p.msgs).includes('github_pat_test'));assert.equal(opened.command,'vwb-update-popup');assert.equal(opened.anchor.panelTop,180);
  await h.service.action(dm,id,'install');await h.service.action(p,'stale','install');assert.equal(h.installed,0);
  p.active=false;await h.service.action(p,id,'install');assert.equal(h.installed,0);
  p.active=true;await h.service.action(p,id,'install');assert.equal(h.installed,0);
  await h.service.action(p,id,'download');assert.equal(h.installed,0);assert.equal(h.service.getState().phase,'ready');
  assert.equal(h.service.getState().indicator,'install');assert.equal(dm.msgs.at(-1).stage,'install');
  await h.service.action(p,id,'install');assert.equal(h.installed,1);assert.equal(h.service.getState().indicator,'reload');assert.equal(dm.msgs.at(-1).stage,'reload');
  assert.equal(h.service.getState().phase,'done');assert.equal(h.service.getState().available,true);
  assert.ok(p.msgs.some(m=>m.state?.phase==='verify'));assert.ok(p.msgs.some(m=>m.state?.phase==='install'));
  await h.service.action(p,id,'reload');assert.ok(h.calls.includes('workbench.action.reloadWindow'));
 }finally{h.service.dispose();}
});
test('private token prompt happens only on explicit Connect, never on auto-check',async()=>{
 const h=harness(null);try{await h.service.check(false);assert.equal(h.prompts,0);const p=mockPanel();h.service.watch(p,'classic');h.service.open(p);await h.service.action(p,p.msgs.at(-1).instance,'connect');assert.equal(h.prompts,1);assert.equal(h.service.getState().phase,'available');}finally{h.service.dispose();}
});
test('popup source parses and uses isolated text-only UI; public downloads use fixed repository',()=>{
 const script=mountUpdatePopup.toString();new vm.Script('('+script+')');
 assert.ok(script.includes("attachShadow({mode:'closed'})"));assert.ok(script.includes('e.isTrusted'));assert.ok(!script.includes('innerHTML'));assert.ok(!script.includes('acquireVsCodeApi'));
 assert.equal(publicAssetUrl({name:'visual-web-builder-1.1.5.vsix'}),'https://github.com/BenEight8/Visual-Web-Builder/releases/download/v1.1.5/visual-web-builder-1.1.5.vsix');
 assert.throws(()=>publicAssetUrl({name:'../bad.vsix'}));
});

test('badge relay is read-only and the animated dot does not affect toolbar layout',async()=>{
 const path=require('node:path');
 const read=p=>fs.readFile(path.join(__dirname,'..',p),'utf8');
 const [classic,dm,client,css]=await Promise.all(['src/extension/40-panel-lifecycle.part.js','src/extension/45-detached-mode.part.js','src/client/runtime/00-bootstrap.part.jsfrag','src/client/overlay.css'].map(read));
 assert.ok(classic.includes("executeCommand('visualWebBuilderDev.watchUpdateStatus',panel,'classic')"));
 assert.ok(dm.includes("executeCommand('visualWebBuilderDev.watchUpdateStatus',panel,'dm')"));
 assert.ok(client.includes("event.source!==window.parent||event.data?.__vwbUpdateStatus!==true"));
 assert.ok(client.includes("classList.toggle('vwb-update-available',available)"));
 assert.match(css,/vwb-update-available::after\{\s*content:'';position:absolute;top:-3px;right:-3px/);
 assert.ok(css.includes('vwb-update-enter .24s ease both,vwb-update-pulse'));
});
test('reset token asks for explicit confirmation in the isolated center',async()=>{
 const h=harness('github_pat_test');
 try{const p=mockPanel();h.service.watch(p,'classic');await h.service.check(false);await h.commands.get('visualWebBuilderDev.resetUpdateToken')();const id=p.msgs.at(-1).instance;assert.equal(h.service.getState().phase,'reset');await h.service.action(p,id,'cancel-reset');assert.equal(h.service.getState().phase,'available');await h.commands.get('visualWebBuilderDev.resetUpdateToken')();await h.service.action(p,id,'reset-token');assert.equal(h.service.getState().phase,'auth');assert.equal(h.service.getState().available,false);}finally{h.service.dispose();}
});

test('closing popup preserves preview and invalidates previous actions',async()=>{
 const h=harness('github_pat_test'),p=mockPanel();
 try{h.service.watch(p,'classic');await h.service.check(false);h.service.open(p);const id=p.msgs.at(-1).instance;
  await h.service.action(p,id,'close');assert.equal(p.msgs.at(-1).open,false);assert.equal(p.msgs.at(-1).instance,id);
  await h.service.action(p,id,'install');assert.equal(h.installed,0);
  assert.equal(h.service.getState().available,true);
  // A palette reopen uses the existing active preview, never a new editor.
  h.service.open();const next=p.msgs.at(-1);assert.equal(next.open,true);assert.notEqual(next.instance,id);assert.equal(next.state.phase,'available');
  h.service.open(p);assert.equal(p.msgs.at(-1).open,false);assert.equal(h.panels.length,0);
 }finally{h.service.dispose();}
});
test('only the trusted parent handles popup actions and child sends only open or dismiss',async()=>{
 const path=require('node:path');
 const read=p=>fs.readFile(path.join(__dirname,'..',p),'utf8');
 const [classic,dm,child,manager]=await Promise.all(['src/extension/40-panel-lifecycle.part.js','src/extension/45-detached-mode.part.js','src/client/runtime/00-bootstrap.part.jsfrag','src/extension/update-manager.js'].map(read));
 assert.match(classic,/if\(e\.data\?\.command==='vwb-update-popup'\)\{\s*if\(!isTrustedHostMessage\(e\)\)return;\s*if\(e\.data\.open===true\)settingsPopup\?\.dismiss\(\);\s*if\(e\.data\.open===true&&!updatePopup\)/);
 assert.ok(classic.includes("executeCommand('visualWebBuilderDev.updatePopupAction',panel,message.instance,message.action)"));
 assert.match(dm,/if\(d\.type==='vwb-update-popup'\)\{if\(e\.source!==window&&e\.origin===window\.origin\)\{if\(d\.open===true\)settingsPopup\?\.dismiss\(\);if\(d\.open===true&&!updatePopup/);
 assert.ok(child.includes("panelTop:p.top,panelBottom:p.bottom"));
 assert.ok(!child.includes('vwb-update-popup-action'));assert.ok(!manager.includes('createWebviewPanel'));
 assert.ok(manager.includes('target!==panel||!popupInstance||instance!==popupInstance'));
});

test('verified download survives closing the popup and refuses implicit install',async()=>{
 const h=harness('github_pat_test'),p=mockPanel();try{h.service.watch(p,'classic');await h.service.check(false);h.service.open(p);
 let id=p.msgs.at(-1).instance;await h.service.action(p,id,'download');assert.equal(h.installed,0);assert.equal(h.service.getState().indicator,'install');
 await h.service.action(p,id,'close');await h.service.check(false);h.service.open();id=p.msgs.at(-1).instance;
 assert.equal(h.service.getState().phase,'ready');await h.service.action(p,id,'install');assert.equal(h.installed,1);
 }finally{h.service.dispose();}
});
test('failed checksum never turns the badge green or permits installation',async()=>{
 const h=harness('github_pat_test',{download:async()=>Buffer.from('PK wrong vsix')}),p=mockPanel();try{h.service.watch(p,'classic');await h.service.check(false);h.service.open(p);
 const id=p.msgs.at(-1).instance;await h.service.action(p,id,'download');assert.equal(h.service.getState().phase,'error');assert.equal(h.service.getState().indicator,'download');await h.service.action(p,id,'install');assert.equal(h.installed,0);
 }finally{h.service.dispose();}
});

test('blue and green states share the same pulse and cross the trusted preview bridges',async()=>{
 const path=require('node:path');
 const read=p=>fs.readFile(path.join(__dirname,'..',p),'utf8');
 const [classic,dm,client,css,popup]=await Promise.all(['src/extension/40-panel-lifecycle.part.js','src/extension/45-detached-mode.part.js','src/client/runtime/00-bootstrap.part.jsfrag','src/client/overlay.css','src/extension/update-popup.js'].map(read));
 assert.ok(classic.includes('available:updateAvailable,stage:updateStage'));assert.ok(dm.includes("['none','download','install','reload'].includes(d.stage)"));
 assert.ok(client.includes("classList.toggle('vwb-update-ready',stage==='install'||stage==='reload')"));
 assert.ok(css.includes('--vwb-update-dot:#69b8ff'));assert.ok(css.includes('--vwb-update-dot:#67d6a0'));
 assert.ok(css.includes('vwb-update-enter .24s ease both,vwb-update-pulse 2.2s'));
 assert.ok(popup.includes("s.phase==='ready'?'Installer':'Télécharger'"));
});


test('automatic checks detect newly published DEV without popup and reuse authenticated quota',async()=>{
 const tokens=[];let rows=[];
 const h=harness('github_pat_test',{listReleases:async token=>{tokens.push(token);return rows;}}),classic=mockPanel(),dm=mockPanel();
 try{h.service.watch(classic,'classic');h.service.watch(dm,'dm');await h.service.check(false);
 assert.equal(h.service.getState().indicator,'none');rows=[release];await h.service.check(false);
 assert.deepEqual(tokens,['github_pat_test','github_pat_test']);
 assert.equal(h.prompts,0);assert.equal(h.installed,0);
 assert.deepEqual(classic.msgs.at(-1),{command:'vwb-update-status',available:true,stage:'download'});
 assert.deepEqual(dm.msgs.at(-1),{type:'vwb-update-status',available:true,stage:'download'});
 const n=classic.msgs.length;await h.service.check(false);assert.equal(classic.msgs.length,n+1);
 }finally{h.service.dispose();}
});
test('anonymous and rate-limited checks are throttled, not repeated every 20 seconds',async()=>{
 let calls=0;const h=harness(null,{listReleases:async()=>{calls++;throw Object.assign(Error('private'),{status:404});}});
 try{await h.service.check(false);await h.service.check(false);assert.equal(calls,1);}finally{h.service.dispose();}
 let rateCalls=0;const rate=harness('github_pat_test',{listReleases:async()=>{rateCalls++;throw Object.assign(Error('rate'),{status:429,rateLimited:true,retryAt:Date.now()+60000});}});
 try{await rate.service.check(false);await rate.service.check(false);await rate.service.check(true);assert.equal(rateCalls,1);}finally{rate.service.dispose();}
});
test('unchanged background checks do not rebuild open update popup',async()=>{
 const h=harness('github_pat_test'),p=mockPanel();try{h.service.watch(p,'classic');await h.service.check(false);h.service.open(p);
 const before=p.msgs.filter(x=>x.command==='vwb-update-popup').length;await h.service.check(false);
 assert.equal(p.msgs.filter(x=>x.command==='vwb-update-popup').length,before);
 }finally{h.service.dispose();}
});

test('inactive but visible popup is resynchronised and can retry download without reopening',async()=>{
 const h=harness('github_pat_test'),p=mockPanel();try{h.service.watch(p,'classic');await h.service.check(false);h.service.open(p);const id=p.msgs.at(-1).instance;const before=p.msgs.length;
 p.active=false;await h.service.action(p,id,'download');assert.equal(h.service.getState().phase,'available');assert.equal(p.msgs.length,before+1);assert.equal(p.msgs.at(-1).instance,id);assert.equal(p.msgs.at(-1).state.phase,'available');
 p.active=true;await h.service.action(p,id,'download');assert.equal(h.service.getState().phase,'ready');assert.equal(h.installed,0);
 }finally{h.service.dispose();}
});
