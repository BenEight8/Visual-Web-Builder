'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const vm=require('node:vm');
const crypto=require('node:crypto');
const {register,CHECK_INTERVAL,publicAssetUrl}=require('../src/extension/update-manager');
const {centerHtml}=require('../src/extension/update-center-html');
const bytes=Buffer.from('PK mock vsix');
const asset={id:37,name:'visual-web-builder-dev-1.1.4-dev.32.vsix',state:'uploaded',size:bytes.length,digest:'sha256:'+crypto.createHash('sha256').update(bytes).digest('hex')};
const release={draft:false,prerelease:true,tag_name:'v1.1.4-dev.32',assets:[asset],body:'<script>bad()</script>\n- test'};
function mockPanel(){const msgs=[],disposers=[];let receive;return {active:true,visible:true,msgs,webview:{html:'',postMessage(m){msgs.push(m);return Promise.resolve(true);},onDidReceiveMessage(fn){receive=fn;return {dispose(){}};}},onDidDispose(fn){disposers.push(fn);return {dispose(){}};},dispose(){for(const fn of disposers.splice(0))fn();},reveal(){},message(m){return receive(m);}};}
function harness(secret,opts={}){
 const commands=new Map(),panels=[],calls=[];let prompts=0,reads=0,stored=secret,installed=0;
 const vscode={env:{},ViewColumn:{Active:1},Uri:{file:p=>p},commands:{registerCommand:(name,fn)=>{commands.set(name,fn);return{};},executeCommand:async(name,arg)=>{calls.push(name);if(name==='workbench.extensions.installExtension'){assert.deepEqual(await fs.readFile(arg),bytes);installed++;}}},window:{createWebviewPanel(){const p=mockPanel();panels.push(p);return p;},showInputBox:async()=>{prompts++;return 'github_pat_test';}}};
 const context={extension:{packageJSON:{version:'1.1.4-dev.31'}},subscriptions:[],secrets:{get:async()=>{reads++;return stored;},store:async(k,v)=>{stored=v;},delete:async()=>{stored=null;}}};
 const list=async token=>{if(!token)throw Object.assign(Error('private'),{status:404});return [release];};
 const service=register(vscode,context,{disableTimer:true,listReleases:list,download:async(a,t,report)=>{assert.equal(a.id,37);assert.equal(t,stored);report(bytes.length);return bytes;},...opts});
 return {service,commands,panels,calls,get prompts(){return prompts;},get reads(){return reads;},get installed(){return installed;}};
}
test('silent startup check broadcasts only availability, never prompts for secret',async()=>{
 assert.equal(CHECK_INTERVAL,1800000);
 const h=harness(null),classic=mockPanel(),dm=mockPanel();
 try{h.service.watch(classic,'classic');h.service.watch(dm,'dm');await h.service.check(false);assert.equal(h.prompts,0);assert.equal(h.service.getState().phase,'auth');assert.equal(classic.msgs.at(-1).available,false);assert.equal(dm.msgs.at(-1).type,'vwb-update-status');assert.equal(h.panels.length,0);}finally{h.service.dispose();}
});
test('shared indicator, isolated install and reload, no implicit install',async()=>{
 const h=harness('github_pat_test'),classic=mockPanel(),dm=mockPanel();
 try{
  h.service.watch(classic,'classic');h.service.watch(dm,'dm');await h.service.check(false);
  assert.deepEqual(classic.msgs.at(-1),{command:'vwb-update-status',available:true});assert.deepEqual(dm.msgs.at(-1),{type:'vwb-update-status',available:true});
  assert.equal(h.installed,0);assert.equal(h.prompts,0);
  h.service.open();const p=h.panels[0];await p.message({action:'ready'});
  assert.equal(p.msgs.at(-1).state.version,'1.1.4-dev.32');assert.ok(!JSON.stringify(p.msgs).includes('github_pat_test'));
  p.active=false;await p.message({action:'install'});assert.equal(h.installed,0);
  p.active=true;await p.message({action:'install',url:'https://evil.example',version:'9.9.9'});assert.equal(h.installed,1);
  assert.equal(h.service.getState().phase,'done');assert.equal(h.service.getState().available,true);
  assert.ok(p.msgs.some(m=>m.state?.phase==='verify'));assert.ok(p.msgs.some(m=>m.state?.phase==='install'));
  await p.message({action:'reload'});assert.ok(h.calls.includes('workbench.action.reloadWindow'));
 }finally{h.service.dispose();}
});
test('private token prompt happens only on explicit Connect, never on auto-check',async()=>{
 const h=harness(null);try{await h.service.check(false);assert.equal(h.prompts,0);h.service.open();const p=h.panels[0];await p.message({action:'connect'});assert.equal(h.prompts,1);assert.equal(h.service.getState().phase,'available');}finally{h.service.dispose();}
});
test('center is CSP-isolated and its script parses; public downloads use fixed repository',()=>{
 const html=centerHtml('exampleNonce');
 assert.match(html,/default-src 'none'/);assert.match(html,/script-src 'nonce-exampleNonce'/);
 assert.ok(!html.includes('<iframe'));assert.ok(!html.includes('innerHTML'));
 const script=html.match(/<script nonce="exampleNonce">([\s\S]*?)<\/script>/)[1];new vm.Script(script);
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
 try{await h.service.check(false);await h.commands.get('visualWebBuilderDev.resetUpdateToken')();const p=h.panels[0];assert.equal(h.service.getState().phase,'reset');await p.message({action:'cancel-reset'});assert.equal(h.service.getState().phase,'available');await h.commands.get('visualWebBuilderDev.resetUpdateToken')();await p.message({action:'reset-token'});assert.equal(h.service.getState().phase,'auth');assert.equal(h.service.getState().available,false);}finally{h.service.dispose();}
});
