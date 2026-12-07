'use strict';
// Actual preview HTTP server and generated webview host; editor API stub only.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),Module=require('node:module');
const file=path.resolve(__dirname,'../dist/extension.bundle.js'),vscode=require('./php-vscode-stub')();
const mod=new Module(file,module);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));const orig=mod.require.bind(mod);mod.require=id=>id==='vscode'?vscode:orig(id);
mod._compile(fs.readFileSync(file,'utf8')+'\nmodule.exports.test={createPreviewSession,startPreviewServer,createPreviewPanel,closePreviewSession,previewSessions};',file);const t=mod.exports.test;
(async()=>{
const root=fs.mkdtempSync(path.join(os.tmpdir(),'vwb-dm-reload-')),entry=path.join(root,process.argv.includes('--html')?'index.html':'index.php');
fs.writeFileSync(entry,'<!doctype html><html><head><title>DM reload fixture</title></head><body><main><h1>Page visible</h1></main></body></html>');
const panel={visible:true,active:true,webview:{html:'',options:{},onDidReceiveMessage(){},postMessage:async()=>true},onDidDispose(){},onDidChangeViewState(){},dispose(){}};
const session=t.createPreviewSession(entry,root);t.previewSessions.set(session.id,session);await t.startPreviewServer(session);const url='http://127.0.0.1:'+session.serverPort+'/'+path.basename(entry);t.createPreviewPanel(session,url,panel);
console.log(JSON.stringify({url,html:panel.webview.html}));
let closed=false;async function close(){if(closed)return;closed=true;session.detached=null;await t.closePreviewSession(session,true);fs.rmSync(root,{recursive:true,force:true});process.exit(0);}process.stdin.on('end',close);process.on('SIGTERM',close);
require('node:readline').createInterface({input:process.stdin}).on('line',line=>{if(line==='on'){session.detached={native:true,channel:'b'.repeat(32)};console.log('on');}else if(line==='off'){session.detached=null;console.log('off');}else if(line==='close')void close();});
})().catch(e=>{console.error(e);process.exit(1);});
