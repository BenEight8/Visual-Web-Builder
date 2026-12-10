'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),Module=require('node:module'),cp=require('node:child_process');
const file=path.resolve(__dirname,'../dist/extension.bundle.js'),vscode=require('./php-vscode-stub')();
let config={};vscode.workspace.getConfiguration=()=>({get:(k,v)=>config[k]??v});
const mod=new Module(file,module);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));const orig=mod.require.bind(mod);mod.require=id=>id==='vscode'?vscode:orig(id);
// The Docker helper captures execFile on module load. Retain the real gateway test while forwarding to the test's later CLI mock.
const realExec=cp.execFile;const forwardExec=(...args)=>(cp.execFile===forwardExec?realExec:cp.execFile)(...args);
cp.execFile=forwardExec;try{mod._compile(fs.readFileSync(file,'utf8')+'\nmodule.exports.test={openPreviewForUri,existingPhpBackend,previewEntryUrlPath,previewSessions,stopAllPreviews,phpSiblingPublicEntry};',file);}finally{cp.execFile=realExec;}
const t=mod.exports.test;
(async()=>{
const root=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'vwb-php02-internal-'))),www=path.join(root,'www'),pub=path.join(www,'public'),index=path.join(pub,'index.php'),nested=path.join(pub,'pages','contact.php'),thief=path.join(www,'src','App','Thief.php'),wizard=path.join(www,'src','App','Wizard.php');
for(const f of [index,nested,thief,wizard]){fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,f===thief?'<?php class Thief { function steal(){ echo "Le personnage vole."; } }':f===wizard?'<?php interface IWriterDevice { public function write(string $message): void; }':'<?php /* fixture */');}
fs.writeFileSync(path.join(root,'docker-compose.yml'),'services: {}');
let requests=[];const upstream=http.createServer((req,res)=>{requests.push(req.url);res.setHeader('content-type','text/html');if(['/index.php','/pages/contact.php'].includes(req.url))res.end('<title>Public project</title><p>OK</p>');else{res.statusCode=404;res.end('Not Found');}});await new Promise(r=>upstream.listen(0,'127.0.0.1',r));const port=upstream.address().port;
vscode.workspace.getWorkspaceFolder=()=>({uri:{fsPath:root}});vscode.ViewColumn={One:1,Active:-1,Beside:-2};vscode.window.tabGroups={all:[]};let panels=0;
vscode.Uri.file=fsPath=>({fsPath,scheme:'file'});
vscode.window.createWebviewPanel=()=>{panels++;const callbacks=[];return{active:true,visible:true,viewColumn:1,webview:{html:'',options:{},postMessage:async()=>true,onDidReceiveMessage(){return{dispose(){}}}},onDidDispose(f){callbacks.push(f);return{dispose(){}}},onDidChangeViewState(){return{dispose(){}}},dispose(){for(const f of callbacks)f()},reveal(){}}};
let mounts=[{Type:'bind',Source:www,Destination:'/var/www/html'}],env='/var/www/html/public',calls=0;
const run=async args=>{if(args[0]==='compose'){calls++;return JSON.stringify([{State:'running',ID:'fixture',Service:'www',Publishers:[{URL:'0.0.0.0',TargetPort:80,PublishedPort:port,Protocol:'tcp'}]}]);}if(args[0]==='inspect')return JSON.stringify(mounts);if(args[0]==='exec'&&args[2]==='printenv')return env;throw Error('not available');};
const oldExec=cp.execFile;cp.execFile=(command,args,options,callback)=>{run(args).then(result=>callback(null,result,''),error=>callback(error,'',''));};
try{
 const describe=entryHtml=>({entryHtml,rootDir:root});
 let detected=await t.existingPhpBackend(describe(thief),run);assert.equal(detected.webRoot,pub);assert.equal(detected.previewEntry,index);
 assert.equal((await t.existingPhpBackend(describe(nested),run)).previewEntry,undefined);
 mounts=[{Type:'bind',Source:pub,Destination:'/var/www/html/public'}];detected=await t.existingPhpBackend(describe(wizard),run);assert.equal(detected.previewEntry,index);
 mounts=[{Type:'bind',Source:www,Destination:'/var/www/html'}];env='/outside';await assert.rejects(t.existingPhpBackend(describe(thief),run),/aucun serveur/);
 env='/var/www/html/public';
 const before=calls;
 const a=await t.openPreviewForUri(vscode.Uri.file(thief));assert.equal(a.entryHtml,thief);assert.equal(t.previewEntryUrlPath(a),'/__vwb-php-source-preview');assert.equal(a.phpDocumentRoot,pub);assert.equal(panels,1);assert.equal(calls,before);
 const b=await t.openPreviewForUri(vscode.Uri.file(wizard));assert.notEqual(a,b);assert.equal(b.entryHtml,wizard);assert.equal(panels,2);assert.equal(calls,before);
 const dup=await t.openPreviewForUri(vscode.Uri.file(thief));assert.equal(dup,a);assert.equal(panels,2);
 const c=await t.openPreviewForUri(vscode.Uri.file(index));assert.equal(c.entryHtml,index);assert.equal(t.previewEntryUrlPath(c),'/index.php');assert.equal(panels,3);
 const page=await t.openPreviewForUri(vscode.Uri.file(nested));assert.equal(t.previewEntryUrlPath(page),'/pages/contact.php');assert.equal(panels,4);
 let r=await fetch('http://127.0.0.1:'+a.serverPort+t.previewEntryUrlPath(a));assert.equal(r.status,200);let html=await r.text();assert.match(html,/Le personnage vole/);assert.match(html,/data-vwb-php-text="literal"/);assert.match(html,/analyse statique/);assert.equal(requests.length,0);
 r=await fetch('http://127.0.0.1:'+b.serverPort+t.previewEntryUrlPath(b));assert.match(await r.text(),/Aucun echo littéral/);
 r=await fetch('http://127.0.0.1:'+a.serverPort+'/index.php');assert.equal(r.status,404);
 r=await fetch('http://127.0.0.1:'+c.serverPort+t.previewEntryUrlPath(c));assert.equal(r.status,200);assert.match(await r.text(),/Public project/);assert.equal(requests.at(-1),'/index.php');assert(!requests.some(p=>p.includes('src')||p.includes('..')));
 assert.throws(()=>t.previewEntryUrlPath({...c,entryHtml:thief}),/hors de la racine web/);
 console.log('PASS individual static PHP file preview, no Docker dependency, real public HTTP route, protected root and deduplication');
 }finally{cp.execFile=oldExec;await t.stopAllPreviews(true);await new Promise(r=>upstream.close(r));fs.rmSync(root,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
