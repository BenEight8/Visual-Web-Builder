// Standalone host stub for the Chromium smoke test. Uses real PHP + VWB HTTP gateway.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),Module=require('node:module');
const file=path.resolve(__dirname,'../dist/extension.bundle.js');
const vscode=require('./php-vscode-stub')();
vscode.Position=class Position{constructor(line,character){this.line=line;this.character=character;this.offset=0;}};
const openDoc=vscode.workspace.openTextDocument;vscode.workspace.openTextDocument=async uri=>{const doc=await openDoc(uri);Object.defineProperty(doc,'lineCount',{get:()=>doc.getText().split('\n').length});doc.lineAt=i=>{const lines=doc.getText().split('\n');const offset=lines.slice(0,i+1).join('\n').length+(i<lines.length-1?1:0);return {rangeIncludingLineBreak:{end:doc.positionAt(offset)}};};return doc;};
const mod=new Module(file,module);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));const orig=mod.require.bind(mod);mod.require=id=>id==='vscode'?vscode:orig(id);
mod._compile(fs.readFileSync(file,'utf8')+'\nmodule.exports.test={createPreviewSession,startPreviewServer,closePreviewSession,noteWorkspaceDocumentChange,previewSessions};',file);
const t=mod.exports.test;
(async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'vwb-php-browser-'));
 const htmlMode=process.argv.includes('--html');const entry=path.join(root,htmlMode?'index.html':'index.php'),inc=path.join(root,'data.inc');
 fs.writeFileSync(entry,`<?php require 'data.inc'; ?><!doctype html><html><head><meta charset="utf-8"><title>PHP test</title><link rel="stylesheet" href="style.css"></head><body><main><h1 id="title"><?= htmlspecialchars($title) ?></h1><?php foreach([1,2,3] as $n): ?><p class="item">Produit <?= $n ?></p><?php endforeach; ?><p class="flash">Message</p><a id="link" href="second.php">Lien</a></main></body></html>`);
 fs.writeFileSync(inc,"<?php $title='Bonjour PHP';");fs.writeFileSync(path.join(root,'style.css'),'h1{color:rgb(20,30,40)} .item{color:blue;width:100px} .flash{color:red} .flash{color:blue}');fs.writeFileSync(path.join(root,'second.php'),'<h1>Deuxième page</h1>');fs.writeFileSync(path.join(root,'second.html'),'<h1>Deuxième page</h1>');
 fs.writeFileSync(path.join(root,'login.php'),`<?php if ($_SERVER['REQUEST_METHOD']==='POST' && ($_POST['user']??'')==='demo') { header('Location: /success.php',true,303); exit; } ?><!doctype html><html><body><form method="post"><input name="user"><button>Connexion</button></form></body></html>`);
 fs.writeFileSync(path.join(root,'success.php'),'<!doctype html><html><body><h1>Connexion réussie</h1></body></html>');
 if(process.argv.includes('--form-gesture')){
   fs.writeFileSync(entry,`<!doctype html><html><head><title>PHP form gestures</title><link rel="stylesheet" href="style.css"></head><body><main><form id="form-target"><label for="name">Prénom</label><input id="name"><label for="message">Message</label><textarea id="message"></textarea><button type="button" id="unique">Bouton unique</button></form></main></body></html>`);
   fs.writeFileSync(path.join(root,'style.css'),'*{box-sizing:border-box} form{display:grid;gap:12px;width:460px;margin:50px} input, textarea{border:1px solid #ccc;padding:10px;width:100%} #unique{background:#dae6fa;width:180px;height:40px}');
 }
 if(htmlMode)fs.writeFileSync(entry,'<!doctype html><html><head><title>HTML test</title><link rel="stylesheet" href="style.css"></head><body><main><h1 id="title" style="width:200px">HTML title</h1><p class="flash">Message</p></main></body></html>');
 if(process.argv.includes('--family-short'))fs.writeFileSync(entry,'<!doctype html><html><head><title>Family test</title><link rel="stylesheet" href="style.css"></head><body><p id="short" style="width:300px;padding:24px">Message <span>one</span><span>two</span></p></body></html>');
 const session=t.createPreviewSession(entry,root);t.previewSessions.set(session.id,session);await t.startPreviewServer(session);
 let closed=false;async function close(){if(closed)return;closed=true;await t.closePreviewSession(session,true);fs.rmSync(root,{recursive:true,force:true});process.exit(0);}
 process.on('SIGTERM',close);process.on('SIGINT',close);process.stdin.on('end',close);
 require('node:readline').createInterface({input:process.stdin}).on('line',line=>{if(line==='save'){fs.writeFileSync(inc,"<?php $title='Après sauvegarde';");t.noteWorkspaceDocumentChange(inc,false,true,true);console.log('saved');}else if(line==='save-css'){const f=path.join(root,'style.css');fs.appendFileSync(f,'\n#title{color:rgb(8,9,10)}');t.noteWorkspaceDocumentChange(f,false,true,true);console.log('saved-css');}else if(line==='close')void close();});
 console.log('http://127.0.0.1:'+session.serverPort+'/'+path.basename(entry));
})().catch(e=>{console.error(e);process.exit(1);});
