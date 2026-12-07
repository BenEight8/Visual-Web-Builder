'use strict';
// Regression fixture: real PHP HTTP requests through the actual VWB gateway.
// An optional functions.php argument allows testing the supplied application's
// original CSRF implementation without distributing or modifying its source.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),Module=require('node:module');
const {spawn}=require('node:child_process'),net=require('node:net');
const file=path.resolve(__dirname,'../dist/extension.bundle.js'),vscode=require('./php-vscode-stub')();
const mod=new Module(file,module);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));const orig=mod.require.bind(mod);mod.require=id=>id==='vscode'?vscode:orig(id);
mod._compile(fs.readFileSync(file,'utf8')+'\nmodule.exports.test={createPreviewSession,startPreviewServer,closePreviewSession,previewSessions};',file);const t=mod.exports.test;
(async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'vwb-csrf-'));const entry=path.join(root,'index.php');
 const put=(name,content)=>fs.writeFileSync(path.join(root,name),content);
 if(process.argv[2]&&process.argv[2]!=='-')fs.copyFileSync(process.argv[2],path.join(root,'functions.php'));
 else put('functions.php',`<?php session_set_cookie_params(['httponly'=>true,'samesite'=>'Lax']); session_start(); function csrfToken(){return $_SESSION['csrf']??=bin2hex(random_bytes(32));} function e($s){return htmlspecialchars($s,ENT_QUOTES);} function checkPost(){if($_SERVER['REQUEST_METHOD']!=='POST'||!is_string($_POST['csrf']??null)||!hash_equals(csrfToken(),$_POST['csrf'])){http_response_code(403);exit('Formulaire expiré ou invalide');}}`);
 put('index.php',`<?php require 'functions.php'; ?><!doctype html><html><body><h1 id="state"><?= isset($_SESSION['user'])?'Connecté':'Déconnecté' ?></h1><form action="<?= isset($_SESSION['user'])?'/logout.php':'/login.php' ?>" method="post"><input type="hidden" name="csrf" value="<?= e(csrfToken()) ?>"><button id="submit">Continuer</button></form></body></html>`);
 put('login.php',`<?php require 'functions.php'; checkPost(); session_regenerate_id(true); $_SESSION['user']='demo'; unset($_SESSION['csrf']); header('Location: /index.php',true,303); exit;`);
 put('logout.php',`<?php require 'functions.php'; checkPost(); unset($_SESSION['user'],$_SESSION['csrf']); session_regenerate_id(true); header('Location: /index.php',true,303); exit;`);
 put('cookies.php',`<?php setcookie('path_only','alpha',['path'=>'/sub','httponly'=>true,'samesite'=>'Strict']); setcookie('expires','beta',['path'=>'/','httponly'=>true,'expires'=>time()+600]); setcookie('delete_me','gamma',['path'=>'/','httponly'=>true]); header('Content-Type: application/json');echo '{}';`);
 put('delete.php',`<?php setcookie('delete_me','',['path'=>'/','httponly'=>true,'expires'=>time()-3600]);header('Content-Type: application/json');echo '{}';`);
 fs.mkdirSync(path.join(root,'sub'));const echo=`<?php header('Content-Type: application/json'); echo json_encode($_COOKIE);`;put('echo.php',echo);put('sub/echo.php',echo);
 let backend;
 if(process.argv.includes('--existing')){
   const port=await new Promise(r=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>r(p));});});
   backend=spawn('php',['-S','127.0.0.1:'+port,'-t',root],{stdio:'ignore'});for(let i=0;i<50;i++){try{await fetch('http://127.0.0.1:'+port+'/echo.php');break;}catch(_){await new Promise(r=>setTimeout(r,50));}}
   vscode.workspace.getConfiguration=()=>({get:(k,v)=>k==='phpExistingServerUrl'?'http://127.0.0.1:'+port:v});
 }
 const sessions=[];for(let i=0;i<2;i++){const s=t.createPreviewSession(entry,root);t.previewSessions.set(s.id,s);await t.startPreviewServer(s);sessions.push(s);}
 let closed=false;async function close(){if(closed)return;closed=true;for(const s of sessions)await t.closePreviewSession(s,true);if(backend)backend.kill();fs.rmSync(root,{recursive:true,force:true});process.exit(0);}
 process.on('SIGTERM',close);process.on('SIGINT',close);process.stdin.on('end',close);process.stdin.resume();console.log(JSON.stringify(sessions.map(s=>'http://127.0.0.1:'+s.serverPort)));
})().catch(e=>{console.error(e);process.exit(1);});
