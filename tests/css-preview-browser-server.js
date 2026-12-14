'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),Module=require('node:module');
const file=path.resolve(__dirname,'../dist/extension.bundle.js');
const vscode=require('./php-vscode-stub')();
const mod=new Module(file,module);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));const orig=mod.require.bind(mod);mod.require=id=>id==='vscode'?vscode:orig(id);
mod._compile(fs.readFileSync(file,'utf8')+'\nmodule.exports.test={createPreviewSession,startPreviewServer,closePreviewSession,noteWorkspaceDocumentChange,previewSessions,previewEntryUrlPath,isPreviewCommandUri};',file);
const t=mod.exports.test;
(async()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'vwb-css-browser-')),entry=path.join(root,'style.css');
 const css='/* comment */\n:root{--accent:#2563eb}\n.button{background:var(--accent);color:white;padding:12px;border-radius:8px}\n.button:hover{background:#1e40af}\n.layout{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}\n.badge::before{content:"Test"}\n@media (max-width:500px){.compact{color:red}}\n@keyframes pulse{from{opacity:.5}to{opacity:1}}\n*{font-weight:bold}\n*, *::before, *::after{box-sizing:border-box}\n.card:nth-child(2n+0){color:blue}\n@media (min-width:100px){\n.card > span{color:red}\n}\n/* </script><script>window.injected=true</script> */';
 fs.writeFileSync(entry,css);fs.writeFileSync(path.join(root,'other.html'),'<link rel="stylesheet" href="style.css"><div class="button buttonish">A</div>\n<button class="button">B</button><!-- <div class="button">ignored</div> -->');
 fs.writeFileSync(path.join(root,'page.php'),'<?php echo \'<link rel="stylesheet" href="style.css">\'; ?>\n<?php echo \'<div class="button">Literal</div>\'; ?>\n<div class="button">C</div><div class="layout">D</div>\n<?php include __DIR__ . \'/fragment.php\'; ?>');
 fs.writeFileSync(path.join(root,'fragment.php'),'<span class="button">Included</span>');
 fs.writeFileSync(path.join(root,'unrelated.html'),'<div class="button">Not linked</div>');
 const session=t.createPreviewSession(entry,root);if(!session.cssPreview||!t.isPreviewCommandUri({scheme:'file',fsPath:entry}))throw Error('CSS not recognized');
 t.previewSessions.set(session.id,session);await t.startPreviewServer(session);
 let closed=false;async function close(){if(closed)return;closed=true;await t.closePreviewSession(session,true);fs.rmSync(root,{recursive:true,force:true});process.exit(0);}
 process.on('SIGTERM',close);process.stdin.on('end',close);
 require('node:readline').createInterface({input:process.stdin}).on('line',line=>{if(line==='save'){fs.appendFileSync(entry,'\n.updated{color:rgb(8,9,10)}');t.noteWorkspaceDocumentChange(entry,false,true);console.log('saved');}else if(line==='close')void close();});
 console.log('http://127.0.0.1:'+session.serverPort+t.previewEntryUrlPath(session));
})().catch(e=>{console.error(e);process.exit(1);});
