'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),Module=require('node:module');
const file=path.resolve(__dirname,'../dist/extension.bundle.js'),vscode=require('./php-vscode-stub')();
let config={};vscode.workspace.getConfiguration=()=>({get:(k,v)=>config[k]??v});
const mod=new Module(file,module);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));const orig=mod.require.bind(mod);mod.require=id=>id==='vscode'?vscode:orig(id);
mod._compile(fs.readFileSync(file,'utf8')+'\nmodule.exports.test={createPreviewSession,startPreviewServer,closePreviewSession,previewSessions,noteWorkspaceDocumentChange,queueWorkspaceDocumentChange,runInPreviewSession};',file);const t=mod.exports.test;
(async()=>{
const root=fs.mkdtempSync(path.join(os.tmpdir(),'vwb-source-')),www=path.join(root,'www'),pub=path.join(www,'public'),assets=path.join(pub,'assets');fs.mkdirSync(assets,{recursive:true});
const entry=path.join(pub,'index.php'),css=path.join(assets,'style.css');fs.writeFileSync(entry,'<?php echo "private";');fs.writeFileSync(css,'.flash{color:red}');
let servedOverride=null,requests=0;
const upstream=http.createServer((req,res)=>{if(req.url.startsWith('/assets/style.css')){assert.equal(req.headers['cache-control'],'no-cache');res.setHeader('content-type','text/css');return res.end(servedOverride??fs.readFileSync(css));}requests++;res.setHeader('content-type','text/html');res.end('<title>Docker</title><p class="flash">'+requests+'</p>');});await new Promise(r=>upstream.listen(0,'127.0.0.1',r));
config={phpExistingServerUrl:`http://127.0.0.1:${upstream.address().port}`,phpDocumentRoot:'www'};const s=t.createPreviewSession(entry,root);t.previewSessions.set(s.id,s);
try{await t.startPreviewServer(s);assert.equal(s.phpDocumentRoot,www);const base='http://127.0.0.1:'+s.serverPort;
const call=async(route,payload)=>(await fetch(base+'/__vwb/'+route,{method:'POST',headers:{'content-type':'application/json','x-vwb-session':s.requestToken},body:JSON.stringify(payload)})).json();const rule={href:base+'/assets/style.css?__vwb_live=123',selector:'.flash',ancestors:[]};
let info=await call('php-css-source',rule);assert.equal(info.ok,true,JSON.stringify(info));assert.equal(info.file,'www/public/assets/style.css');assert.equal((await call('php-css-reveal',{...rule,digest:info.digest})).ok,true);assert.equal(vscode.lastRevealed.file,css);
assert.equal((await call('php-css-apply',{...rule,digest:info.digest,property:'color',value:'blue'})).ok,true);assert.equal(fs.readFileSync(css,'utf8'),'.flash{color:blue}');
const wrong=path.join(www,'assets','style.css');fs.mkdirSync(path.dirname(wrong));fs.writeFileSync(wrong,'.flash{color:green}');info=await call('php-css-source',rule);assert.equal(info.file,'www/public/assets/style.css');assert.equal((await call('php-css-apply',{...rule,digest:info.digest,property:'color',value:'orange'})).ok,true);assert.equal(fs.readFileSync(wrong,'utf8'),'.flash{color:green}');
// Identical files are ambiguous if the root was auto-detected, not chosen.
config={phpExistingServerUrl:config.phpExistingServerUrl};fs.writeFileSync(wrong,fs.readFileSync(css));assert.match((await call('php-css-source',rule)).error,/Plusieurs fichiers/);fs.unlinkSync(wrong);
servedOverride='.flash{color:black}';assert.match((await call('php-css-source',rule)).error,/CSS servi différent/);servedOverride=null;
// A save during a queued mutation/request must not be overwritten on completion.
const old=s.changeVersion;let release;const blocker=t.runInPreviewSession(s,()=>new Promise(r=>{release=r;}));while(!release)await new Promise(r=>setImmediate(r));const saving=t.queueWorkspaceDocumentChange(entry,false,true,true);const style=t.queueWorkspaceDocumentChange(css,false,true,true);release();await Promise.all([blocker,saving,style]);assert.equal(s.changeVersion,old+2);assert.equal(s.phpPageRevision,1);assert.equal(s.lastWorkspaceChange.kind,'style');
const version=await (await fetch(base+'/__vwb/version')).json();assert.equal(version.phpPageRevision,1);assert.equal(version.version,s.changeVersion);const html=await (await fetch(base+'/')).text();assert.match(html,new RegExp('"phpRenderedVersion":'+version.version));assert.match(html,/"phpPageRevision":1/);
console.log('PASS wrong Apache root, verified CSS fallback, reveal, write target, ambiguity and content guards, queued saves, PHP revision independent of CSS');
}finally{await t.closePreviewSession(s,true);await new Promise(r=>upstream.close(r));fs.rmSync(root,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
