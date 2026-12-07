'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),Module=require('node:module');
const file=path.resolve(__dirname,'../dist/extension.bundle.js');
const vscode=require('./php-vscode-stub')();
const mod=new Module(file,module);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));const orig=mod.require.bind(mod);mod.require=id=>id==='vscode'?vscode:orig(id);
mod._compile(fs.readFileSync(file,'utf8')+'\nmodule.exports.test={createPreviewSession,startPreviewServer,closePreviewSession,previewSessions,phpMarkupReveal};',file);
const t=mod.exports.test;
(async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'vwb-source-'));
 const main=path.join(root,'contact.php'),header=path.join(root,'includes','header.php'),footer=path.join(root,'includes','footer.html');
 fs.mkdirSync(path.dirname(header));
 const content=`<?php $fake = '<p class="notice">fake</p>'; /* require 'secret.php'; */ require __DIR__ . '/includes/header.php'; ?>\n<section class="card">\n<?php if (true): ?><p class="notice"><?= htmlspecialchars('Merci') ?></p><?php endif; ?>\n<p class="notice error">Erreur</p>\n<input name="name" id="name">\n<p class="repeat">A</p><p class="repeat">A</p>\n<span id="unstyled">Sans CSS</span>\n</section>\n<?php require __DIR__ . '/includes/footer.html'; ?>`;
 fs.writeFileSync(main,content);fs.writeFileSync(header,`<header class="head"><nav><a class="brand" href="index.php">MiniSite</a><div><a class="<?= 'active' ?>" href="<?= 'contact.php' ?>"><?= 'Contact' ?></a></div></nav></header>`);fs.writeFileSync(footer,'<footer id="bottom">Pied de page</footer>');fs.writeFileSync(path.join(root,'index.php'),'<p class="notice">Autre page</p>');fs.writeFileSync(path.join(root,'secret.php'),'<p class="notice">Secret</p>');fs.writeFileSync(path.join(root,'style.css'),'.notice{color:red}');
 const s=t.createPreviewSession(path.join(root,'index.php'),root);t.previewSessions.set(s.id,s);
 try{
  await t.startPreviewServer(s);const base='http://127.0.0.1:'+s.serverPort;
  const call=async(payload,token=s.requestToken)=>{const response=await fetch(base+'/__vwb/php-markup-reveal',{method:'POST',headers:{'content-type':'application/json','x-vwb-session':token},body:JSON.stringify(payload)});return {status:response.status,...await response.json()};};
  const reveal=async(tag,attrs,text,file,offset,parentTag)=>{const r=await call({page:'/contact.php',tag,attrs,text,parentTag});assert(r.ok,JSON.stringify(r));assert.equal(vscode.lastRevealed.file,file);assert.equal(vscode.lastRevealed.range.start.offset,offset);return r;};
  let r=await reveal('p',{class:'notice'},'Merci',main,content.indexOf('<p class="notice">',content.indexOf('<section')));assert.equal(r.line,3);
  await reveal('input',{name:'name',id:'name'},'',main,content.indexOf('<input'));
  await reveal('span',{id:'unstyled'},'Sans CSS',main,content.indexOf('<span'));
  await reveal('a',{class:'active',href:'contact.php'},'Contact',header,fs.readFileSync(header,'utf8').indexOf('<a class="<?= '),'div');
  await reveal('a',{class:'brand',href:'index.php'},'MiniSite',header,fs.readFileSync(header,'utf8').indexOf('<a '),'nav');
  await reveal('footer',{id:'bottom'},'Pied de page',footer,0);
  r=await call({page:'/contact.php',tag:'p',attrs:{class:'repeat'},text:'A'});assert.equal(r.code,'unresolved');assert(!r.ok);
  r=await call({page:'/contact.php',tag:'div',attrs:{id:'dynamic'}});assert(!r.ok);
  r=await call({page:'/contact.php',tag:'p',attrs:{class:'notice'},text:'Merci'},'bad');assert.equal(r.status,403);
  for(const page of ['/../secret.php','/%2e%2e/secret.php','//secret.php','/style.css','/missing.php']){r=await call({page,tag:'p',attrs:{class:'notice'}});assert(!r.ok,page);}
  vscode.dirty.add(main);r=await call({page:'/contact.php',tag:'p',attrs:{class:'notice'}});assert.equal(r.code,'stale');vscode.dirty.delete(main);
  assert.equal(fs.readFileSync(main,'utf8'),content);
  r=await call({page:'/index.php',tag:'p',attrs:{class:'notice'},text:'Autre page'});assert(r.ok);assert.equal(vscode.lastRevealed.file,path.join(root,'index.php'));
  console.log('PASS PHP markup: page route, includes, dynamic attributes/text, no CSS, ambiguity, dirty source, request token, path protection, read-only');
 }finally{await t.closePreviewSession(s,true);fs.rmSync(root,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
