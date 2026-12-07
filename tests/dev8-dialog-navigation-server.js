'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),Module=require('node:module');
const file=path.resolve(__dirname,'../dist/extension.bundle.js'),vscode=require('./php-vscode-stub')();
const mod=new Module(file,module);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));const orig=mod.require.bind(mod);mod.require=id=>id==='vscode'?vscode:orig(id);
mod._compile(fs.readFileSync(file,'utf8')+'\nmodule.exports.test={createPreviewSession,startPreviewServer,createPreviewPanel,closePreviewSession,previewSessions};',file);const t=mod.exports.test;
(async()=>{
const root=fs.mkdtempSync(path.join(os.tmpdir(),'vwb-dev8-'));const entry=path.join(root,'index.php');
const document=(title,body)=>`<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><script>window.earlyConfirm=window.confirm;</script></head><body>${body}</body></html>`;
fs.writeFileSync(entry,document('Accueil','<h1>Accueil</h1><a id="link" href="/second.php">Deuxième page</a> <a id="cancel-link" href="/second.php" onclick="return false">Annulé</a><p><button id="alert" onclick="alert(\'message\');this.dataset.done=\'yes\'">Alerte</button><button id="prompt" onclick="this.dataset.result=prompt(\'question\',\'défaut\')">Prompt</button></p><form id="no" action="/logout.php" method="post" onsubmit="return earlyConfirm(\'refuser\')"><button>Refuser</button></form><form id="yes" action="/logout.php" method="post" onsubmit="return confirm(\'accepter\')"><button>Accepter</button></form>'));
fs.writeFileSync(path.join(root,'second.php'),'<?php usleep(1000000); ?>'+document('Deuxième','<h1>Deuxième</h1><a href="/index.php">Retour</a>'));
fs.writeFileSync(path.join(root,'logout.php'),'<?php if($_SERVER["REQUEST_METHOD"]!=="POST"){http_response_code(405);exit;} header("Location: /done.php",true,303);');fs.writeFileSync(path.join(root,'done.php'),document('Déconnecté','<h1>Déconnecté</h1>'));
const panel={visible:true,active:true,webview:{html:'',options:{},onDidReceiveMessage(){},postMessage:async()=>true},onDidDispose(){},onDidChangeViewState(){},dispose(){}};
vscode.window.showInformationMessage=async (_title,options)=>options.detail==='refuser'?undefined:'OK';vscode.window.showInputBox=async options=>options.value+' accepté';
const session=t.createPreviewSession(entry,root);t.previewSessions.set(session.id,session);await t.startPreviewServer(session);const url='http://127.0.0.1:'+session.serverPort+'/index.php';t.createPreviewPanel(session,url,panel);
console.log(JSON.stringify({url,html:panel.webview.html,token:session.requestToken}));
let closed=false;async function close(){if(closed)return;closed=true;await t.closePreviewSession(session,true);fs.rmSync(root,{recursive:true,force:true});process.exit(0);}process.stdin.resume();process.stdin.on('end',close);process.on('SIGTERM',close);
})().catch(e=>{console.error(e);process.exit(1);});
