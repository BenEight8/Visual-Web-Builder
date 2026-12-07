'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),Module=require('node:module');
const file=path.resolve(__dirname,'../dist/extension.bundle.js'),vscode=require('./php-vscode-stub')();
const mod=new Module(file,module);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));const orig=mod.require.bind(mod);mod.require=id=>id==='vscode'?vscode:orig(id);
mod._compile(fs.readFileSync(file,'utf8')+'\nmodule.exports.test={createPreviewSession,startPreviewServer,closePreviewSession,noteWorkspaceDocumentChange,previewSessions,previewEntryUrlPath,phpDocumentRoot};',file);
const t=mod.exports.test;
(async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'vwb-public-test-')),pub=path.join(root,'www/public');fs.mkdirSync(path.join(pub,'assets'),{recursive:true});
 const put=(p,v)=>fs.writeFileSync(path.join(pub,p),v);
 fs.writeFileSync(path.join(root,'www','private.php'),'<?php $privateMarker="VWB_PRIVATE_TEST_9C0F";');
 put('index.php',`<!doctype html><html><head><title>Login</title><link rel="stylesheet" href="/assets/style.css"></head><body><form action="/connect.php" method="post"><input name="user"><button>Connexion</button></form></body></html>`);
 put('connect.php',`<?php session_start(); if (($_POST['user']??'')==='demo') { $_SESSION['user']='demo'; header('Location: /dashboard.php?ok=1', true,303); exit; } http_response_code(401); ?><title>Identifiants invalides</title>`);
 put('dashboard.php',`<?php session_start(); require '../private.php'; ?><!doctype html><html><head><title>The dashboard</title></head><body><h1>Bienvenue <?= htmlspecialchars($_SESSION['user']??'anonyme') ?></h1></body></html>`);
 put('relative.php',`<?php header('Location: dashboard.php?via=relative',true,302);`);
 put('empty.php','<?php exit;');put('assets/style.css','h1{color:red}');
 const s=t.createPreviewSession(path.join(pub,'index.php'),root);t.previewSessions.set(s.id,s);
 try{
 await t.startPreviewServer(s);const base='http://127.0.0.1:'+s.serverPort;
 assert.equal(s.phpDocumentRoot,fs.realpathSync(pub));assert.equal(s.rootDir,root);assert.equal(t.previewEntryUrlPath(s),'/index.php');
 let r=await fetch(base+'/index.php');assert.match(await r.text(),/<title[^>]*>Login<\/title>/);
 r=await fetch(base+'/');assert.match(await r.text(),/<title[^>]*>Login<\/title>/);
 r=await fetch(base+'/connect.php',{method:'POST',headers:{origin:base,'sec-fetch-site':'same-origin','content-type':'application/x-www-form-urlencoded'},body:'user=demo',redirect:'manual'});assert.equal(r.status,303);assert.equal(r.headers.get('location'),'/dashboard.php?ok=1');const cookie=r.headers.get('set-cookie').split(';')[0];
 r=await fetch(base+r.headers.get('location'),{headers:{cookie}});let html=await r.text();assert.equal(r.status,200);assert.match(html,/<title[^>]*>The dashboard<\/title>/);assert.match(html,/Bienvenue demo/);assert.match(html,/__vwb_overlay_script/);
 r=await fetch(base+'/relative.php',{redirect:'manual'});assert.equal(r.headers.get('location'),'/dashboard.php?via=relative');
 r=await fetch(base+'/assets/style.css');assert.equal(await r.text(),'h1{color:red}');
 r=await fetch(base+'/private.php');assert.equal(r.status,404);html=await r.text();assert.match(html,/Fichier introuvable/);assert(!html.includes('VWB_PRIVATE_TEST_9C0F'));
 r=await fetch(base+'/www/public/index.php');assert.equal(r.status,404);assert.match(await r.text(),/Fichier introuvable/);
 r=await fetch(base+'/__vwb/php-css-source',{method:'POST',headers:{'content-type':'application/json','x-vwb-session':s.requestToken},body:JSON.stringify({href:base+'/assets/style.css',selector:'h1',ancestors:[]})});const css=await r.json();assert.equal(css.ok,true,JSON.stringify(css));assert.equal(css.file,'www/public/assets/style.css');
 fs.writeFileSync(path.join(root,'private.css'),'h1{color:black}');fs.symlinkSync(path.join(root,'private.css'),path.join(pub,'assets/private.css'));
 r=await fetch(base+'/__vwb/php-css-source',{method:'POST',headers:{'content-type':'application/json','x-vwb-session':s.requestToken},body:JSON.stringify({href:base+'/assets/private.css',selector:'h1',ancestors:[]})});assert.equal((await r.json()).ok,false);
 const version=s.changeVersion;t.noteWorkspaceDocumentChange(path.join(root,'www/private.php'),false,true,true);assert.equal(s.changeVersion,version+1);
 console.log('PASS nested www/public document root, absolute form POST, PHP session and redirect, correct dashboard title, missing-path diagnostic, private source isolation, CSS mapping, workspace watches');
 }finally{await t.closePreviewSession(s,true);fs.rmSync(root,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1});
