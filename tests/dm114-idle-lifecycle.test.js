'use strict';
// Actual extension bundle, real local HTTP and PHP, VS Code panel/tab API stub.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),Module=require('node:module');
const file=path.resolve(__dirname,'../dist/extension.bundle.js'),vscode=require('./php-vscode-stub')();
const mod=new Module(file,module);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));const orig=mod.require.bind(mod);mod.require=id=>id==='vscode'?vscode:orig(id);
mod._compile(fs.readFileSync(file,'utf8')+'\nmodule.exports.test={openPreviewForUri,openDetachedController,acceptDetachedSnapshot,dmWebRows,dmOpenWebFiles,closePreviewSession,previewSessions,idleDmSessions,stopAllPreviews};',file);const t=mod.exports.test;
const root=fs.mkdtempSync(path.join(os.tmpdir(),'vwb-dmmp-'));const panels=[],groups=[{tabs:[]},{tabs:[]}];
class TabInputText{constructor(uri){this.uri=uri;}}
vscode.TabInputText=TabInputText;vscode.ViewColumn={One:1,Active:-1,Beside:-2};vscode.window.tabGroups={all:groups};vscode.workspace.getWorkspaceFolder=()=>({uri:{fsPath:root}});
const uri=name=>({scheme:'file',fsPath:path.join(root,name)});
function add(name,source,group=0){const u=uri(name);fs.writeFileSync(u.fsPath,source);const doc={uri:u,version:1,getText:()=>source};vscode.workspace.textDocuments.push(doc);groups[group].tabs.push({input:new TabInputText(u)});return u;}
function panelFactory(type,title,placement){const listeners=new Set(),disposeListeners=new Set();const panel={type,title,placement,viewColumn:typeof placement==='object'?placement.viewColumn:type.endsWith('detached')?2:1,active:true,visible:true,disposed:false,listeners,posted:[],webview:{html:'',options:{},postMessage(m){panel.posted.push(m);return Promise.resolve(true);},onDidReceiveMessage(f){listeners.add(f);return{dispose:()=>listeners.delete(f)}}},onDidDispose(f){disposeListeners.add(f);return{dispose:()=>disposeListeners.delete(f)}},onDidChangeViewState(){return{dispose(){}}},dispose(){this.disposed=true;for(const f of disposeListeners)f();},reveal(col,preserve){this.revealArgs=[col,preserve];if(col>0)this.viewColumn=col;}};panels.push(panel);return panel;}
vscode.window.createWebviewPanel=panelFactory;vscode.window.showWarningMessage=()=>{throw Error('unexpected global warning')};
const delay=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{try{
 const a=await t.openPreviewForUri(add('index.html','<title>Home</title><h1>Home</h1>'));
 const b=await t.openPreviewForUri(add('other.html','<title>Other</title>'));
 const c=await t.openPreviewForUri(add('third.html','<title>Third</title>'));
 await t.openDetachedController(a,true);await t.openDetachedController(b,true);
 const dm=a.detached.panel,other=b.detached.panel;const recv=(p,m)=>[...p.listeners][0](m);
 const ready=async(s)=>{await recv(s.detached.panel,{type:'ready'});t.acceptDetachedSnapshot(s,{channel:s.detached.channel,snapshot:{document:'a'.repeat(32),selection:0,available:true,edit:true,values:{}}});};
 await ready(a);await ready(b);await recv(dm,{type:'layout-save',layout:{__vwb_panel_width_v1:'900'}});
 await recv(dm,{type:'switch-preview'});await recv(dm,{type:'close-preview',id:'forged'});assert.equal(t.previewSessions.size,3);
 await recv(dm,{type:'close-preview',id:b.id});assert(b.disposed);assert(!other.disposed);assert(!dm.disposed);assert(a.detached.panel===dm);assert(!other.revealArgs,'no focus theft');assert.equal(t.idleDmSessions.size,1);
 await recv(dm,{type:'close-preview',id:a.id});assert(a.disposed);assert(!dm.disposed);assert.equal(dm.title,'VWB DM · Aucun aperçu');assert.equal(dm.listeners.size,1);assert.equal(t.idleDmSessions.size,2);
 await recv(dm,{type:'ready'});await recv(dm,{type:'switch-preview'});assert(dm.posted.at(-1).rows.some(x=>x.id===c.id));await recv(dm,{type:'switch-target',id:c.id,mode:'reuse'});assert(c.detached.panel===dm);assert.equal(c.detached.layout.__vwb_panel_width_v1,'900');assert.equal(t.idleDmSessions.size,1);assert.equal(c.panel.revealArgs,undefined,'already visible preview must not be revealed again');assert.equal(dm.revealArgs,undefined,'active DM keeps focus without a redundant reveal');assert.equal(dm.listeners.size,1);
 dm.dispose();assert(!c.disposed&&!c.detached);assert(!c.panel.disposed);assert.equal(t.previewSessions.size,1);
 await t.openDetachedController(c,true);const d=c.detached.panel;c.panel.dispose();assert(!d.disposed);assert.equal(d.title,'VWB DM · Aucun aperçu');assert.equal(t.idleDmSessions.size,2);
 // No preview or web tab: opening the list must send an empty inventory, not a notice.
 groups.forEach(g=>g.tabs=[]);await recv(d,{type:'ready'});const start=d.posted.length;
 await recv(d,{type:'switch-preview'});assert.deepEqual(d.posted.at(-1),{type:'preview-list',rows:[],refresh:false});
 assert(!d.posted.slice(start).some(m=>m.type==='local-notice'));
 const fresh=add('fresh.html','<title>Fresh</title>');await delay(900);
 assert.equal(d.posted.filter(m=>m.type==='preview-list').at(-1).rows[0].name,'fresh.html');
 groups.forEach(g=>g.tabs=[]);await delay(900);assert.deepEqual(d.posted.filter(m=>m.type==='preview-list').at(-1),{type:'preview-list',rows:[],refresh:true});
 await recv(d,{type:'chooser-closed'});const count=d.posted.filter(m=>m.type==='preview-list').length;add('later.php','<?php echo 1; ?>');await delay(900);assert.equal(d.posted.filter(m=>m.type==='preview-list').length,count);
 d.dispose();assert.equal(t.idleDmSessions.size,1);
 console.log('PASS independent DM/preview closure, idle controller, closing other target, rebind, layout, no reveal of other DM, stale id');
 }finally{await t.stopAllPreviews(true);fs.rmSync(root,{recursive:true,force:true});}})().catch(e=>{console.error(e);process.exitCode=1;});
