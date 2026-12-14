'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),Module=require('node:module');
const {spawnSync}=require('node:child_process');
const file=path.resolve(__dirname,'../dist/extension.bundle.js');
const vscode=require('./php-vscode-stub')();
const mod=new Module(file,module);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));const orig=mod.require.bind(mod);mod.require=id=>id==='vscode'?vscode:orig(id);
mod._compile(fs.readFileSync(file,'utf8')+'\nmodule.exports.test={createPreviewSession,startPreviewServer,closePreviewSession,noteWorkspaceDocumentChange,previewSessions,phpGatewayRequest};',file);
const t=mod.exports.test;
(async()=>{
 if(spawnSync('php',['-v']).status!==0){console.log('SKIP PHP CLI not installed');return;}
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'vwb-php-test-'));
 const src=path.join(root,'index.php'),inc=path.join(root,'data.inc');
 const secret='PHP_SOURCE_SHOULD_NEVER_BE_SERVED';
 fs.writeFileSync(src,`<?php /* ${secret} */ require 'data.inc'; ?><!doctype html><html><head><link rel="stylesheet" href="style.css"></head><body><h1 id="title"><?= htmlspecialchars($title) ?></h1><?php foreach([1,2,3] as $n): ?><p class="item"><?= $n ?></p><?php endforeach; ?></body></html>`);
 fs.mkdirSync(path.join(root,'assets'),{recursive:true});fs.mkdirSync(path.join(root,'includes'),{recursive:true});
 fs.writeFileSync(path.join(root,'assets','nested.css'),'nav{display:flex}');
 fs.writeFileSync(inc,"<?php $title='Bonjour PHP';");fs.writeFileSync(path.join(root,'style.css'),'h1{color:red}');fs.writeFileSync(path.join(root,'.env'),'PRIVATE=secret');fs.writeFileSync(path.join(root,'static.html'),'<h1>Static</h1>');
 fs.writeFileSync(path.join(root,'api.php'),'<?php header("Content-Type: application/json"); echo json_encode(["ok"=>true]);');
 fs.writeFileSync(path.join(root,'redirect.php'),'<?php header("Location: /index.php?via=redirect");');
 fs.writeFileSync(path.join(root,'broken.php'),'<?php syntax error');
 fs.writeFileSync(path.join(root,'empty.php'),'<?php /* intentionally empty */');
 fs.writeFileSync(path.join(root,'login.php'),`<?php session_start(); if ($_SERVER['REQUEST_METHOD'] === 'POST') { if (($_POST['user'] ?? '') === 'demo' && ($_POST['password'] ?? '') === 'test-only') { $_SESSION['user'] = $_POST['user']; header('Location: http://' . $_SERVER['HTTP_HOST'] . '/account.php', true, 303); exit; } http_response_code(401); } ?><!doctype html><html><body><form method="post"><input name="user"><input name="password" type="password"><button>Connexion</button></form></body></html>`);
 fs.writeFileSync(path.join(root,'account.php'),`<?php session_start(); ?><!doctype html><html><body><h1><?= htmlspecialchars($_SESSION['user'] ?? 'Non connecté') ?></h1></body></html>`);
 fs.writeFileSync(path.join(root,'post-api.php'),`<?php header('Content-Type: application/json'); echo json_encode(['method'=>$_SERVER['REQUEST_METHOD'],'body'=>file_get_contents('php://input'),'form'=>$_POST,'file'=>$_FILES['file']['name'] ?? null]);`);
 fs.writeFileSync(path.join(root,'text.php'),`<?php header('Content-Type: text/plain'); echo '<script>not executable</script>';`);

 const s=t.createPreviewSession(src,root);t.previewSessions.set(s.id,s);
 let html;
 try{
  await t.startPreviewServer(s);const base='http://127.0.0.1:'+s.serverPort;
  const request=async(p,options)=>{
   // Native fetch sets its own Sec-Fetch-Mode; raw HTTP models browser document navigations.
   if(options?.headers?.['sec-fetch-mode']==='navigate')return new Promise((resolve,reject)=>{
    const body=options.body===undefined?undefined:Buffer.from(options.body);const headers={...options.headers,...(body?{'content-length':body.length}:{})};
    const rq=require('node:http').request(base+p,{method:options.method||'GET',headers},res=>{const chunks=[];res.on('data',c=>chunks.push(c));res.on('end',()=>resolve(new Response(Buffer.concat(chunks),{status:res.statusCode,headers:res.headers})));res.on('error',reject);});rq.on('error',reject);rq.end(body);
   });return fetch(base+p,options);
  };
  let r=await request('/index.php');assert.equal(r.status,200);html=await r.text();assert.match(html,/>Bonjour PHP<\/h1>/);assert.equal((html.match(/class="item"/g)||[]).length,3);assert.match(html,/"phpPreview":true/);assert(!html.includes(secret));assert.match(html,/__vwb_overlay_script/);
  r=await request('/style.css');assert.equal(await r.text(),'h1{color:red}');
  r=await request('/includes/assets/nested.css',{headers:{accept:'text/css'},redirect:'manual'});assert.equal(r.status,302);assert.equal(r.headers.get('location'),'/assets/nested.css');
  r=await request('/includes/assets/nested.css',{headers:{accept:'text/css'}});assert.equal(await r.text(),'nav{display:flex}');
  r=await request('/includes/assets/nested.css',{redirect:'manual'});assert.equal(r.status,404);
  r=await request('/includes/nested.css',{headers:{accept:'text/css'},redirect:'manual'});assert.equal(r.status,404);
  fs.mkdirSync(path.join(root,'sub','assets'),{recursive:true});fs.writeFileSync(path.join(root,'sub','assets','nested.css'),'nav{display:block}');
  r=await request('/includes/sub/assets/nested.css',{headers:{accept:'text/css'},redirect:'manual'});assert.equal(r.status,404);
  for(const url of ['/data.inc','/.env','/__vwb_php_health']){r=await request(url);assert.equal(r.status,403,url);}
  r=await fetch('http://127.0.0.1:'+s.phpBackend.port+'/index.php');assert.equal(r.status,403);
  r=await request('/api.php');assert.deepEqual(await r.json(),{ok:true});
  r=await request('/redirect.php',{redirect:'manual'});assert.equal(r.status,302);assert.equal(r.headers.get('location'),'/index.php?via=redirect');
  r=await request('/broken.php');assert.match(await r.text(),/__vwb_overlay_script/);
  const formHeaders={origin:base,'sec-fetch-site':'same-origin','sec-fetch-mode':'navigate','sec-fetch-dest':'iframe','content-type':'application/x-www-form-urlencoded'};
  r=await request('/login.php',{method:'POST',headers:formHeaders,body:'user=demo&password=test-only',redirect:'manual'});
  assert.equal(r.status,303);assert.equal(r.headers.get('location'),'/account.php');const cookie=r.headers.get('set-cookie').split(';')[0];assert.match(cookie,/^__Secure-vwb-[a-f0-9]{32}-PHPSESSID=/);
  r=await request('/account.php',{headers:{cookie}});const account=await r.text();assert.match(account,/<h1[^>]*>demo<\/h1>/);assert.match(account,/__vwb_overlay_script/);assert(!account.includes('test-only'));
  r=await request('/login.php',{method:'POST',headers:formHeaders,body:'user=demo&password=wrong'});assert.equal(r.status,401);assert.match(await r.text(),/__vwb_overlay_script/);
  const apiHeaders={origin:base,'sec-fetch-site':'same-origin','content-type':'application/json'};
  r=await request('/post-api.php',{method:'POST',headers:apiHeaders,body:'{"value":"é&+"}'});assert.equal(r.status,200);assert.equal((await r.json()).body,'{"value":"é&+"}');
  const multipart=new FormData();multipart.set('hello','world');multipart.set('file',new Blob(['hello']), 'demo.txt');r=await request('/post-api.php',{method:'POST',headers:{origin:base,'sec-fetch-site':'same-origin'},body:multipart});const uploaded=await r.json();assert.equal(uploaded.form.hello,'world');assert.equal(uploaded.file,'demo.txt');
  r=await request('/post-api.php',{method:'POST',headers:formHeaders,body:'hello=world'});assert.match(r.headers.get('content-type'),/text\/html/);assert.match(await r.text(),/__vwb_overlay_script/);
  r=await request('/text.php',{headers:formHeaders});const rawPage=await r.text();assert.match(rawPage,/&lt;script&gt;not executable/);assert.match(rawPage,/__vwb_overlay_script/);assert.match(rawPage,/"phpDiagnostic":true/);
  r=await request('/empty.php',{headers:formHeaders});const emptyPage=await r.text();assert.equal(r.status,200);assert.match(emptyPage,/<title[^>]*>VWB · Réponse PHP vide<\/title>/);assert.match(emptyPage,/<span[^>]*>Visual Web Builder<\/span>/);assert.match(emptyPage,/"phpDiagnostic":true/);const diagnosticMarkup=emptyPage.match(/<main[^>]*id="vwb-diagnostic"[^>]*>[\s\S]*?<\/main>/)[0];assert.match(diagnosticMarkup,/<header[^>]*>[\s\S]*?<svg[^>]*>[\s\S]*?<span[^>]*>Visual Web Builder<\/span>[\s\S]*?<\/header>\s*<p[^>]*>PHP a renvoyé une réponse vide\. Vérifie le traitement et la redirection du formulaire\.<\/p>\s*<\/main>/);assert.doesNotMatch(diagnosticMarkup,/<(?:section|h1|small|strong)\b/);
  r=await request('/index.php',{headers:formHeaders});assert.doesNotMatch(await r.text(),/"phpDiagnostic":true/);
  for(const headers of [{'content-type':'application/x-www-form-urlencoded'},{...formHeaders,origin:'https://evil.example'},{...formHeaders,origin:'null'},{...formHeaders,'sec-fetch-site':'cross-site'}]){r=await request('/login.php',{method:'POST',headers,body:'user=demo&password=test-only'});assert.equal(r.status,403);}
  r=await request('/style.css',{method:'POST',headers:formHeaders,body:'a=b'});assert.equal(r.status,405);
  r=await request('/__vwb/php-css-apply',{method:'POST',headers:formHeaders,body:'a=b'});assert.equal(r.status,415);
  r=await request('/login.php',{method:'POST',headers:formHeaders,body:Buffer.alloc(16*1024*1024+1)});assert.equal(r.status,413);assert.match(await r.text(),/__vwb_overlay_script/);

  const version=s.changeVersion;t.noteWorkspaceDocumentChange(inc,true,false);assert.equal(s.changeVersion,version);
  fs.writeFileSync(inc,"<?php $title='Après sauvegarde';");t.noteWorkspaceDocumentChange(inc,false,true,true);assert.equal(s.changeVersion,version+1);assert.equal(s.lastWorkspaceChange.kind,'php');
  r=await request('/index.php');assert.match(await r.text(),/>Après sauvegarde<\/h1>/);
  for(const route of ['/__vwb/style','/__vwb/html','/__vwb/gesture','/__vwb/style-batch','/__vwb/reveal-source']){r=await request(route,{method:'POST',headers:{'content-type':'application/json','x-vwb-session':s.requestToken},body:'{}'});assert.equal(r.status,403,route);}
  const cssFile=path.join(root,'style.css'),originalPhp=fs.readFileSync(src,'utf8');
  const call=async(route,payload,token=s.requestToken)=>{const response=await request('/__vwb/'+route,{method:'POST',headers:{'content-type':'application/json','x-vwb-session':token},body:JSON.stringify(payload)});return{status:response.status,...await response.json()};};
  const fallbackInfo=await call('php-css-source',{href:base+'/includes/assets/nested.css',selector:'nav',ancestors:[]});assert.equal(fallbackInfo.ok,true,JSON.stringify(fallbackInfo));assert.equal(fallbackInfo.properties[0].value,'flex');
  const ambiguousInfo=await call('php-css-source',{href:base+'/includes/sub/assets/nested.css',selector:'nav',ancestors:[]});assert.equal(ambiguousInfo.ok,false);
  const rule={href:base+'/style.css',selector:'h1',ancestors:[]};
  const info=await call('php-css-source',rule);assert.equal(info.ok,true,JSON.stringify(info));assert.equal(info.properties[0].value,'red');
  const reveal=await call('php-css-reveal',{...rule,digest:info.digest});assert.equal(reveal.ok,true,JSON.stringify(reveal));assert.equal(reveal.line,1);assert.equal(vscode.lastRevealed.file,cssFile);assert.equal(vscode.lastRevealed.range.start.offset,0);assert.equal((await call('php-css-reveal',{...rule,digest:'stale'})).ok,false);assert.equal((await call('php-css-reveal',{...rule,href:base+'/index.php',digest:info.digest})).ok,false);assert.equal((await call('php-css-reveal',{...rule,digest:info.digest},'bad')).status,403);
  let result=await call('php-css-apply',{...rule,digest:info.digest,property:'color',value:'blue'});assert.equal(result.ok,true,JSON.stringify(result));assert.equal(fs.readFileSync(cssFile,'utf8'),'h1{color:blue}');assert(result.canUndo);
  assert.equal((await call('undo',{})).ok,true);assert.equal(fs.readFileSync(cssFile,'utf8'),'h1{color:red}');
  assert.equal((await call('redo',{})).ok,true);assert.equal(fs.readFileSync(cssFile,'utf8'),'h1{color:blue}');
  const fresh=await call('php-css-source',rule);assert.equal((await call('php-css-apply',{...rule,digest:info.digest,property:'color',value:'green'})).ok,false);
  result=await call('php-css-apply',{...rule,digest:fresh.digest,property:'width',value:'200px'});assert.equal(result.ok,true,JSON.stringify(result));assert.match(fs.readFileSync(cssFile,'utf8'),/color:blue;\s*width: 200px;/);
  const clean=fs.readFileSync(cssFile,'utf8');fs.writeFileSync(cssFile,clean+'\nh2{color:purple}');assert.equal((await call('undo',{})).ok,false);assert.equal(fs.readFileSync(cssFile,'utf8'),clean+'\nh2{color:purple}');
  vscode.dirty.add(cssFile);assert.equal((await call('php-css-source',rule)).ok,false);vscode.dirty.delete(cssFile);
  const changed=await call('php-css-source',rule);assert.equal((await call('php-css-apply',{...rule,digest:changed.digest,property:'color',value:'red; width: 1px'})).ok,false);
  assert.equal((await call('php-css-apply',{...rule,digest:changed.digest,property:'color',value:'red'},'bad')).status,403);
  for(const href of [base+'/index.php',base+'/data.inc','http://example.org/style.css',base+'/.env',base+'/missing.css'])assert.equal((await call('php-css-source',{...rule,href})).ok,false,href);
  fs.symlinkSync(src,path.join(root,'fake.css'));assert.equal((await call('php-css-source',{...rule,href:base+'/fake.css'})).ok,false);
  fs.writeFileSync(path.join(root,'duplicate.css'),'h1{color:red}h1{color:blue}');assert.equal((await call('php-css-source',{...rule,href:base+'/duplicate.css'})).ok,false);
  const duplicateRule={...rule,href:base+'/duplicate.css',ordinal:1,occurrences:2};const duplicateInfo=await call('php-css-source',duplicateRule);assert.equal(duplicateInfo.ok,true,JSON.stringify(duplicateInfo));assert.equal(duplicateInfo.properties[0].value,'blue');assert.equal((await call('php-css-reveal',{...duplicateRule,digest:duplicateInfo.digest})).ok,true);assert.equal(vscode.lastRevealed.range.start.offset,'h1{color:red}'.length);assert.equal((await call('php-css-apply',{...duplicateRule,digest:duplicateInfo.digest,property:'color',value:'green'})).ok,true);assert.equal(fs.readFileSync(path.join(root,'duplicate.css'),'utf8'),'h1{color:red}h1{color:green}');assert.equal((await call('php-css-source',{...duplicateRule,occurrences:3})).ok,false);
  fs.writeFileSync(path.join(root,'media.css'),'@media (min-width: 600px){h1{width:100px}}');const mr={href:base+'/media.css',selector:'h1',ancestors:['@media (min-width: 600px)']};const mi=await call('php-css-source',mr);assert.equal(mi.ok,true,JSON.stringify(mi));assert.equal((await call('php-css-apply',{...mr,digest:mi.digest,property:'width',value:'250px'})).ok,true);assert.match(fs.readFileSync(path.join(root,'media.css'),'utf8'),/width:250px/);
  // Explicit rule creation for a previously unstyled element: protected digest and undo.
  const createRule={href:base+'/style.css',selector:'#new-element',createRule:true};
  const prepare=await call('php-css-source',createRule);assert(prepare.ok,JSON.stringify(prepare));
  const beforeCreate=fs.readFileSync(cssFile,'utf8');
  assert.equal((await call('php-css-apply',{...createRule,digest:'stale'})).ok,false);
  assert.equal((await call('php-css-source',{...createRule,selector:'p{}'})).ok,false);
  assert.equal((await call('php-css-source',{...createRule,href:base+'/index.php'})).ok,false);
  assert.equal((await call('php-css-apply',{...createRule,digest:prepare.digest})).ok,true);
  assert.match(fs.readFileSync(cssFile,'utf8'),/#new-element \{\s*\}/);
  const newRule={href:createRule.href,selector:createRule.selector,ancestors:[],ordinal:0,occurrences:1};
  const newInfo=await call('php-css-source',newRule);assert(newInfo.ok,JSON.stringify(newInfo));
  assert.equal((await call('php-css-source',createRule)).ok,false);
  assert.equal((await call('php-css-apply',{...newRule,digest:newInfo.digest,property:'width',value:'130px'})).ok,true);
  assert.match(fs.readFileSync(cssFile,'utf8'),/#new-element \{\s*width: 130px;/);
  assert.equal((await call('undo',{})).ok,true);assert.equal((await call('undo',{})).ok,true);assert.equal(fs.readFileSync(cssFile,'utf8'),beforeCreate);
  assert.equal(fs.readFileSync(src,'utf8'),originalPhp);
  assert(fs.readFileSync(src,'utf8').includes(secret));
  vscode.workspace.isTrusted=false;r=await request('/index.php');assert.equal(r.status,403);vscode.workspace.isTrusted=true;
  const child=s.phpBackend.child;await t.closePreviewSession(s,true);assert.equal(s.phpBackend,null);assert(child.killed);
  // Existing HTML mode stays functional and never returns PHP source.
  const normal=t.createPreviewSession(path.join(root,'static.html'),root);t.previewSessions.set(normal.id,normal);await t.startPreviewServer(normal);
  try{const url='http://127.0.0.1:'+normal.serverPort;assert.match(await (await fetch(url+'/static.html')).text(),/__vwb_overlay_script/);assert.equal((await fetch(url+'/index.php')).status,403);assert.equal((await fetch(url+'/data.inc')).status,403);}finally{await t.closePreviewSession(normal,true);}
  const untrusted=t.createPreviewSession(src,root);vscode.workspace.isTrusted=false;await assert.rejects(t.startPreviewServer(untrusted),/approuve/);vscode.workspace.isTrusted=true;
  console.log('PASS PHP server, dynamic render, includes, GET assets/API, POST forms, sessions, multipart, origin guards, redirects, error, save, source guards, cleanup, HTML regression');
 }finally{if(!s.disposed)await t.closePreviewSession(s,true);fs.rmSync(root,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
