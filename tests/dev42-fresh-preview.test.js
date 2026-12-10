'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../src/extension/10-lifecycle.part.js'),'utf8');
test('fresh restore closes old tabs first, opens new previews without DM, skips closed/missing files',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'vwb-fresh-'));
 try{
 const a=path.join(root,'a.html'),b=path.join(root,'b.php'),c=path.join(root,'closed.html'),missing=path.join(root,'missing.html');for(const file of [a,b,c])fs.writeFileSync(file,'<p>test</p>');
 const oldPreview={input:{viewType:'visualWebBuilderDev.preview'}},oldDm={input:{viewType:'visualWebBuilderDev.detached'}},ordinary={input:{uri:{scheme:'file'}}};
 const sourceGroup={viewColumn:1,tabs:[ordinary]},ghost={viewColumn:2,tabs:[oldPreview,oldDm]};
 const api={all:[sourceGroup,ghost],activeTabGroup:ghost,async close(tabs,preserve){assert.equal(preserve,true);assert.equal(tabs.length,2);assert.ok(tabs.includes(oldPreview)&&tabs.includes(oldDm));ghost.tabs=[];}};
 const saved=new Map([['visualWebBuilderDev.freshPreviewFiles.v1',[a,a,b,c,missing]]]),opened=[],sessions=new Map();let startup;
 const context={subscriptions:[],workspaceState:{get:(k,d)=>saved.get(k)??d,update:async(k,v)=>saved.set(k,v)}};
 const ctx={fs,path,Date,Promise,extensionContext:context,extensionShuttingDown:false,previewSessions:sessions,previewFileKey:f=>path.resolve(f),setTimeout:(fn,ms)=>{if(ms===750)startup=fn;else queueMicrotask(fn);return 1;},clearTimeout(){},vscode:{workspace:{isTrusted:true,getConfiguration:()=>({get:(k,d)=>k==='restoreWebviewsOnReload'?false:d})},window:{tabGroups:api,setStatusBarMessage(){}},Uri:{file:fsPath=>({fsPath,scheme:'file'})}},openPreviewForUri:async(uri,placement)=>{assert.equal(ghost.tabs.length,0);assert.equal(placement.viewColumn,1);assert.equal(placement.preserveFocus,true);opened.push(uri.fsPath);const s={entryHtml:uri.fsPath,panel:{},serverPort:1234};sessions.set(uri.fsPath,s);return s;}};
 vm.createContext(ctx);vm.runInContext(source.slice(source.indexOf('function restoreWebviewsOnReload('),source.indexOf('function activate('))+'\nthis.getRestore=()=>freshPreviewRestore;',ctx);
 ctx.beginFreshPreviewRestore(context);assert.equal(typeof startup,'function');
 ctx.forgetFreshPreview(c);await ctx.restoreFreshPreviewFiles(ctx.getRestore());
 assert.deepEqual(opened,[a,b]);assert.equal(JSON.stringify(saved.get('visualWebBuilderDev.freshPreviewFiles.v1')),JSON.stringify([a,b]));
 sessions.delete(a);ctx.forgetFreshPreview(a);await ctx.persistOpenPreviewFiles();assert.equal(JSON.stringify(saved.get('visualWebBuilderDev.freshPreviewFiles.v1')),JSON.stringify([b]));
 assert.equal(ctx.freshPreviewGroup([{viewColumn:1,tabs:[oldDm]},{viewColumn:2,tabs:[]}],ghost),null);
 ctx.vscode.workspace.isTrusted=false;ctx.beginFreshPreviewRestore(context);assert.equal(ctx.getRestore(),null);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
test('native restoration is default, fresh fallback is available and startup activation is registered',()=>{
 const p=require('../package.json');assert.ok(p.activationEvents.includes('onStartupFinished'));assert.equal(p.contributes.configuration.properties['visualWebBuilderDev.restoreWebviewsOnReload'].default,true);assert.equal(p.contributes.configuration.properties['visualWebBuilderDev.restoreFreshPreviewsOnReload'].default,true);
});