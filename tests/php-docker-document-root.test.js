'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),Module=require('node:module'),cp=require('node:child_process');
const file=path.resolve(__dirname,'../dist/extension.bundle.js'),vscode=require('./php-vscode-stub')();
let config={};vscode.workspace.getConfiguration=()=>({get:(k,v)=>config[k]??v});
const mod=new Module(file,module);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));const orig=mod.require.bind(mod);mod.require=id=>id==='vscode'?vscode:orig(id);
// The Docker helper captures execFile on module load. Retain the real gateway test while forwarding to the test's later CLI mock.
const realExec=cp.execFile;const forwardExec=(...args)=>(cp.execFile===forwardExec?realExec:cp.execFile)(...args);
cp.execFile=forwardExec;try{mod._compile(fs.readFileSync(file,'utf8')+'\nmodule.exports.test={createPreviewSession,startPreviewServer,closePreviewSession,previewSessions,existingPhpBackend,phpDocumentRoot,previewEntryUrlPath};',file);}finally{cp.execFile=realExec;}
const t=mod.exports.test;
(async()=>{
const root=fs.mkdtempSync(path.join(os.tmpdir(),'vwb-php02-')),www=path.join(root,'www'),pub=path.join(www,'public'),entry=path.join(pub,'index.php');
fs.mkdirSync(pub,{recursive:true});fs.writeFileSync(entry,'<?php echo "fixture";');fs.writeFileSync(path.join(root,'docker-compose.yml'),'services:\n  www:\n    environment:\n      - WEB_DOCUMENT_ROOT="/var/www/html/public"\n    volumes:\n      - ./www:/var/www/html\n    ports:\n      - "80:80"\n');
const requests=[];const upstream=http.createServer((req,res)=>{requests.push(req.url);res.setHeader('content-type','text/html');if(req.url==='/index.php')res.end('<title>php02 fixture</title><p>OK</p>');else{res.statusCode=404;res.end('Not Found');}});await new Promise(r=>upstream.listen(0,'127.0.0.1',r));const port=upstream.address().port;
const s=t.createPreviewSession(entry,root);let env,apache={},vhosts='',vhostConf='',calls=[],mounts=[{Type:'bind',Source:www,Destination:'/var/www/html'}];
const run=async args=>{calls.push(args);if(args[0]==='compose')return JSON.stringify([{State:'running',ID:'fixture',Service:'www',Publishers:[{URL:'0.0.0.0',TargetPort:80,PublishedPort:port,Protocol:'tcp'}]}]);if(args[0]==='inspect')return JSON.stringify(mounts);if(args[0]==='exec'){if(args[2]==='cat'){assert.equal(args[3],'/etc/apache2/sites-enabled/000-default.conf');return vhostConf;}if(args[3]==='-S')return vhosts;if(args[2]==='printenv'){assert.equal(args[3],'WEB_DOCUMENT_ROOT');if(env!==undefined)return env;}else if(apache[args[2]]!==undefined)return apache[args[2]];}throw Error('not available');};
const check=async expected=>{calls=[];const b=await t.existingPhpBackend(s,run);assert.equal(b.webRoot,expected);s.phpDocumentRoot=b.webRoot;assert.equal(t.previewEntryUrlPath(s),expected===pub?'/index.php':'/public/index.php');return b;};
const oldExec=cp.execFile;
try{
// The WEB_DOCUMENT_ROOT used in php02 wins, even when Apache's main root is broader.
for(const value of ['/var/www/html/public\n','"/var/www/html/public"\n',"'/var/www/html/public/'\n"]){env=value;apache={apache2ctl:'Main DocumentRoot: "/var/www/html"'};await check(pub);assert.equal(calls.filter(a=>a[0]==='exec').length,1);}
// Failed probe, Alpine and httpd variants, and a real main root without an override.
env=undefined;apache={};await check(pub);assert.deepEqual(calls.filter(a=>a[0]==='exec').map(a=>a[2]),['printenv','apache2ctl','apachectl','httpd']);
apache={apachectl:'Main DocumentRoot: "/var/www/html/public"'};await check(pub);
apache={httpd:'Main DocumentRoot: "/var/www/html/public"'};await check(pub);
apache={apache2ctl:'Main DocumentRoot: "/var/www/html"'};await check(www);
// Uploaded recipe: Dockerfile changes only the active site's DocumentRoot.
vhosts='VirtualHost configuration:\n*:80 localhost (/etc/apache2/sites-enabled/000-default.conf:1)\nServerRoot: "/etc/apache2"';
vhostConf='<VirtualHost *:80>\n ServerAdmin webmaster@localhost\n DocumentRoot /var/www/html/public\n</VirtualHost>\n';
await check(pub);
vhosts='VirtualHost configuration:\n*:80 is a NameVirtualHost\n default server localhost (/etc/apache2/sites-enabled/000-default.conf:1)\n port 80 namevhost localhost (/etc/apache2/sites-enabled/000-default.conf:1)';
await check(pub);
vhosts='';vhostConf='';
// Explicit settings remain authoritative and skip unnecessary root probes.
config={phpDocumentRoot:'www/public'};env='/var/www/html';await check(pub);assert.equal(calls.some(a=>a[0]==='exec'),false);config={};
// Unmappable root must not silently expose a different directory.
env='/outside';await assert.rejects(t.existingPhpBackend(s,run),/aucun serveur/);
env='/var/www/html/private';await assert.rejects(t.existingPhpBackend(s,run),/aucun serveur/);
// Direct public bind is also supported.
mounts=[{Type:'bind',Source:pub,Destination:'/var/www/html/public'}];env='"/var/www/html/public"';await check(pub);mounts=[{Type:'bind',Source:www,Destination:'/var/www/html'}];
// Exercise actual startPreviewServer with simulated Docker CLI and real loopback HTTP.
cp.execFile=(command,args,options,callback)=>{run(args).then(result=>callback(null,result,''),error=>callback(error,'',''));};
// Real loopback HTTP with simulated Docker CLI for the uploaded recipe.
env=undefined;apache={apache2ctl:'Main DocumentRoot: "/var/www/html"'};
vhosts='VirtualHost configuration:\n*:80 localhost (/etc/apache2/sites-enabled/000-default.conf:1)';
vhostConf='<VirtualHost *:80>\n DocumentRoot /var/www/html/public\n</VirtualHost>';
t.previewSessions.set(s.id,s);await t.startPreviewServer(s);assert.equal(s.phpDocumentRoot,pub);assert.equal(t.previewEntryUrlPath(s),'/index.php');
const base='http://127.0.0.1:'+s.serverPort;
assert.equal((await fetch(`http://127.0.0.1:${port}/public/index.php`)).status,404);
const response=await fetch(base+t.previewEntryUrlPath(s));assert.equal(response.status,200);assert.match(await response.text(),/php02 fixture/);assert.equal(requests.at(-1),'/index.php');
console.log('PASS php02-shaped fixture: quoted/unquoted roots, Apache fallback, failed detection, manual precedence, unmappable roots, direct bind, actual HTTP gateway 404 -> 200 (Docker CLI simulated)');
}finally{cp.execFile=oldExec;await t.closePreviewSession(s,true);await new Promise(r=>upstream.close(r));fs.rmSync(root,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
