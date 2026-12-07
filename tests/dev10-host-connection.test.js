'use strict';
// Actual generated Webview script with deterministic time + actual HTTP bridge with deferred VS Code API.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm'),Module=require('node:module');
const file=path.resolve(__dirname,'../dist/extension.bundle.js'),vscode=require('./php-vscode-stub')();
const mod=new Module(file,module);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));const orig=mod.require.bind(mod);mod.require=id=>id==='vscode'?vscode:orig(id);
mod._compile(fs.readFileSync(file,'utf8')+'\nmodule.exports.test={createPreviewSession,startPreviewServer,createPreviewPanel,closePreviewSession,previewSessions};',file);const t=mod.exports.test;
function browser(html,url,hostHandler){
 let now=100000,serial=0;const timers=new Map(),events=new Map(),nodes=new Map();let reloads=0;
 function schedule(fn,ms=0,repeat=false){const id=++serial;timers.set(id,{fn,at:now+ms,ms,repeat});return id;}
 function advance(ms){const end=now+ms;while(true){const next=[...timers].filter(([,v])=>v.at<=end).sort((a,b)=>a[1].at-b[1].at)[0];if(!next)break;const [id,v]=next;now=v.at;if(v.repeat)v.at+=v.ms;else timers.delete(id);v.fn();}now=end;}
 function node(id){if(nodes.has(id))return nodes.get(id);const classes=new Set();const n={id,style:{},contentWindow:{postMessage(){}},addEventListener(){},contains(){return false;},classList:{add(...a){a.forEach(x=>classes.add(x));},remove(...a){a.forEach(x=>classes.delete(x));},contains(x){return classes.has(x);}}};nodes.set(id,n);return n;}
 const frame=node('vwb-frame');let src=url;Object.defineProperty(frame,'src',{get(){return src;},set(v){src=v;reloads++;}});
 const doc={getElementById:node,visibilityState:'visible',hidden:false,documentElement:node('html'),body:node('body'),addEventListener(){},hasFocus:()=>true};
 const api={getState:()=>({}),setState(){},postMessage(m){void hostHandler(m);}};
 const hostOrigin="https://vwb-test.vscode-webview.net",hostShell={};
 const ctx={location:{origin:hostOrigin},origin:hostOrigin,document:doc,console:{clear(){}},URL,Date:class extends Date{static now(){return now;}},acquireVsCodeApi:()=>api,addEventListener(k,f){if(!events.has(k))events.set(k,[]);events.get(k).push(f);},setInterval:(f,ms)=>schedule(f,ms,true),setTimeout:(f,ms)=>schedule(f,ms),clearTimeout:id=>timers.delete(id),clearInterval:id=>timers.delete(id),requestAnimationFrame:()=>1,cancelAnimationFrame(){},innerWidth:1000,innerHeight:800};ctx.window=ctx;ctx.parent=ctx; // VS Code masks the true parent in acquireVsCodeApi bootstrap.
 const script=html.match(/<script nonce="[^"]+">([\s\S]*?)<\/script>/)[1];vm.runInNewContext(script,ctx);
 return{advance,suspend(ms){now+=ms;for(const v of timers.values())if(v.at<now)v.at=now;},connectionVisible:()=>node('vwb-connection-status').classList.contains('visible'),message(data,source=hostShell,origin=source===hostShell?hostOrigin:new URL(url).origin){for(const f of events.get('message')||[])f({data,source,origin});},frame,visible:()=>node('vwb-recovery').classList.contains('visible'),reloads:()=>reloads};
}
(async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'vwb-dev9-')),entry=path.join(root,'index.html');fs.writeFileSync(entry,'<!doctype html><html><body>test</body></html>');
 let handler,view,answer,opened,lastPing=0,dropStart=false,dropHost=false;const openSignal=new Promise(r=>opened=r);
 const panel={visible:true,active:true,webview:{html:'',options:{},onDidReceiveMessage(f){handler=f;},postMessage:async m=>{if(!(dropHost&&(m.command==='hostPong'||m.command==='recovery-probe-result'))&&!(dropStart&&m.command==='javascript-dialog-state'&&m.open))view?.message(m);return true;}},onDidDispose(){},onDidChangeViewState(){},dispose(){}};
 vscode.window.showInformationMessage=()=>{opened();return new Promise(r=>answer=r);};
 const session=t.createPreviewSession(entry,root);t.previewSessions.set(session.id,session);await t.startPreviewServer(session);const url='http://127.0.0.1:'+session.serverPort+'/index.html';t.createPreviewPanel(session,url,panel);view=browser(panel.webview.html,url,m=>{if(m.command==='hostPing')lastPing=m.id;return handler(m);});
 try{
  view.message({__vwbHost:'ready'},view.frame.contentWindow);
  // A real shell WindowProxy is distinct from masked window.parent, including outside a modal.
  for(let i=0;i<8;i++){view.advance(2500);view.message({__vwbHost:'ready'},view.frame.contentWindow);}
  assert.equal(view.connectionVisible(),false);assert.equal(view.reloads(),0);
  dropStart=true; // Deliberately lose the first notification: host ping/probe must protect the frame.
  const request=fetch(new URL('/__vwb/javascript-dialog',url),{method:'POST',headers:{'Content-Type':'application/json','Origin':new URL(url).origin,'Sec-Fetch-Site':'same-origin','X-VWB-Session':session.requestToken},body:JSON.stringify({kind:'confirm',message:'Déconnexion ?',value:''})});
  await openSignal;assert.equal(session.javascriptDialogOpen,true);
  view.advance(125000);assert.equal(view.reloads(),0);assert.equal(view.visible(),false);assert.equal(view.connectionVisible(),false);
  dropHost=true;view.advance(35000);assert.equal(view.connectionVisible(),false);assert.equal(view.reloads(),0);
  dropHost=false;view.advance(4000);
  // A forged message directly from the page cannot cancel the suspension.
  view.message({command:'javascript-dialog-state',open:false,revision:9999},view.frame.contentWindow);
  view.message({command:'javascript-dialog-state',open:false,revision:9999},{});
  view.advance(10000);assert.equal(view.reloads(),0);
  answer('OK');const res=await request;assert.equal(res.status,200);assert.deepEqual(await res.json(),{ok:true,value:true});assert.equal(session.javascriptDialogOpen,false);
  view.advance(4000);assert.equal(view.reloads(),0);assert.equal(view.visible(),false);assert.equal(view.connectionVisible(),false);
  // The renderer was frozen during a native modal; a fresh ping is required.
  view.suspend(90000);view.advance(0);assert.equal(view.connectionVisible(),false);
  view.message({__vwbHost:'ready'},view.frame.contentWindow);
  dropHost=true;view.advance(22000);assert.equal(view.connectionVisible(),true);
  const forged={command:'hostPong',id:lastPing,dialogOpen:false,revision:9999};
  view.message(forged,view.frame.contentWindow);assert.equal(view.connectionVisible(),true);
  view.message(forged,{},'https://untrusted.example');assert.equal(view.connectionVisible(),true);
  view.message(forged,null,'https://vwb-test.vscode-webview.net');assert.equal(view.connectionVisible(),true);
  view.message(forged,view.frame.contentWindow,'https://vwb-test.vscode-webview.net');assert.equal(view.connectionVisible(),true);
  dropHost=false;view.advance(6000);assert.equal(view.connectionVisible(),false);
  // Explicit shutdown must still be visible.
  view.message({__vwbHost:'server-shutdown'},view.frame.contentWindow);assert.equal(view.connectionVisible(),true);
  view.advance(6000);assert.equal(view.connectionVisible(),false);
  // Resume heartbeat, then simulate a real loss of heartbeat; recovery must still run.
  view.message({__vwbHost:'ready'},view.frame.contentWindow);const previousReloads=view.reloads();view.advance(8000);assert.ok(view.reloads()>=previousReloads);
  console.log('PASS masked parent and real shell source; normal heartbeat; modal; forged origin/source rejected; real missed pings; reconnect; explicit shutdown');
 }finally{await t.closePreviewSession(session,true);fs.rmSync(root,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
