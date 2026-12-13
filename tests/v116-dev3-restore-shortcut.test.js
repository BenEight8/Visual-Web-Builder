'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('native global editor picker has actual Ctrl bindings for both VWB panels',()=>{
 const keys=require('../package.json').contributes.keybindings.filter(k=>k.command.startsWith('workbench.action.quickOpen'));
 assert.equal(keys.length,4);
 for(const type of ['visualWebBuilderDev.preview','visualWebBuilderDev.detached']){
  const rows=keys.filter(k=>k.when.includes(type));
  assert.equal(rows.length,2);
  assert(rows.every(k=>k.when.includes('!inQuickOpen')));
  assert.equal(rows.find(k=>k.key==='ctrl+tab').command,'workbench.action.quickOpenPreviousRecentlyUsedEditor');
  assert.equal(rows.find(k=>k.key==='ctrl+shift+tab').command,'workbench.action.quickOpenLeastRecentlyUsedEditor');
 }
});
function setup(){
 const entry='/project/contact.php',panel={visible:true,viewColumn:2},record={entry,native:true,deadline:Date.now()+15000},pending=new Map([[panel,record]]),sessions=new Map(),calls=[],finishes=[];
 const ctx={pendingDmRestores:pending,extensionShuttingDown:false,restoreWebviewsOnReload:()=>true,vscode:{workspace:{isTrusted:true},window:{tabGroups:{all:[{tabs:[{input:{viewType:'visualWebBuilderDev.preview'}}]}]}},Uri:{file:fsPath=>({fsPath})}},previewFileKey:s=>s,previewSessions:sessions,previewOpeningByFile:new Map(),restorableFile:()=>true,dmPreviewPlacement:()=>({viewColumn:1,preserveFocus:true}),openPreviewForUri:async(uri,placement,restore)=>{calls.push([uri.fsPath,placement(),restore]);return {entryHtml:uri.fsPath,panel:{},serverPort:123,previewShell:'shell',restoredForDm:true};},finishDmRestore:(p,r,s)=>{finishes.push(s);pending.delete(p);},setTimeout:()=>1,Date};
 const source=read('src/extension/45-detached-mode.part.js');const a=source.indexOf('async function resumePendingDmRestore('),b=source.indexOf('async function restoreDetachedPanel(',a);
 const run=vm.runInNewContext(source.slice(a,b)+'\nresumePendingDmRestore',ctx);
 return {entry,panel,record,pending,sessions,calls,finishes,ctx,run};
}
test('missing background target is opened by exact saved path and bound to original DM',async()=>{
 const x=setup();await x.run(x.panel,x.record);
 assert.equal(x.calls.length,1);assert.equal(x.calls[0][0],x.entry);assert.equal(x.calls[0][2],true);assert.equal(x.finishes[0].entryHtml,x.entry);
});
test('native serializer wins and never opens a duplicate',async()=>{
 const x=setup(),session={entryHtml:x.entry,panel:{},serverPort:123,previewShell:'shell',restoredFromSerializer:true};x.sessions.set('live',session);
 await x.run(x.panel,x.record);assert.equal(x.calls.length,0);assert.equal(x.finishes[0],session);
});
test('a different active preview cannot become the restored DM target',async()=>{
 const x=setup();x.sessions.set('other',{entryHtml:'/project/about.php',panel:{},serverPort:123,previewShell:'shell',restoredFromSerializer:true});
 await x.run(x.panel,x.record);assert.equal(x.calls[0][0],x.entry);assert.equal(x.finishes[0].entryHtml,x.entry);
});
test('cancelled or untrusted restore does not open anything',async()=>{
 const x=setup();x.pending.clear();await x.run(x.panel,x.record);assert.equal(x.calls.length,0);
 const y=setup();y.ctx.vscode.workspace.isTrusted=false;await y.run(y.panel,y.record);assert.equal(y.calls.length,0);
});
