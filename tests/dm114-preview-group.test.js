'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),Module=require('node:module');
const file=path.resolve(__dirname,'../dist/extension.bundle.js'),vscode=require('./php-vscode-stub')();
const mod=new Module(file,module);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));const orig=mod.require.bind(mod);mod.require=id=>id==='vscode'?vscode:orig(id);
mod._compile(fs.readFileSync(file,'utf8')+'\nmodule.exports.test={openPreviewForUri,preferredPreviewColumn,dmPreviewPlacement,previewSessions,idleDmSessions,stopAllPreviews};',file);const t=mod.exports.test;
const root=fs.mkdtempSync(path.join(os.tmpdir(),'vwb-group-'));const tab=(viewType)=>({input:{viewType}}),group=(viewColumn,tabs=[])=>({viewColumn,tabs});
const groups=[group(1),group(2),group(3,[tab('visualWebBuilderDev.detached')]),group(4)];
vscode.ViewColumn={One:1,Active:-1,Beside:-2};vscode.window.tabGroups={all:groups,activeTabGroup:groups[2]};vscode.workspace.getWorkspaceFolder=()=>({uri:{fsPath:root}});
const uri=name=>{const f=path.join(root,name);fs.writeFileSync(f,'<title>'+name+'</title>');return {scheme:'file',fsPath:f};};
const panels=[];vscode.window.createWebviewPanel=(type,title,placement)=>{const disposed=new Set();const panel={title,placement,viewColumn:typeof placement==='object'?placement.viewColumn:1,active:true,visible:true,webview:{html:'',postMessage:()=>Promise.resolve(true),onDidReceiveMessage:()=>({dispose(){}})},onDidDispose:f=>{disposed.add(f);return{dispose:()=>disposed.delete(f)}},onDidChangeViewState:()=>({dispose(){}}),dispose(){for(const f of disposed)f();},reveal(){}};panels.push(panel);return panel;};
(async()=>{try{
 assert.equal(t.preferredPreviewColumn(),undefined);
 const a=await t.openPreviewForUri(uri('a.html'));assert.equal(a.panel.placement,-1);
 a.panel.viewColumn=2;groups[1].tabs=[tab('visualWebBuilderDev.preview')];
 const b=await t.openPreviewForUri(uri('b.html'));assert.deepEqual(b.panel.placement,{viewColumn:2,preserveFocus:false});
 const dm={viewColumn:3};const idle={dmIdle:true,previousColumn:1,detached:{panel:dm}};t.idleDmSessions.add(idle);
 assert.deepEqual(t.dmPreviewPlacement(idle,dm),{viewColumn:2,preserveFocus:true});
 const c=await t.openPreviewForUri(uri('c.php'),()=>t.dmPreviewPlacement(idle,dm));assert.deepEqual(c.panel.placement,{viewColumn:2,preserveFocus:true});
 // Actual moved preview group wins over remembered column; restored group also counts.
 for(const s of [a,b,c])s.panel.viewColumn=4;groups[1].tabs=[];groups[3].tabs=[tab('visualWebBuilderDev.preview')];
 assert.equal(t.preferredPreviewColumn(idle,dm),4);
 const d=await t.openPreviewForUri(uri('d.html'));assert.equal(d.panel.placement.viewColumn,4);
 // No move of an already opened target in a separate group.
 a.panel.viewColumn=2;assert.equal(t.dmPreviewPlacement(idle,dm,a).viewColumn,2);
 // Missing column is not selected after native group closure. An idle controller does not create a split if a non-DM group exists.
 for(const s of [a,b,c,d])s.panel.viewColumn=9;groups[3].tabs=[];idle.previousColumn=9;
 assert.equal(t.preferredPreviewColumn(idle,dm),1);
 groups[1].tabs=[tab('visualWebBuilderDev.preview')];assert.equal(t.preferredPreviewColumn(idle,dm),2);
 t.idleDmSessions.delete(idle);
 console.log('PASS first preview, existing group, idle DM, HTML/PHP creation, moved groups, restored tabs, no stale column, preserveFocus');
 }finally{t.idleDmSessions.clear();await t.stopAllPreviews(true);fs.rmSync(root,{recursive:true,force:true});}})().catch(e=>{console.error(e);process.exitCode=1;});
