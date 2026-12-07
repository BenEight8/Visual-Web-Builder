'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('renderer recovery reuses same panel and ignores healthy or modal-blocked webviews',async()=>{
 const src=read('src/extension/40-panel-lifecycle.part.js'),a=src.indexOf('async function ensurePreviewRenderer('),b=src.indexOf('function createPreviewPanel(',a);
 const ctx={crypto:require('node:crypto'),Date,Promise,setTimeout:fn=>{queueMicrotask(fn)},vscode:{window:{setStatusBarMessage(){}}}};
 const recover=vm.runInNewContext('('+src.slice(a,b).trim()+')',ctx);
 const panel={visible:true,webview:{html:'broken',async postMessage(){return true;}}},s={panel,previewShell:'restored'};
 await recover(s);assert.equal(panel.webview.html,'restored');
 panel.webview.html='healthy';s.rendererRepairAt=0;panel.webview.postMessage=async()=>{s.rendererProbe.answered=true;return true;};
 await recover(s);assert.equal(panel.webview.html,'healthy');
 s.javascriptDialogOpen=true;panel.webview.postMessage=async()=>{throw Error('must not probe');};await recover(s);assert.equal(panel.webview.html,'healthy');
 assert.ok(src.includes('if(openingInProgress){const restored=await openingInProgress'));
 assert.ok(src.indexOf('panel.webview.onDidReceiveMessage(async message')<src.indexOf('panel.webview.html=session.previewShell;\n  if(restoredPanel'));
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