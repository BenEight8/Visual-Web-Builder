'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),Module=require('node:module');
const file=path.resolve(__dirname,'../dist/extension.bundle.js'),vscode=require('./php-vscode-stub')();
const mod=new Module(file,module);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));const orig=mod.require.bind(mod);mod.require=id=>id==='vscode'?vscode:orig(id);
mod._compile(fs.readFileSync(file,'utf8')+'\nmodule.exports.test={sourceSyncRecords,sourceSyncTouched,sourceSyncCapture,sourceSyncFromEditor,previewSessions,setOpen(fn){openPreviewForUri=fn}};',file);
const t=mod.exports.test;
const html=['<!doctype html>','<html lang="fr">','<head><style>body { margin: 0; } a { color: #9dccff; }</style></head>','<body>','  <header id="header">','    <a class="brand" href="#accueil">Source Sync Lab</a>','    <nav class="links">','      <a href="#accueil">Accueil</a>','    </nav>','    <!-- commentaire uniquement -->','    ','  </header>','</body></html>'].join('\r\n');
const target='html:1/body:1/header:1/a:1',line=html.indexOf('    <a class="brand"');
test('realistic CRLF HTML: text, tag, indentation and line end locate the same anchor',()=>{
 const parsed=t.sourceSyncRecords(html,false),pick=(start,end=start)=>t.sourceSyncTouched(parsed,[{start,end}]).map(r=>r.id);
 const word=html.indexOf('Source Sync Lab');
 assert.deepEqual(pick(word,word+15),[target]);assert.deepEqual(pick(word+2),[target]);
 assert.deepEqual(pick(line),[target]);assert.deepEqual(pick(line+2),[target]);assert.deepEqual(pick(html.indexOf('\r\n',line)),[target]);
 assert.deepEqual(pick(html.indexOf('commentaire')),[]);assert.deepEqual(pick(html.indexOf('    \r\n')),[]);
 assert.deepEqual(pick(html.indexOf('commentaire'),html.indexOf('commentaire')+11),[]);
});
test('command opens missing preview, waits for its snapshot and sends selection automatically',async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'vwb-source-sync-open-')),name=path.join(root,'lab.html');
 fs.writeFileSync(name,html);const posted=[],warnings=[];let opened=0;
 vscode.ViewColumn.Beside=-2;vscode.window.showWarningMessage=m=>warnings.push(m);
 const doc={uri:{scheme:'file',fsPath:name},isDirty:false,getText:()=>html,offsetAt:p=>p};
 vscode.window.activeTextEditor={document:doc,selections:[{start:line+2,end:line+2}]};
 t.setOpen(async(uri,placement)=>{opened++;assert.equal(uri.fsPath,name);assert.equal(placement.preserveFocus,true);
  const session={id:'lab',rootDir:root,entryHtml:name,phpMode:false,panel:{visible:true,reveal(){},webview:{postMessage:async m=>{posted.push(m);return true;}}}};
  t.previewSessions.set(session.id,session);setTimeout(()=>{session.sourceSyncActive=t.sourceSyncCapture(session,html,'/lab.html');},30);return session;});
 try{await t.sourceSyncFromEditor();assert.equal(opened,1);assert.deepEqual(warnings,[]);assert.equal(posted[0].command,'source-sync-select');assert.deepEqual(posted[0].ids,[target]);
 await t.sourceSyncFromEditor();assert.equal(opened,1);assert.equal(posted.length,2);
 }finally{t.previewSessions.clear();fs.rmSync(root,{recursive:true,force:true});}
});
test('command title and soft refresh token relay',()=>{
 const p=require('../package.json'),r=path.resolve(__dirname,'..'),client=fs.readFileSync(path.join(r,'src/client/runtime/18-context-menu-and-boot.part.jsfrag'),'utf8'),host=fs.readFileSync(path.join(r,'src/extension/40-panel-lifecycle.part.js'),'utf8');
 assert.equal(p.contributes.commands.find(x=>x.command==='visualWebBuilderDev.sourceSync').title,'🎯 Localiser dans l’aperçu VWB');
 assert.ok(client.includes("getAttribute('data-vwb-source-sync')"));assert.ok(client.includes("__vwbHost:'source-sync-token'"));assert.ok(host.includes("d.__vwbHost==='source-sync-token'"));assert.ok(host.includes("command==='source-sync-refresh'"));
});
