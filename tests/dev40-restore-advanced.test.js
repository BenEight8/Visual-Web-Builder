'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('clean reload disposes only restored VWB panels by default; opt-in remains available',async()=>{
 const src=read('src/extension/40-panel-lifecycle.part.js'),dm=read('src/extension/45-detached-mode.part.js'),life=read('src/extension/10-lifecycle.part.js');
 const p=require('../package.json');assert.equal(p.contributes.configuration.properties['visualWebBuilderDev.restoreWebviewsOnReload'].default,false);
 let enabled=false,closed=0,stopped=null;
 const ctx={vscode:{workspace:{getConfiguration:()=>({get:()=>enabled})}},stopAllPreviews:v=>{stopped=v},extensionShuttingDown:false};
 vm.createContext(ctx);
 vm.runInContext(life.slice(life.indexOf('function restoreWebviewsOnReload('),life.indexOf('function activate('))+'\n'+life.slice(life.indexOf('function deactivate()')),ctx);
 const panel={dispose(){closed++}};
 const restore=vm.runInContext('('+src.slice(src.indexOf('async function restorePreviewPanel('),src.indexOf('async function restorePreviewPanelImpl(')).trim()+')',ctx);
 const restoreDm=vm.runInContext('('+dm.slice(dm.indexOf('async function restoreDetachedPanel('),dm.indexOf('function detachedAction(')).trim()+')',ctx);
 await restore(panel,{});await restoreDm(panel,{});assert.equal(closed,2);
 ctx.deactivate();assert.equal(stopped,true);enabled=true;ctx.deactivate();assert.equal(stopped,false);
 ctx.restorePreviewPanelImpl=()=>42;assert.equal(await restore(panel,{}),42);assert.equal(closed,2);
 assert.ok(!src.includes('preview-renderer-probe'));
 assert.ok(src.includes('preferredPreviewColumn(null,null,false)'));
 assert.ok(src.indexOf('panel.webview.onDidReceiveMessage(async message')<src.indexOf('panel.webview.html=session.previewShell;'));
});
test('DM restoration never binds to a newly manually opened preview',()=>{
 const s=read('src/extension/45-detached-mode.part.js');
 assert.ok(s.includes('s.restoredFromSerializer&&s.panel&&s.serverPort&&s.previewShell'));
 assert.ok(s.includes('session.restoredFromSerializer&&record.entry'));
});
test('advanced bridge validates raw CSS and inner HTML, only in native DM',()=>{
 const s=read('src/extension/45-detached-mode.part.js'),a=s.indexOf('function detachedAction('),b=s.indexOf('function detachedSend(',a);
 const validate=vm.runInNewContext('('+s.slice(a,b).trim()+')',{detachedProperties:new Set()});
 const base={document:'a'.repeat(32),selection:2,action:'raw-css',property:'text-wrap',value:'balance'};
 assert.equal(validate(base,true).property,'text-wrap');assert.equal(validate(base,false),null);
 assert.equal(validate({...base,value:'red;display:none'},true),null);
 assert.equal(validate({...base,property:'x}'},true),null);
 assert.equal(validate({...base,action:'html',operation:'setInnerHtml',value:'<b>hello</b>'},true).operation,'setInnerHtml');
 assert.equal(validate({...base,action:'html',operation:'setInnerHtml',value:'x'.repeat(16385)},true),null);
 const tabs=read('src/client/runtime/09-inspector-tabs.part.jsfrag'),client=read('src/client/runtime/18-context-menu-and-boot.part.jsfrag');
 assert.ok(tabs.includes('if(NATIVE_DM){renderNativeAdvancedFields();return;}'));
 assert.ok(client.includes("case 'raw-css':if(dmNative&&canCssMutate()"));
 assert.ok(s.includes("action.operation==='setInnerHtml'&&!s.advanced?.innerEditable"));
});