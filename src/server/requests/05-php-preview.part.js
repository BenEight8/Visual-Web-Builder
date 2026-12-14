// PHP dev.1: private PHP HTTP process, accessed only through the VWB gateway.
// No PHP source is ever passed to the static HTML annotator.
const phpChildProcess = require('node:child_process');
const phpNet = require('node:net');
const phpOs = require('node:os');
const PHP_ENTRY_RE = /\.php$/i;
const PHP_SOURCE_RE = /\.(?:php[0-9]*|phtml|phar|phps|inc)(?:\.|$)/i;
const PHP_ROUTER = String.raw`<?php
$secret = getenv('VWB_PHP_GATEWAY_TOKEN');
if (!$secret || !hash_equals($secret, $_SERVER['HTTP_X_VWB_PHP_GATEWAY'] ?? '')) { http_response_code(403); exit; }
$uri = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/');
if ($uri === '/__vwb_php_health') { header('Content-Type: text/plain'); echo $secret; exit; }
$root = realpath($_SERVER['DOCUMENT_ROOT']);
if (!$root || str_contains($uri, "\0") || str_contains($uri, "\\") || preg_match('~(?:^|/)\.[^/]*(?:/|$)~', $uri)) { http_response_code(403); exit; }
$file = realpath($root . DIRECTORY_SEPARATOR . ltrim($uri, '/'));
if (!$file || ($file !== $root && !str_starts_with($file, $root . DIRECTORY_SEPARATOR))) { http_response_code(404); exit; }
if (is_dir($file)) {
  $file = realpath($file . DIRECTORY_SEPARATOR . 'index.php');
  if (!$file || !str_starts_with($file, $root . DIRECTORY_SEPARATOR)) { http_response_code(404); exit; }
}
if (!is_file($file)) { http_response_code(404); exit; }
if (preg_match('~(?:^|/)\.[^/]*(?:/|$)~', str_replace(DIRECTORY_SEPARATOR, '/', substr($file, strlen($root)+1)))) { http_response_code(403); exit; }
if (pathinfo($file, PATHINFO_EXTENSION) === 'php') {
  // Execute explicitly, including directory index.php; do not serve PHP as bytes.
  $_SERVER['SCRIPT_FILENAME'] = $file;
  $_SERVER['SCRIPT_NAME'] = '/' . str_replace(DIRECTORY_SEPARATOR, '/', substr($file, strlen($root)+1));
  $_SERVER['PHP_SELF'] = $_SERVER['SCRIPT_NAME'];
  chdir(dirname($file));
  unset($secret, $uri, $root, $file);
  require $_SERVER['SCRIPT_FILENAME'];
  exit;
}
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'POST') { http_response_code(405); exit; }
if (preg_match('~\.(?:php[0-9]*|phtml|phar|phps|inc)(?:\.|$)~i', $file) || !preg_match('~\.(?:html?|css|js|mjs|json|svg|png|jpe?g|gif|webp|avif|ico|woff2?|ttf|otf|mp4|webm|mp3|wav|pdf)$~i', $file)) { http_response_code(403); exit; }
return false;
`;
// Keep the workspace for watches/history; only expose the actual web root.
function phpDocumentRoot(entry, workspaceRoot) {
  const workspace=fs.realpathSync(workspaceRoot), file=fs.realpathSync(entry);
  if(!isInside(workspace,file))throw new Error('PHP : fichier hors du workspace.');
  const configured=String(vscode.workspace.getConfiguration('visualWebBuilderDev',vscode.Uri.file(entry)).get('phpDocumentRoot','')||'').trim();
  if(configured){
    const candidate=fs.realpathSync(path.resolve(workspace,configured));
    if(!isInside(workspace,candidate)||!isInside(candidate,file)||!fs.statSync(candidate).isDirectory())throw new Error('PHP : racine web configurée invalide ou fichier hors de cette racine.');
    return candidate;
  }
  for(let dir=path.dirname(file);isInside(workspace,dir);dir=path.dirname(dir)){
    if(path.basename(dir).toLowerCase()==='public')return dir;
    if(dir===workspace)break;
  }
  return workspace;
}
// An internal class/template is not a URL. Find a public front controller
// in the nearest enclosing project, without searching unrelated projects.
function phpSiblingPublicEntry(entry,workspace){
  const root=fs.realpathSync(workspace),file=fs.realpathSync(entry);
  if(!isInside(root,file))return null;
  for(let dir=path.dirname(file);isInside(root,dir);dir=path.dirname(dir)){
    try{
      const pub=fs.realpathSync(path.join(dir,'public'));
      const index=fs.realpathSync(path.join(pub,'index.php'));
      if(isInside(dir,pub)&&isInside(pub,index)&&fs.statSync(index).isFile()&&!isInside(pub,file))
        return {root:pub,index,project:dir};
    }catch(_){}
    if(dir===root)break;
  }
  return null;
}

// Private file preview is deliberately static: no arbitrary method calls,
// constructor guesses, public exposure of src, or evaluation of PHP code.
function phpLiteralEchoes(source){
  const out=[];let i=0,inside=false;
  function space(){while(i<source.length){
    if(/\s/.test(source[i])){i++;continue;}
    if(source.startsWith('//',i)||source[i]==='#'&&source[i+1]!=='['){let n=source.indexOf('\n',i),end=source.indexOf('?>',i);if(end>=0&&(n<0||end<n)){i=end;break;}i=n<0?source.length:n;continue;}
    if(source.startsWith('/*',i)){let n=source.indexOf('*/',i+2);i=n<0?source.length:n+2;continue;}
    break;
  }}
  function quoted(){
    const quote=source[i++];let value='',literal=true;
    while(i<source.length){const c=source[i++];
      if(c===quote)return {value,literal};
      if(c==='\\'){if(i>=source.length)return null;const n=source[i++];
        if(quote==="'"){value+=n==="'"||n==='\\'?n:'\\'+n;}
        else if(n==='n')value+='\n';else if(n==='r')value+='\r';else if(n==='t')value+='\t';else if(n==='"'||n==='\\'||n==='$')value+=n;
        else {literal=false;value+='\\'+n;}
      }else{if(quote==='"'&&(c==='$'||c==='{'))literal=false;value+=c;}
    }return null;
  }
  while(i<source.length&&out.length<200){
    if(!inside){const next=source.indexOf('<?',i);if(next<0)break;i=next+2;if(source.slice(i,i+3).toLowerCase()==='php'&&/\s/.test(source[i+3]||'')){i+=3;inside=true;}else if(source[i]==='='){inside=true;i++;}else continue;}
    space();if(source.startsWith('?>',i)){inside=false;i+=2;continue;}
    // Conservative: do not interpret heredoc/nowdoc contents as code.
    if(source.startsWith('<<<',i))break;
    const c=source[i];if(c==="'"||c==='"'||c==='\x60'){quoted();continue;}
    const word=/^[A-Za-z_\x80-\xff][A-Za-z0-9_\x80-\xff]*/.exec(source.slice(i));
    if(!word){i++;continue;}
    const at=i;i+=word[0].length;
    if(word[0].toLowerCase()!=='echo'||/[\w$>:\\]/.test(source[at-1]||''))continue;
    space();let paren=false;if(source[i]==='('){paren=true;i++;space();}
    if(source[i]!=="'"&&source[i]!=='"')continue;
    const value=quoted();if(!value)break;space();
    if(paren){if(source[i]!==')')continue;i++;space();}
    if(value.literal&&source[i]===';'&&value.value.length<=16000)out.push({line:source.slice(0,at).split('\n').length,text:value.value});
  }return out;
}
function phpInternalPreviewHtml(session){
  const file=fs.realpathSync(session.entryHtml),workspace=fs.realpathSync(session.rootDir);
  if(!isInside(workspace,file)||!PHP_ENTRY_RE.test(file)||!fs.statSync(file).isFile()||fs.statSync(file).size>1024*1024)throw Error('Fichier PHP interne indisponible ou trop volumineux.');
  const source=fs.readFileSync(file,'utf8'),rows=phpLiteralEchoes(source);
  const title=escapeHtml(path.basename(file));
  return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>'+title+'</title></head><body style="font:16px system-ui;padding:20px"><h1>'+title+'</h1><p>Aperçu des chaînes echo du fichier · analyse statique, sans exécution des méthodes.</p>'+
    (rows.length?rows.map(r=>'<div style="margin:12px 0"><small>Ligne '+r.line+'</small><div><span data-vwb-php-text="literal" style="white-space:pre-wrap">'+escapeHtml(r.text)+'</span></div></div>').join(''):'<p>Aucun echo littéral autonome dans ce fichier. Les déclarations, interfaces et expressions dynamiques ne produisent pas de rendu seules.</p>')+
    '</body></html>';
}

function previewEntryUrlPath(session){
  if(session.phpInternalSource)return '/__vwb-php-source-preview';
  const root=session.phpMode?session.phpDocumentRoot:session.rootDir;
  const file=session.phpMode?fs.realpathSync(session.entryHtml):session.entryHtml;
  if(session.phpMode&&!isInside(root,file))throw new Error('PHP : fichier interne, hors de la racine web. Ouvre le point d’entrée public du projet.');
  return '/'+toWebPath(path.relative(root,file)).split('/').map(encodeURIComponent).join('/');
}
function phpFreePort() {
  return new Promise((resolve,reject)=>{
    const server=phpNet.createServer();server.once('error',reject);
    server.listen(0,'127.0.0.1',()=>{const port=server.address().port;server.close(err=>err?reject(err):resolve(port));});
  });
}
function phpGatewayRequest(backend, pathname, headers={}, method='GET', body) {
  return new Promise((resolve,reject)=>{
    const request=http.request({hostname:'127.0.0.1',port:backend.port,path:pathname,method,headers:backend.existing?headers:{...headers,'x-vwb-php-gateway':backend.token}}, response=>{
      const chunks=[];let size=0;
      response.on('data',chunk=>{size+=chunk.length;if(size>32*1024*1024){request.destroy(new Error('Réponse PHP trop volumineuse (32 Mo).'));return;}chunks.push(chunk);});
      response.on('error',reject);response.on('end',()=>resolve({status:response.statusCode,headers:response.headers,body:Buffer.concat(chunks)}));
    });
    request.setTimeout(15000,()=>request.destroy(new Error('Le serveur PHP ne répond pas (15 s).')));
    request.on('error',reject);request.end(body);
  });
}
// Existing development server: fixed loopback target, no shell, no credentials in logs.
const { dockerCommand, dockerComposeRows } = require('./src/server/docker-preview');
const { staticPhpMarkup, offlineFile } = require('./src/server/docker-offline-preview');
function localServerPort(value){const u=new URL(value);if(u.protocol!=='http:'||!['127.0.0.1','localhost'].includes(u.hostname)||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw new Error('Serveur PHP existant : utilise une URL HTTP locale, ex. http://127.0.0.1:8000.');return Number(u.port||80);}
// A runtime document root is a container path, never a host path or a shell command.
function dockerDocumentRootPath(value){
 let root=String(value||'').trim();
 if((root.startsWith('"')&&root.endsWith('"'))||(root.startsWith("'")&&root.endsWith("'")))root=root.slice(1,-1).trim();
 if(!root.startsWith('/')||/[\r\n\0\\]/.test(root)||root.split('/').includes('..'))return '';
 return path.posix.normalize(root).replace(/\/+$/,'')||'/';
}
// Apache's global root may differ from the default virtual host serving the published port.
async function dockerVirtualHostRoot(run,id,dir,command,port){
 if(!Number.isInteger(port)||port<1||port>65535)return '';
 try{
  const dump=String(await run(['exec',id,command,'-S'],dir));
  const lines=dump.split(/\r?\n/), candidates=[];
  const endpoint=new RegExp('^\\s*(?:\\*|_default_):'+port+'\\s+(.*)
 // Read only the single relevant variable, never dump the container environment.
 try{const root=dockerDocumentRootPath(await run(['exec',id,'printenv','WEB_DOCUMENT_ROOT'],dir));if(root)return {root,kind:'environment'};}catch(_){}
 // Alpine and Debian ship different Apache control command names.
 for(const command of ['apache2ctl','apachectl','httpd']){
  try{const dump=await run(['exec',id,command,'-t','-D','DUMP_RUN_CFG'],dir);
   const root=dockerDocumentRootPath((String(dump).match(/Main DocumentRoot:\s*"([^"\r\n]+)"/)||[])[1]);
   if(root){const virtualRoot=await dockerVirtualHostRoot(run,id,dir,command,port);return virtualRoot?{root:virtualRoot,kind:'apache-vhost'}:{root,kind:'apache-main'};}
  }catch(_){}
 }
 return null;
}
async function existingPhpBackend(session,run=dockerCommand){
 const cfg=vscode.workspace.getConfiguration('visualWebBuilderDev',vscode.Uri.file(session.entryHtml));
 const manual=String(cfg.get('phpExistingServerUrl','')||'').trim();
 if(manual)return {port:localServerPort(manual),existing:true};
 if(cfg.get('phpAutoDocker',true)===false)return null;
 const workspace=fs.realpathSync(session.rootDir),entry=fs.realpathSync(session.entryHtml);
 const configured=String(cfg.get('phpDocumentRoot','')||'').trim();
 const sibling=phpSiblingPublicEntry(entry,workspace);
 const inferred=phpDocumentRoot(sibling?.index||entry,workspace);
 let dir=path.dirname(entry),compose='';
 while(isInside(workspace,dir)){compose=['compose.yaml','compose.yml','docker-compose.yml','docker-compose.yaml'].map(n=>path.join(dir,n)).find(n=>fs.existsSync(n));if(compose||dir===workspace)break;dir=path.dirname(dir);}
 if(!compose)return null;
 session.phpDockerRequired=true;
 const projectFallback=sibling&&isInside(dir,sibling.project)?sibling:null;
 let recognizedPrivateRoot=false;
 const rows=await dockerComposeRows(run,compose,dir);const candidates=[];
 for(const row of rows){
  if(row.State!=='running'||!row.ID)continue;
  const ports=(row.Publishers||[]).filter(p=>p.Protocol==='tcp'&&[80,8000,8080].includes(Number(p.TargetPort))&&Number(p.PublishedPort)>0&&['0.0.0.0','127.0.0.1','::',''].includes(p.URL||''));
  if(!ports.length)continue;
  const info=JSON.parse(await run(['inspect','--format','{{json .Mounts}}',String(row.ID)],dir));
  const mounts=[];
  for(const mount of info){
   const destination=dockerDocumentRootPath(mount.Destination);
   if(mount.Type!=='bind'||!destination||destination==='/')continue;
   let source;try{source=fs.realpathSync(mount.Source);}catch(_){continue;}
   // A direct public bind need not contain the private PHP source file.
   if(isInside(workspace,source)&&(isInside(source,entry)||projectFallback&&isInside(source,projectFallback.root)))mounts.push({source,destination});
  }
  if(!mounts.length)continue;
  const targetPorts=[...new Set(ports.map(p=>Number(p.TargetPort)))];
  const detected=configured?null:await dockerDocumentRoot(run,String(row.ID),dir,targetPorts.length===1?targetPorts[0]:null);
  for(const {source,destination} of mounts){
   // Retain a public directory already inferred locally if probing Apache fails.
   let webRoot=configured?inferred:(isInside(source,inferred)?inferred:source);
   const standardMount=['/var/www/html','/var/www/html/public','/app/public'].includes(destination);
   if(!standardMount&&!configured&&(!detected||!(detected.root===destination||detected.root.startsWith(destination+'/'))))continue;
   if(detected&&!configured){
    const root=detected.root;
    if(root===destination||root.startsWith(destination+'/')){
     try{
      const mapped=fs.realpathSync(path.join(source,path.posix.relative(destination,root)));
      if(!isInside(source,mapped)||!fs.statSync(mapped).isDirectory())continue;
      webRoot=mapped;
     }catch(_){continue;}
    }else if(detected.kind==='environment'||detected.kind==='apache-vhost'){
     // An explicit root in the container that cannot be mapped is not a guessable mount.
     continue;
    }
   }
   // Only the confirmed document root is routable. If the source lives
   // outside it, use its project's public index, never /../src or a wider root.
   if(!isInside(source,webRoot))continue;
   let previewEntry=null;
   if(!isInside(webRoot,entry)){
     recognizedPrivateRoot=true;
     if(!projectFallback||previewFileKey(webRoot)!==previewFileKey(projectFallback.root)||!isInside(webRoot,projectFallback.index))continue;
     previewEntry=projectFallback.index;
   }
   for(const p of ports)candidates.push({port:Number(p.PublishedPort),existing:true,docker:true,webRoot,service:String(row.Service||''),dockerContainerId:String(row.ID),...(previewEntry?{previewEntry}:{})});
  }
 }
 const unique=[...new Map(candidates.map(c=>[c.port+'|'+c.webRoot,c])).values()];
 if(!unique.length&&recognizedPrivateRoot)throw new Error('Docker est actif, mais ce fichier PHP est interne à une racine web non accessible. Ouvre le point d’entrée public du projet.');
 if(unique.length!==1)throw new Error('Docker Compose détecté : '+(unique.length?'plusieurs serveurs web possibles':'aucun serveur web actif avec montage reconnu')+'. Démarre Docker ou configure visualWebBuilderDev.phpExistingServerUrl et phpDocumentRoot.');
 return unique[0];
}
function stopPhpPreview(session) {
  const backend=session.phpBackend;
  if(!backend)return;
  session.phpBackend=null;
  if(backend.existing)return;
  try{backend.child.kill();}catch(_){}
  try{fs.rmSync(backend.temp,{recursive:true,force:true});}catch(_){}
}
async function startPhpPreview(session) {
  if(vscode.workspace.isTrusted!==true)throw new Error('PHP : approuve d’abord ce workspace VS Code pour exécuter son code.');
  const sibling=phpSiblingPublicEntry(session.entryHtml,session.rootDir);
  if(sibling){session.phpInternalSource=true;session.phpDocumentRoot=sibling.root;return;}
  let existing;
  try{existing=await existingPhpBackend(session);}catch(error){
    if(!session.phpDockerRequired)throw error;
    session.phpDocumentRoot=phpDocumentRoot(session.entryHtml,session.rootDir);
    enterDockerOffline(session,error);return;
  }
  if(existing?.previewEntry&&previewFileKey(existing.previewEntry)!==previewFileKey(session.entryHtml)){session.phpInternalSource=true;session.phpDocumentRoot=existing.webRoot;return;}
  session.phpDocumentRoot=existing?.webRoot||phpDocumentRoot(session.entryHtml,session.rootDir);
  if(existing){session.phpBackend=existing;return;}
  const configured=String(vscode.workspace.getConfiguration('visualWebBuilderDev').get('phpExecutable','php')||'php');
  const executable=configured==='php'&&process.platform==='darwin'?(['/opt/homebrew/bin/php','/usr/local/bin/php'].find(p=>fs.existsSync(p))||'php'):configured;
  const port=await phpFreePort();
  const temp=fs.mkdtempSync(path.join(phpOs.tmpdir(),'vwb-php-'));
  const router=path.join(temp,'router.php');
  fs.writeFileSync(router,PHP_ROUTER,{mode:0o600});
  const token=crypto.randomBytes(32).toString('hex');
  let child;
  try{child=phpChildProcess.spawn(executable,['-d','display_errors=1','-d','log_errors=1','-S',`127.0.0.1:${port}`,'-t',session.phpDocumentRoot,router],{cwd:session.phpDocumentRoot,env:{...process.env,VWB_PHP_GATEWAY_TOKEN:token,PHP_CLI_SERVER_WORKERS:''},stdio:['ignore','ignore','pipe'],windowsHide:true});}
  catch(error){fs.rmSync(temp,{recursive:true,force:true});throw error;}
  const backend={port,token,temp,child};session.phpBackend=backend;
  let failure=null,stderr='';
  child.on('error',err=>{failure=err;});
  child.on('exit',code=>{failure=failure||new Error('Serveur PHP arrêté (code '+code+').');backend.logText=(String(backend.logText||'')+'\n[PHP] Serveur arrêté (code '+code+').').slice(-65536);});
  child.stderr.on('data',data=>{stderr=(stderr+String(data)).slice(-3000);backend.logText=(String(backend.logText||'')+String(data)).slice(-65536);});
  try{
    for(let i=0;i<60;i++){
      if(session.disposed)throw new Error('Aperçu fermé.');
      if(failure)throw failure;
      try{const ready=await phpGatewayRequest(backend,'/__vwb_php_health');if(ready.status===200&&ready.body.toString()===token)return;}catch(_){}
      await new Promise(resolve=>setTimeout(resolve,80));
    }
    throw new Error('Démarrage PHP impossible. '+stderr);
  }catch(error){stopPhpPreview(session);throw new Error('PHP : '+(error.code==='ENOENT'?'exécutable introuvable. Installe PHP ou renseigne visualWebBuilderDev.phpExecutable.':error.message));}
}
// Buffer bounded form bodies only in memory. Oversized bodies are discarded.
const PHP_POST_LIMIT=16*1024*1024;
function readPhpPostBody(req){
  return new Promise((resolve,reject)=>{
    const tooBig=()=>Object.assign(new Error('Formulaire PHP trop volumineux (16 Mo maximum).'),{httpStatus:413});
    if(Number(req.headers['content-length']||0)>PHP_POST_LIMIT){req.resume();reject(tooBig());return;}
    let size=0, chunks=[], exceeded=false;
    req.on('data',chunk=>{
      if(exceeded)return;
      size+=chunk.length;
      if(size>PHP_POST_LIMIT){exceeded=true;chunks=[];reject(tooBig());return;}
      chunks.push(chunk);
    });
    req.once('end',()=>{if(!exceeded)resolve(Buffer.concat(chunks,size));});
    req.once('aborted',()=>reject(new Error('Envoi du formulaire interrompu.')));
    req.once('error',()=>reject(new Error('Lecture du formulaire impossible.')));
  });
}
// Cookies in the cross-site VS Code iframe: keep the browser's path, expiry
// and HttpOnly enforcement. CHIPS partitions by top-level site; names are also
// scoped to this preview because HTTP cookies are NOT isolated by TCP port.
// Only the preview's own server-issued names are sent to the PHP backend.
// Never fall back to a shared server-side jar or unrelated loopback cookies.
// An authenticated envelope also keeps the upstream cookie value opaque to
// other loopback HTTP ports, which may receive browser cookies for this host.
// This is not a security boundary against malicious local processes/replay.
function phpSealCookie(name,value,key){
  const nonce=crypto.randomBytes(12),cipher=crypto.createCipheriv('aes-256-gcm',key,nonce);
  cipher.setAAD(Buffer.from(name));
  const encrypted=Buffer.concat([cipher.update(value,'utf8'),cipher.final()]);
  return Buffer.concat([nonce,cipher.getAuthTag(),encrypted]).toString('base64url');
}
function phpOpenCookie(name,value,key){
  try{
    if(!/^[A-Za-z0-9_-]+$/.test(value))return null;
    const data=Buffer.from(value,'base64url');if(data.length<28||data.length>8192)return null;
    const decipher=crypto.createDecipheriv('aes-256-gcm',key,data.subarray(0,12));
    decipher.setAAD(Buffer.from(name));decipher.setAuthTag(data.subarray(12,28));
    return Buffer.concat([decipher.update(data.subarray(28)),decipher.final()]).toString('utf8');
  }catch(_){return null;}
}
const PHP_COOKIE_NAME = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;
function phpPreviewSetCookies(values,session){
  const prefix=session.phpCookiePrefix;
  if(!prefix||!values)return [];
  const out=[];
  for(const raw of Array.isArray(values)?values:[values]){
    const [pair,...attributes]=String(raw).split(';');
    const eq=pair.indexOf('=');
    if(eq<=0)continue;
    const name=pair.slice(0,eq).trim(),value=pair.slice(eq+1).trim();
    if(!PHP_COOKIE_NAME.test(name))continue;
    const attrs=[];let valid=true,secure=false,domain=false,pathRoot=false,httpOnly=false;
    for(const attribute of attributes){
      const a=attribute.trim();if(!a)continue;
      const i=a.indexOf('=');const key=(i<0?a:a.slice(0,i)).trim().toLowerCase();
      const val=i<0?'':a.slice(i+1).trim();
      if(key==='domain'){
        domain=true;
        // Do not turn a cookie for a different host into a local cookie.
        if(!['127.0.0.1','localhost'].includes(val.toLowerCase().replace(/^\./,'')))valid=false;
        continue; // browser-side cookie must be host-only
      }
      if(key==='secure'){secure=true;continue;}
      if(key==='samesite'||key==='partitioned')continue;
      if(key==='path')pathRoot=val==='/';
      if(key==='httponly')httpOnly=true;
      attrs.push(a);
    }
    if(!valid)continue;
    // Do not accidentally accept an invalid reserved-name upstream cookie.
    if((/^__Secure-/i.test(name)&&!secure)||(/^__Host-/i.test(name)&&(!secure||domain||!pathRoot))||(/^__(?:Host-)?Http-/i.test(name)&&(!secure||!httpOnly)))continue;
    const sealed=phpSealCookie(name,value,session.phpCookieKey);
    out.push([prefix+name+'='+sealed,...attrs,'Secure','SameSite=None','Partitioned'].join('; '));
  }
  return out;
}
function phpPreviewRequestCookie(header,session){
  const prefix=session.phpCookiePrefix;if(!prefix||!header)return '';
  const pairs=[];
  for(const part of String(header).split(';')){
    const pair=part.trim(),eq=pair.indexOf('=');if(eq<=0)continue;
    const name=pair.slice(0,eq);
    if(!name.startsWith(prefix))continue;
    const original=name.slice(prefix.length);
    if(!PHP_COOKIE_NAME.test(original))continue;
    const value=phpOpenCookie(original,pair.slice(eq+1),session.phpCookieKey);
    if(value!==null)pairs.push(original+'='+value);
  }
  return pairs.join('; ');
}
function enterDockerOffline(session,error){
  session.phpBackend=null;
  session.phpDockerOffline=String(error?.message||error||'Docker indisponible').slice(0,400);
  session.phpDockerRetryAt=0;session.phpDockerOfflineOpened=false;
}
function retryDockerOffline(session){
  if(!session.phpDockerOffline||session.disposed||extensionShuttingDown)return;
  if(!session.phpDockerOfflineOpened){session.phpDockerOfflineOpened=true;return;}
  if(session.phpDockerRetry||Date.now()<(session.phpDockerRetryAt||0))return;
  session.phpDockerRetryAt=Date.now()+5000;
  session.phpDockerRetry=(async()=>{
    try{
      const backend=await existingPhpBackend(session);
      if(session.disposed||extensionShuttingDown||!session.phpDockerOffline||!backend?.docker||backend.previewEntry)return;
      // Keep the original route valid when recovering in the same webview.
      if(previewFileKey(backend.webRoot)!==previewFileKey(session.phpDocumentRoot))return;
      await runInPreviewSession(session,()=>{
        if(session.disposed||extensionShuttingDown||!session.phpDockerOffline)return;
        session.phpBackend=backend;session.phpDockerOffline=null;
        session.phpPageRevision=(session.phpPageRevision||0)+1;changeVersion++;lastWorkspaceChange=null;
      });
    }catch(error){if(!session.disposed)session.phpDockerOffline=String(error?.message||error).slice(0,400);}
    finally{session.phpDockerRetry=null;}
  })();
}
function serveDockerOffline(req,res,session,requestUrl){
  if(!['GET','HEAD'].includes(req.method))return send(res,503,'text/plain; charset=utf-8','Docker indisponible : les envois au serveur PHP sont suspendus.');
  const render=(html,status=200)=>send(res,status,'text/html; charset=utf-8',req.method==='HEAD'?'':injectBuilder(html,{phpPreview:true,phpDocker:true,phpDockerOffline:true,phpRenderedVersion:session.changeVersion,phpPageRevision:session.phpPageRevision||0},session));
  const unavailable=()=>render('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Docker indisponible</title></head><body style="font:16px system-ui;padding:20px"><h1>Docker indisponible</h1><p>Le rendu dynamique PHP nécessite Docker. Aucun HTML statique exploitable pour cette page.</p><p>Démarre Docker et les services du projet, puis recharge l’aperçu VWB.</p></body></html>');
  let resource;
  try{resource=offlineFile(session.phpDocumentRoot,session.entryHtml,requestUrl.pathname);}catch(_){}
  const doc=req.headers['sec-fetch-mode']==='navigate'||req.headers['sec-fetch-dest']==='iframe'||/\.(?:php|html?)$/i.test(requestUrl.pathname)||requestUrl.pathname==='/';
  if(!resource){if(doc){retryDockerOffline(session);return unavailable();}return send(res,404,'text/plain; charset=utf-8','Ressource statique indisponible.');}
  const {file,ext}=resource;
  try{
    if(fs.statSync(file).size>32*1024*1024)return send(res,413,'text/plain; charset=utf-8','Ressource trop volumineuse.');
    if(['.php','.html','.htm'].includes(ext)){
      retryDockerOffline(session);
      if(fs.statSync(file).size>1024*1024)return unavailable();
      const html=staticPhpMarkup(fs.readFileSync(file,'utf8'));
      if(!html||!html.trim())return unavailable();
      return render(html);
    }
    const data=fs.readFileSync(file);
    if(['.css','.js','.mjs','.svg'].includes(ext)&&data.toString('utf8').replace(ext==='.svg'?/^\s*<\?xml\s[^?]*\?>/i:/^$/,'').includes('<?'))return send(res,403,'text/plain; charset=utf-8','Ressource dynamique non disponible hors Docker.');
    const mime={'.avif':'image/avif','.otf':'font/otf','.mp4':'video/mp4','.webm':'video/webm','.mp3':'audio/mpeg','.wav':'audio/wav'}[ext]||mimeFor(ext);
    return send(res,200,mime,req.method==='HEAD'?'':data);
  }catch(_){return doc?unavailable():send(res,404,'text/plain; charset=utf-8','Ressource statique indisponible.');}
}
async function servePhpPreview(req,res,session,requestUrl){
  const injectSessionBuilder=(html,config)=>injectBuilder(html,config,session);
  if(vscode.workspace.isTrusted!==true)return send(res,403,'text/plain; charset=utf-8','Workspace PHP non approuvé.');
  if(session.phpInternalSource){
    if(!['GET','HEAD'].includes(req.method)||requestUrl.pathname!=='/__vwb-php-source-preview')return send(res,404,'text/plain; charset=utf-8','Aperçu de fichier PHP interne : route non disponible.');
    try{
      const html=phpInternalPreviewHtml(session);
      return send(res,200,'text/html; charset=utf-8',req.method==='HEAD'?'':injectSessionBuilder(html,{phpPreview:true,phpInternalSource:true,phpRenderedVersion:session.changeVersion,phpPageRevision:session.phpPageRevision||0}));
    }catch(error){return send(res,404,'text/plain; charset=utf-8','Aperçu PHP interne indisponible.');}
  }
  if(session.phpDockerOffline)return serveDockerOffline(req,res,session,requestUrl);
  if(!session.phpBackend)return send(res,503,'text/plain; charset=utf-8','Serveur PHP indisponible.');
  if(!['GET','HEAD','POST'].includes(req.method))return send(res,405,'text/plain; charset=utf-8','PHP : méthode HTTP non prise en charge.');
  const relative=decodeURIComponent(requestUrl.pathname).replace(/^\/+/, '');
  if(relative==='__vwb_php_health'||relative.split('/').some(s=>s.startsWith('.')||s.includes('\\')||s.includes('\0')))return send(res,403,'text/plain; charset=utf-8','Ressource PHP interdite.');
  if(session.phpBackend.existing && /\.(?:env|inc|phps|phtml|phar|sql|bak|log)(?:\.|$)/i.test(relative))return send(res,403,'text/plain; charset=utf-8','Ressource privée protégée.');
  const pathname=requestUrl.pathname;
  const phpRuntimeConfig={phpPreview:true,phpPublicOrigin:session.phpBackend.existing?`http://127.0.0.1:${session.phpBackend.port}`:null,phpDocker:!!session.phpBackend.docker,phpRenderedVersion:session.changeVersion,phpPageRevision:session.phpPageRevision||0};
  // Root URLs must resolve like a web server, not silently execute the
  // opened file under a different URL (which breaks relative actions).
  if(!session.phpBackend.existing && pathname==='/' && !fs.existsSync(path.join(session.phpDocumentRoot,'index.php')) && req.method==='GET'){
    res.setHeader('Location',previewEntryUrlPath(session)+requestUrl.search);
    return send(res,302,'text/plain; charset=utf-8','');
  }
  // The PHP router also validates canonical paths, extensions and the private token.
  const forwarded={host:req.headers.host,'cache-control':'no-cache','pragma':'no-cache'};for(const key of ['accept','accept-language','user-agent'])if(req.headers[key])forwarded[key]=req.headers[key];
  const cookie=phpPreviewRequestCookie(req.headers.cookie,session);if(cookie)forwarded.cookie=cookie;
  let body;
  const isDocument=req.headers['sec-fetch-mode']==='navigate' && req.headers['sec-fetch-dest']!=='empty';
  const showError=(status,message)=>isDocument?send(res,status,'text/html; charset=utf-8',injectSessionBuilder('<!doctype html><html lang="fr"><meta charset="utf-8"><title>VWB · Requête PHP</title><body><h1>Requête PHP · HTTP '+status+'</h1><p>'+escapeHtml(message)+'</p><p>Retourne au formulaire pour réessayer. VWB ne renvoie pas automatiquement les données.</p></body></html>',{...phpRuntimeConfig,phpHttpStatus:status})):send(res,status,'text/plain; charset=utf-8',message);
  if(req.method==='POST'){
    // Preserve the original form body and multipart boundary. Do not log it,
    // store it in history, or expose it to the VWB mutation API.
    try{body=await readPhpPostBody(req);}catch(error){return showError(error.httpStatus||400,error.message);}
    if(req.headers['content-type'])forwarded['content-type']=req.headers['content-type'];
    forwarded['content-length']=String(body.length);
    // PHP receives its public origin, not a privileged VWB session token.
    if(req.headers.origin)forwarded.origin=req.headers.origin;
    if(req.headers.referer)forwarded.referer=req.headers.referer;
  }
  if(session.phpBackend.existing){const upstream='http://127.0.0.1:'+session.phpBackend.port;forwarded.host='127.0.0.1:'+session.phpBackend.port;if(forwarded.origin)forwarded.origin=upstream;if(forwarded.referer){try{const ref=new URL(forwarded.referer);forwarded.referer=upstream+ref.pathname+ref.search;}catch(_){delete forwarded.referer;}}}
  let result;
  try{result=await phpGatewayRequest(session.phpBackend,pathname+requestUrl.search,forwarded,req.method,body);}catch(error){
    if(isDocument&&req.method==='GET'&&session.phpBackend?.docker&&['ECONNREFUSED','ECONNRESET','EHOSTUNREACH','ENETUNREACH'].includes(error?.code)){enterDockerOffline(session,error);return serveDockerOffline(req,res,session,requestUrl);}
    if(isDocument){const reason=error?.message==='Le serveur PHP ne répond pas (15 s).'?'Délai de réponse PHP dépassé (15 s sans activité).':error?.message==='Réponse PHP trop volumineuse (32 Mo).'?'Réponse PHP trop volumineuse (limite 32 Mo).':/^[A-Z_0-9]{2,40}$/.test(error?.code||'')?'Connexion PHP interrompue ('+error.code+').':'Connexion PHP interrompue ou réponse incomplète.';
      session.phpLastDiagnostic={at:new Date().toISOString(),reason};}
    return showError(502,'Le serveur PHP n’a pas pu traiter la requête. Consulte les logs PHP depuis le clic droit (commandes générales VWB) avant de réessayer.');
  }
  // Preview-only recovery of an unambiguous relative CSS URL. Never override
  // a successful response, an external Apache route, a document or a POST.
  if(result.status===404&&!session.phpBackend.existing&&!isDocument&&['GET','HEAD'].includes(req.method)&&
      (req.headers['sec-fetch-dest']==='style'||/text\/css/i.test(String(req.headers.accept||'')))&&/\.css$/i.test(relative)){
    const fallback=phpCssRelativeFallback(session.phpDocumentRoot,relative.split('/').filter(Boolean));
    if(fallback){res.setHeader('Location',fallback.pathname+requestUrl.search);res.setHeader('Cache-Control','no-store');return send(res,302,'text/plain; charset=utf-8','');}
  }
  const contentType=String(result.headers['content-type']||'application/octet-stream');
  const cookies=phpPreviewSetCookies(result.headers['set-cookie'],session);
  if(cookies.length)res.setHeader('Set-Cookie',cookies);
  if(result.headers.location&&result.status>=300&&result.status<400){
    let target;try{target=new URL(result.headers.location,`http://127.0.0.1:${session.serverPort}${pathname}${requestUrl.search}`);}catch(_){return showError(502,'Redirection PHP invalide.');}
    if(target.origin!==`http://127.0.0.1:${session.phpBackend.port}` && target.origin!==`http://127.0.0.1:${session.serverPort}` && !(session.phpBackend.existing&&target.origin===`http://localhost:${session.phpBackend.port}`))return showError(403,'Redirection PHP externe non prise en charge.');
    if(target.pathname.startsWith('//'))return showError(403,'Chemin de redirection PHP non autorisé.');
    res.setHeader('Location',target.pathname+target.search+target.hash);
    return send(res,result.status,'text/plain; charset=utf-8','');
  }
  if(req.method==='HEAD')return send(res,result.status,contentType,'');
  if(result.status>=400 && !result.body.toString('utf8').trim() && (isDocument || /\.php$/i.test(pathname)))return showError(result.status,result.status===404?'Fichier introuvable : '+pathname+' (racine web PHP : '+path.basename(session.phpDocumentRoot)+'). Vérifie le chemin du formulaire ou de la redirection.':'Le serveur PHP a refusé cette ressource.');
  if(/text\/html|application\/xhtml\+xml/i.test(contentType)){
    if(isDocument && result.status===200 && !result.body.toString('utf8').trim())return send(res,200,'text/html; charset=utf-8',injectSessionBuilder('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>'+escapeHtml(path.posix.basename(pathname)||'PHP')+'</title></head><body><p>PHP a renvoyé une réponse vide. Vérifie le traitement et la redirection du formulaire.</p></body></html>',phpRuntimeConfig));
    return send(res,result.status,'text/html; charset=utf-8',injectSessionBuilder(result.body,{...phpRuntimeConfig,phpHttpStatus:result.status,sourceSyncPagePath:result.status===200?pathname:null}));
  }
  if(result.status>=400 && (isDocument || (/\.php$/i.test(pathname)&& !/json/i.test(contentType)))){
    const message=escapeHtml(result.body.toString('utf8').slice(0,4000)||('HTTP '+result.status));
    return send(res,result.status,'text/html; charset=utf-8',injectSessionBuilder('<!doctype html><html lang="fr"><meta charset="utf-8"><title>VWB · Erreur PHP</title><body><h1>Erreur PHP</h1><p>Corrige le fichier puis enregistre pour relancer le rendu.</p><pre>'+message+'</pre></body></html>',{...phpRuntimeConfig,phpHttpStatus:result.status}));
  }
  if(isDocument && /^(?:text\/(?:plain|xml)|application\/(?:json|[^;]+\+json|xml))(?:;|$)/i.test(contentType) && result.status!==204 && result.status!==304){
    const message=escapeHtml(result.body.toString('utf8').slice(0,120000));
    return send(res,result.status,'text/html; charset=utf-8',injectSessionBuilder('<!doctype html><html lang="fr"><meta charset="utf-8"><title>Réponse PHP · HTTP '+result.status+'</title><body><h1>Réponse PHP · HTTP '+result.status+'</h1><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+message+'</pre></body></html>',{...phpRuntimeConfig,phpHttpStatus:result.status}));
  }
  return send(res,result.status,contentType,result.body);
}
,'i');
  for(let i=0;i<lines.length;i++){
   const m=lines[i].match(endpoint);if(!m)continue;
   let declaration=m[1];
   if(/^is a NameVirtualHost\b/i.test(declaration)){
    const next=lines[i+1]?.match(/^\s+default server\s+(.+)$/i);
    if(!next)return '';declaration=next[1];
   }
   const loc=declaration.match(/\((\/etc\/[A-Za-z0-9_./-]+\.conf):(\d+)\)\s*$/);
   if(!loc||loc[1].split('/').includes('..'))return '';
   if(!/^\/etc\/(?:apache2\/(?:sites-enabled|sites-available|conf-enabled|conf\.d)|httpd\/(?:conf|conf\.d))\//.test(loc[1]))return '';
   candidates.push({file:loc[1],line:Number(loc[2])});
  }
  if(candidates.length!==1)return '';
  const c=candidates[0];
  const config=String(await run(['exec',id,'cat',c.file],dir));
  const block=config.split(/\r?\n/).slice(c.line-1);
  if(!/^\s*<VirtualHost\b[^>]*>/i.test(block[0]||''))return '';
  const end=block.findIndex(l=>/^\s*<\/VirtualHost\s*>/i.test(l));
  if(end<0)return '';
  const directives=block.slice(1,end).filter(l=>/^\s*DocumentRoot\b/i.test(l));
  if(directives.length!==1)return '';
  const root=directives[0].match(/^\s*DocumentRoot\s+(?:"([^"]+)"|'([^']+)'|([^\s#]+))\s*(?:#.*)?$/i);
  return root?dockerDocumentRootPath(root[1]||root[2]||root[3]):'';
 }catch(_){return '';}
}
async function dockerDocumentRoot(run,id,dir,port){
 // Read only the single relevant variable, never dump the container environment.
 try{const root=dockerDocumentRootPath(await run(['exec',id,'printenv','WEB_DOCUMENT_ROOT'],dir));if(root)return {root,kind:'environment'};}catch(_){}
 // Alpine and Debian ship different Apache control command names.
 for(const command of ['apache2ctl','apachectl','httpd']){
  try{const dump=await run(['exec',id,command,'-t','-D','DUMP_RUN_CFG'],dir);
   const root=dockerDocumentRootPath((String(dump).match(/Main DocumentRoot:\s*"([^"\r\n]+)"/)||[])[1]);
   if(root){const virtualRoot=await dockerVirtualHostRoot(run,id,dir,command,port);return virtualRoot?{root:virtualRoot,kind:'apache-vhost'}:{root,kind:'apache-main'};}
  }catch(_){}
 }
 return null;
}
async function existingPhpBackend(session,run=dockerCommand){
 const cfg=vscode.workspace.getConfiguration('visualWebBuilderDev',vscode.Uri.file(session.entryHtml));
 const manual=String(cfg.get('phpExistingServerUrl','')||'').trim();
 if(manual)return {port:localServerPort(manual),existing:true};
 if(cfg.get('phpAutoDocker',true)===false)return null;
 const workspace=fs.realpathSync(session.rootDir),entry=fs.realpathSync(session.entryHtml);
 const configured=String(cfg.get('phpDocumentRoot','')||'').trim();
 const sibling=phpSiblingPublicEntry(entry,workspace);
 const inferred=phpDocumentRoot(sibling?.index||entry,workspace);
 let dir=path.dirname(entry),compose='';
 while(isInside(workspace,dir)){compose=['compose.yaml','compose.yml','docker-compose.yml','docker-compose.yaml'].map(n=>path.join(dir,n)).find(n=>fs.existsSync(n));if(compose||dir===workspace)break;dir=path.dirname(dir);}
 if(!compose)return null;
 session.phpDockerRequired=true;
 const projectFallback=sibling&&isInside(dir,sibling.project)?sibling:null;
 let recognizedPrivateRoot=false;
 const rows=await dockerComposeRows(run,compose,dir);const candidates=[];
 for(const row of rows){
  if(row.State!=='running'||!row.ID)continue;
  const ports=(row.Publishers||[]).filter(p=>p.Protocol==='tcp'&&[80,8000,8080].includes(Number(p.TargetPort))&&Number(p.PublishedPort)>0&&['0.0.0.0','127.0.0.1','::',''].includes(p.URL||''));
  if(!ports.length)continue;
  const info=JSON.parse(await run(['inspect','--format','{{json .Mounts}}',String(row.ID)],dir));
  const mounts=[];
  for(const mount of info){
   const destination=dockerDocumentRootPath(mount.Destination);
   if(mount.Type!=='bind'||!destination||destination==='/')continue;
   let source;try{source=fs.realpathSync(mount.Source);}catch(_){continue;}
   // A direct public bind need not contain the private PHP source file.
   if(isInside(workspace,source)&&(isInside(source,entry)||projectFallback&&isInside(source,projectFallback.root)))mounts.push({source,destination});
  }
  if(!mounts.length)continue;
  const detected=configured?null:await dockerDocumentRoot(run,String(row.ID),dir);
  for(const {source,destination} of mounts){
   // Retain a public directory already inferred locally if probing Apache fails.
   let webRoot=configured?inferred:(isInside(source,inferred)?inferred:source);
   const standardMount=['/var/www/html','/var/www/html/public','/app/public'].includes(destination);
   if(!standardMount&&!configured&&(!detected||!(detected.root===destination||detected.root.startsWith(destination+'/'))))continue;
   if(detected&&!configured){
    const root=detected.root;
    if(root===destination||root.startsWith(destination+'/')){
     try{
      const mapped=fs.realpathSync(path.join(source,path.posix.relative(destination,root)));
      if(!isInside(source,mapped)||!fs.statSync(mapped).isDirectory())continue;
      webRoot=mapped;
     }catch(_){continue;}
    }else if(detected.kind==='environment'){
     // An explicit root in the container that cannot be mapped is not a guessable mount.
     continue;
    }
   }
   // Only the confirmed document root is routable. If the source lives
   // outside it, use its project's public index, never /../src or a wider root.
   if(!isInside(source,webRoot))continue;
   let previewEntry=null;
   if(!isInside(webRoot,entry)){
     recognizedPrivateRoot=true;
     if(!projectFallback||previewFileKey(webRoot)!==previewFileKey(projectFallback.root)||!isInside(webRoot,projectFallback.index))continue;
     previewEntry=projectFallback.index;
   }
   for(const p of ports)candidates.push({port:Number(p.PublishedPort),existing:true,docker:true,webRoot,service:String(row.Service||''),dockerContainerId:String(row.ID),...(previewEntry?{previewEntry}:{})});
  }
 }
 const unique=[...new Map(candidates.map(c=>[c.port+'|'+c.webRoot,c])).values()];
 if(!unique.length&&recognizedPrivateRoot)throw new Error('Docker est actif, mais ce fichier PHP est interne à une racine web non accessible. Ouvre le point d’entrée public du projet.');
 if(unique.length!==1)throw new Error('Docker Compose détecté : '+(unique.length?'plusieurs serveurs web possibles':'aucun serveur web actif avec montage reconnu')+'. Démarre Docker ou configure visualWebBuilderDev.phpExistingServerUrl et phpDocumentRoot.');
 return unique[0];
}
function stopPhpPreview(session) {
  const backend=session.phpBackend;
  if(!backend)return;
  session.phpBackend=null;
  if(backend.existing)return;
  try{backend.child.kill();}catch(_){}
  try{fs.rmSync(backend.temp,{recursive:true,force:true});}catch(_){}
}
async function startPhpPreview(session) {
  if(vscode.workspace.isTrusted!==true)throw new Error('PHP : approuve d’abord ce workspace VS Code pour exécuter son code.');
  const sibling=phpSiblingPublicEntry(session.entryHtml,session.rootDir);
  if(sibling){session.phpInternalSource=true;session.phpDocumentRoot=sibling.root;return;}
  let existing;
  try{existing=await existingPhpBackend(session);}catch(error){
    if(!session.phpDockerRequired)throw error;
    session.phpDocumentRoot=phpDocumentRoot(session.entryHtml,session.rootDir);
    enterDockerOffline(session,error);return;
  }
  if(existing?.previewEntry&&previewFileKey(existing.previewEntry)!==previewFileKey(session.entryHtml)){session.phpInternalSource=true;session.phpDocumentRoot=existing.webRoot;return;}
  session.phpDocumentRoot=existing?.webRoot||phpDocumentRoot(session.entryHtml,session.rootDir);
  if(existing){session.phpBackend=existing;return;}
  const configured=String(vscode.workspace.getConfiguration('visualWebBuilderDev').get('phpExecutable','php')||'php');
  const executable=configured==='php'&&process.platform==='darwin'?(['/opt/homebrew/bin/php','/usr/local/bin/php'].find(p=>fs.existsSync(p))||'php'):configured;
  const port=await phpFreePort();
  const temp=fs.mkdtempSync(path.join(phpOs.tmpdir(),'vwb-php-'));
  const router=path.join(temp,'router.php');
  fs.writeFileSync(router,PHP_ROUTER,{mode:0o600});
  const token=crypto.randomBytes(32).toString('hex');
  let child;
  try{child=phpChildProcess.spawn(executable,['-d','display_errors=1','-d','log_errors=1','-S',`127.0.0.1:${port}`,'-t',session.phpDocumentRoot,router],{cwd:session.phpDocumentRoot,env:{...process.env,VWB_PHP_GATEWAY_TOKEN:token,PHP_CLI_SERVER_WORKERS:''},stdio:['ignore','ignore','pipe'],windowsHide:true});}
  catch(error){fs.rmSync(temp,{recursive:true,force:true});throw error;}
  const backend={port,token,temp,child};session.phpBackend=backend;
  let failure=null,stderr='';
  child.on('error',err=>{failure=err;});
  child.on('exit',code=>{failure=failure||new Error('Serveur PHP arrêté (code '+code+').');backend.logText=(String(backend.logText||'')+'\n[PHP] Serveur arrêté (code '+code+').').slice(-65536);});
  child.stderr.on('data',data=>{stderr=(stderr+String(data)).slice(-3000);backend.logText=(String(backend.logText||'')+String(data)).slice(-65536);});
  try{
    for(let i=0;i<60;i++){
      if(session.disposed)throw new Error('Aperçu fermé.');
      if(failure)throw failure;
      try{const ready=await phpGatewayRequest(backend,'/__vwb_php_health');if(ready.status===200&&ready.body.toString()===token)return;}catch(_){}
      await new Promise(resolve=>setTimeout(resolve,80));
    }
    throw new Error('Démarrage PHP impossible. '+stderr);
  }catch(error){stopPhpPreview(session);throw new Error('PHP : '+(error.code==='ENOENT'?'exécutable introuvable. Installe PHP ou renseigne visualWebBuilderDev.phpExecutable.':error.message));}
}
// Buffer bounded form bodies only in memory. Oversized bodies are discarded.
const PHP_POST_LIMIT=16*1024*1024;
function readPhpPostBody(req){
  return new Promise((resolve,reject)=>{
    const tooBig=()=>Object.assign(new Error('Formulaire PHP trop volumineux (16 Mo maximum).'),{httpStatus:413});
    if(Number(req.headers['content-length']||0)>PHP_POST_LIMIT){req.resume();reject(tooBig());return;}
    let size=0, chunks=[], exceeded=false;
    req.on('data',chunk=>{
      if(exceeded)return;
      size+=chunk.length;
      if(size>PHP_POST_LIMIT){exceeded=true;chunks=[];reject(tooBig());return;}
      chunks.push(chunk);
    });
    req.once('end',()=>{if(!exceeded)resolve(Buffer.concat(chunks,size));});
    req.once('aborted',()=>reject(new Error('Envoi du formulaire interrompu.')));
    req.once('error',()=>reject(new Error('Lecture du formulaire impossible.')));
  });
}
// Cookies in the cross-site VS Code iframe: keep the browser's path, expiry
// and HttpOnly enforcement. CHIPS partitions by top-level site; names are also
// scoped to this preview because HTTP cookies are NOT isolated by TCP port.
// Only the preview's own server-issued names are sent to the PHP backend.
// Never fall back to a shared server-side jar or unrelated loopback cookies.
// An authenticated envelope also keeps the upstream cookie value opaque to
// other loopback HTTP ports, which may receive browser cookies for this host.
// This is not a security boundary against malicious local processes/replay.
function phpSealCookie(name,value,key){
  const nonce=crypto.randomBytes(12),cipher=crypto.createCipheriv('aes-256-gcm',key,nonce);
  cipher.setAAD(Buffer.from(name));
  const encrypted=Buffer.concat([cipher.update(value,'utf8'),cipher.final()]);
  return Buffer.concat([nonce,cipher.getAuthTag(),encrypted]).toString('base64url');
}
function phpOpenCookie(name,value,key){
  try{
    if(!/^[A-Za-z0-9_-]+$/.test(value))return null;
    const data=Buffer.from(value,'base64url');if(data.length<28||data.length>8192)return null;
    const decipher=crypto.createDecipheriv('aes-256-gcm',key,data.subarray(0,12));
    decipher.setAAD(Buffer.from(name));decipher.setAuthTag(data.subarray(12,28));
    return Buffer.concat([decipher.update(data.subarray(28)),decipher.final()]).toString('utf8');
  }catch(_){return null;}
}
const PHP_COOKIE_NAME = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;
function phpPreviewSetCookies(values,session){
  const prefix=session.phpCookiePrefix;
  if(!prefix||!values)return [];
  const out=[];
  for(const raw of Array.isArray(values)?values:[values]){
    const [pair,...attributes]=String(raw).split(';');
    const eq=pair.indexOf('=');
    if(eq<=0)continue;
    const name=pair.slice(0,eq).trim(),value=pair.slice(eq+1).trim();
    if(!PHP_COOKIE_NAME.test(name))continue;
    const attrs=[];let valid=true,secure=false,domain=false,pathRoot=false,httpOnly=false;
    for(const attribute of attributes){
      const a=attribute.trim();if(!a)continue;
      const i=a.indexOf('=');const key=(i<0?a:a.slice(0,i)).trim().toLowerCase();
      const val=i<0?'':a.slice(i+1).trim();
      if(key==='domain'){
        domain=true;
        // Do not turn a cookie for a different host into a local cookie.
        if(!['127.0.0.1','localhost'].includes(val.toLowerCase().replace(/^\./,'')))valid=false;
        continue; // browser-side cookie must be host-only
      }
      if(key==='secure'){secure=true;continue;}
      if(key==='samesite'||key==='partitioned')continue;
      if(key==='path')pathRoot=val==='/';
      if(key==='httponly')httpOnly=true;
      attrs.push(a);
    }
    if(!valid)continue;
    // Do not accidentally accept an invalid reserved-name upstream cookie.
    if((/^__Secure-/i.test(name)&&!secure)||(/^__Host-/i.test(name)&&(!secure||domain||!pathRoot))||(/^__(?:Host-)?Http-/i.test(name)&&(!secure||!httpOnly)))continue;
    const sealed=phpSealCookie(name,value,session.phpCookieKey);
    out.push([prefix+name+'='+sealed,...attrs,'Secure','SameSite=None','Partitioned'].join('; '));
  }
  return out;
}
function phpPreviewRequestCookie(header,session){
  const prefix=session.phpCookiePrefix;if(!prefix||!header)return '';
  const pairs=[];
  for(const part of String(header).split(';')){
    const pair=part.trim(),eq=pair.indexOf('=');if(eq<=0)continue;
    const name=pair.slice(0,eq);
    if(!name.startsWith(prefix))continue;
    const original=name.slice(prefix.length);
    if(!PHP_COOKIE_NAME.test(original))continue;
    const value=phpOpenCookie(original,pair.slice(eq+1),session.phpCookieKey);
    if(value!==null)pairs.push(original+'='+value);
  }
  return pairs.join('; ');
}
function enterDockerOffline(session,error){
  session.phpBackend=null;
  session.phpDockerOffline=String(error?.message||error||'Docker indisponible').slice(0,400);
  session.phpDockerRetryAt=0;session.phpDockerOfflineOpened=false;
}
function retryDockerOffline(session){
  if(!session.phpDockerOffline||session.disposed||extensionShuttingDown)return;
  if(!session.phpDockerOfflineOpened){session.phpDockerOfflineOpened=true;return;}
  if(session.phpDockerRetry||Date.now()<(session.phpDockerRetryAt||0))return;
  session.phpDockerRetryAt=Date.now()+5000;
  session.phpDockerRetry=(async()=>{
    try{
      const backend=await existingPhpBackend(session);
      if(session.disposed||extensionShuttingDown||!session.phpDockerOffline||!backend?.docker||backend.previewEntry)return;
      // Keep the original route valid when recovering in the same webview.
      if(previewFileKey(backend.webRoot)!==previewFileKey(session.phpDocumentRoot))return;
      await runInPreviewSession(session,()=>{
        if(session.disposed||extensionShuttingDown||!session.phpDockerOffline)return;
        session.phpBackend=backend;session.phpDockerOffline=null;
        session.phpPageRevision=(session.phpPageRevision||0)+1;changeVersion++;lastWorkspaceChange=null;
      });
    }catch(error){if(!session.disposed)session.phpDockerOffline=String(error?.message||error).slice(0,400);}
    finally{session.phpDockerRetry=null;}
  })();
}
function serveDockerOffline(req,res,session,requestUrl){
  if(!['GET','HEAD'].includes(req.method))return send(res,503,'text/plain; charset=utf-8','Docker indisponible : les envois au serveur PHP sont suspendus.');
  const render=(html,status=200)=>send(res,status,'text/html; charset=utf-8',req.method==='HEAD'?'':injectBuilder(html,{phpPreview:true,phpDocker:true,phpDockerOffline:true,phpRenderedVersion:session.changeVersion,phpPageRevision:session.phpPageRevision||0},session));
  const unavailable=()=>render('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Docker indisponible</title></head><body style="font:16px system-ui;padding:20px"><h1>Docker indisponible</h1><p>Le rendu dynamique PHP nécessite Docker. Aucun HTML statique exploitable pour cette page.</p><p>Démarre Docker et les services du projet, puis recharge l’aperçu VWB.</p></body></html>');
  let resource;
  try{resource=offlineFile(session.phpDocumentRoot,session.entryHtml,requestUrl.pathname);}catch(_){}
  const doc=req.headers['sec-fetch-mode']==='navigate'||req.headers['sec-fetch-dest']==='iframe'||/\.(?:php|html?)$/i.test(requestUrl.pathname)||requestUrl.pathname==='/';
  if(!resource){if(doc){retryDockerOffline(session);return unavailable();}return send(res,404,'text/plain; charset=utf-8','Ressource statique indisponible.');}
  const {file,ext}=resource;
  try{
    if(fs.statSync(file).size>32*1024*1024)return send(res,413,'text/plain; charset=utf-8','Ressource trop volumineuse.');
    if(['.php','.html','.htm'].includes(ext)){
      retryDockerOffline(session);
      if(fs.statSync(file).size>1024*1024)return unavailable();
      const html=staticPhpMarkup(fs.readFileSync(file,'utf8'));
      if(!html||!html.trim())return unavailable();
      return render(html);
    }
    const data=fs.readFileSync(file);
    if(['.css','.js','.mjs','.svg'].includes(ext)&&data.toString('utf8').replace(ext==='.svg'?/^\s*<\?xml\s[^?]*\?>/i:/^$/,'').includes('<?'))return send(res,403,'text/plain; charset=utf-8','Ressource dynamique non disponible hors Docker.');
    const mime={'.avif':'image/avif','.otf':'font/otf','.mp4':'video/mp4','.webm':'video/webm','.mp3':'audio/mpeg','.wav':'audio/wav'}[ext]||mimeFor(ext);
    return send(res,200,mime,req.method==='HEAD'?'':data);
  }catch(_){return doc?unavailable():send(res,404,'text/plain; charset=utf-8','Ressource statique indisponible.');}
}
async function servePhpPreview(req,res,session,requestUrl){
  const injectSessionBuilder=(html,config)=>injectBuilder(html,config,session);
  if(vscode.workspace.isTrusted!==true)return send(res,403,'text/plain; charset=utf-8','Workspace PHP non approuvé.');
  if(session.phpInternalSource){
    if(!['GET','HEAD'].includes(req.method)||requestUrl.pathname!=='/__vwb-php-source-preview')return send(res,404,'text/plain; charset=utf-8','Aperçu de fichier PHP interne : route non disponible.');
    try{
      const html=phpInternalPreviewHtml(session);
      return send(res,200,'text/html; charset=utf-8',req.method==='HEAD'?'':injectSessionBuilder(html,{phpPreview:true,phpInternalSource:true,phpRenderedVersion:session.changeVersion,phpPageRevision:session.phpPageRevision||0}));
    }catch(error){return send(res,404,'text/plain; charset=utf-8','Aperçu PHP interne indisponible.');}
  }
  if(session.phpDockerOffline)return serveDockerOffline(req,res,session,requestUrl);
  if(!session.phpBackend)return send(res,503,'text/plain; charset=utf-8','Serveur PHP indisponible.');
  if(!['GET','HEAD','POST'].includes(req.method))return send(res,405,'text/plain; charset=utf-8','PHP : méthode HTTP non prise en charge.');
  const relative=decodeURIComponent(requestUrl.pathname).replace(/^\/+/, '');
  if(relative==='__vwb_php_health'||relative.split('/').some(s=>s.startsWith('.')||s.includes('\\')||s.includes('\0')))return send(res,403,'text/plain; charset=utf-8','Ressource PHP interdite.');
  if(session.phpBackend.existing && /\.(?:env|inc|phps|phtml|phar|sql|bak|log)(?:\.|$)/i.test(relative))return send(res,403,'text/plain; charset=utf-8','Ressource privée protégée.');
  const pathname=requestUrl.pathname;
  const phpRuntimeConfig={phpPreview:true,phpPublicOrigin:session.phpBackend.existing?`http://127.0.0.1:${session.phpBackend.port}`:null,phpDocker:!!session.phpBackend.docker,phpRenderedVersion:session.changeVersion,phpPageRevision:session.phpPageRevision||0};
  // Root URLs must resolve like a web server, not silently execute the
  // opened file under a different URL (which breaks relative actions).
  if(!session.phpBackend.existing && pathname==='/' && !fs.existsSync(path.join(session.phpDocumentRoot,'index.php')) && req.method==='GET'){
    res.setHeader('Location',previewEntryUrlPath(session)+requestUrl.search);
    return send(res,302,'text/plain; charset=utf-8','');
  }
  // The PHP router also validates canonical paths, extensions and the private token.
  const forwarded={host:req.headers.host,'cache-control':'no-cache','pragma':'no-cache'};for(const key of ['accept','accept-language','user-agent'])if(req.headers[key])forwarded[key]=req.headers[key];
  const cookie=phpPreviewRequestCookie(req.headers.cookie,session);if(cookie)forwarded.cookie=cookie;
  let body;
  const isDocument=req.headers['sec-fetch-mode']==='navigate' && req.headers['sec-fetch-dest']!=='empty';
  const showError=(status,message)=>isDocument?send(res,status,'text/html; charset=utf-8',injectSessionBuilder('<!doctype html><html lang="fr"><meta charset="utf-8"><title>VWB · Requête PHP</title><body><h1>Requête PHP · HTTP '+status+'</h1><p>'+escapeHtml(message)+'</p><p>Retourne au formulaire pour réessayer. VWB ne renvoie pas automatiquement les données.</p></body></html>',{...phpRuntimeConfig,phpHttpStatus:status})):send(res,status,'text/plain; charset=utf-8',message);
  if(req.method==='POST'){
    // Preserve the original form body and multipart boundary. Do not log it,
    // store it in history, or expose it to the VWB mutation API.
    try{body=await readPhpPostBody(req);}catch(error){return showError(error.httpStatus||400,error.message);}
    if(req.headers['content-type'])forwarded['content-type']=req.headers['content-type'];
    forwarded['content-length']=String(body.length);
    // PHP receives its public origin, not a privileged VWB session token.
    if(req.headers.origin)forwarded.origin=req.headers.origin;
    if(req.headers.referer)forwarded.referer=req.headers.referer;
  }
  if(session.phpBackend.existing){const upstream='http://127.0.0.1:'+session.phpBackend.port;forwarded.host='127.0.0.1:'+session.phpBackend.port;if(forwarded.origin)forwarded.origin=upstream;if(forwarded.referer){try{const ref=new URL(forwarded.referer);forwarded.referer=upstream+ref.pathname+ref.search;}catch(_){delete forwarded.referer;}}}
  let result;
  try{result=await phpGatewayRequest(session.phpBackend,pathname+requestUrl.search,forwarded,req.method,body);}catch(error){
    if(isDocument&&req.method==='GET'&&session.phpBackend?.docker&&['ECONNREFUSED','ECONNRESET','EHOSTUNREACH','ENETUNREACH'].includes(error?.code)){enterDockerOffline(session,error);return serveDockerOffline(req,res,session,requestUrl);}
    if(isDocument){const reason=error?.message==='Le serveur PHP ne répond pas (15 s).'?'Délai de réponse PHP dépassé (15 s sans activité).':error?.message==='Réponse PHP trop volumineuse (32 Mo).'?'Réponse PHP trop volumineuse (limite 32 Mo).':/^[A-Z_0-9]{2,40}$/.test(error?.code||'')?'Connexion PHP interrompue ('+error.code+').':'Connexion PHP interrompue ou réponse incomplète.';
      session.phpLastDiagnostic={at:new Date().toISOString(),reason};}
    return showError(502,'Le serveur PHP n’a pas pu traiter la requête. Consulte les logs PHP depuis le clic droit (commandes générales VWB) avant de réessayer.');
  }
  // Preview-only recovery of an unambiguous relative CSS URL. Never override
  // a successful response, an external Apache route, a document or a POST.
  if(result.status===404&&!session.phpBackend.existing&&!isDocument&&['GET','HEAD'].includes(req.method)&&
      (req.headers['sec-fetch-dest']==='style'||/text\/css/i.test(String(req.headers.accept||'')))&&/\.css$/i.test(relative)){
    const fallback=phpCssRelativeFallback(session.phpDocumentRoot,relative.split('/').filter(Boolean));
    if(fallback){res.setHeader('Location',fallback.pathname+requestUrl.search);res.setHeader('Cache-Control','no-store');return send(res,302,'text/plain; charset=utf-8','');}
  }
  const contentType=String(result.headers['content-type']||'application/octet-stream');
  const cookies=phpPreviewSetCookies(result.headers['set-cookie'],session);
  if(cookies.length)res.setHeader('Set-Cookie',cookies);
  if(result.headers.location&&result.status>=300&&result.status<400){
    let target;try{target=new URL(result.headers.location,`http://127.0.0.1:${session.serverPort}${pathname}${requestUrl.search}`);}catch(_){return showError(502,'Redirection PHP invalide.');}
    if(target.origin!==`http://127.0.0.1:${session.phpBackend.port}` && target.origin!==`http://127.0.0.1:${session.serverPort}` && !(session.phpBackend.existing&&target.origin===`http://localhost:${session.phpBackend.port}`))return showError(403,'Redirection PHP externe non prise en charge.');
    if(target.pathname.startsWith('//'))return showError(403,'Chemin de redirection PHP non autorisé.');
    res.setHeader('Location',target.pathname+target.search+target.hash);
    return send(res,result.status,'text/plain; charset=utf-8','');
  }
  if(req.method==='HEAD')return send(res,result.status,contentType,'');
  if(result.status>=400 && !result.body.toString('utf8').trim() && (isDocument || /\.php$/i.test(pathname)))return showError(result.status,result.status===404?'Fichier introuvable : '+pathname+' (racine web PHP : '+path.basename(session.phpDocumentRoot)+'). Vérifie le chemin du formulaire ou de la redirection.':'Le serveur PHP a refusé cette ressource.');
  if(/text\/html|application\/xhtml\+xml/i.test(contentType)){
    if(isDocument && result.status===200 && !result.body.toString('utf8').trim())return send(res,200,'text/html; charset=utf-8',injectSessionBuilder('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>'+escapeHtml(path.posix.basename(pathname)||'PHP')+'</title></head><body><p>PHP a renvoyé une réponse vide. Vérifie le traitement et la redirection du formulaire.</p></body></html>',phpRuntimeConfig));
    return send(res,result.status,'text/html; charset=utf-8',injectSessionBuilder(result.body,{...phpRuntimeConfig,phpHttpStatus:result.status,sourceSyncPagePath:result.status===200?pathname:null}));
  }
  if(result.status>=400 && (isDocument || (/\.php$/i.test(pathname)&& !/json/i.test(contentType)))){
    const message=escapeHtml(result.body.toString('utf8').slice(0,4000)||('HTTP '+result.status));
    return send(res,result.status,'text/html; charset=utf-8',injectSessionBuilder('<!doctype html><html lang="fr"><meta charset="utf-8"><title>VWB · Erreur PHP</title><body><h1>Erreur PHP</h1><p>Corrige le fichier puis enregistre pour relancer le rendu.</p><pre>'+message+'</pre></body></html>',{...phpRuntimeConfig,phpHttpStatus:result.status}));
  }
  if(isDocument && /^(?:text\/(?:plain|xml)|application\/(?:json|[^;]+\+json|xml))(?:;|$)/i.test(contentType) && result.status!==204 && result.status!==304){
    const message=escapeHtml(result.body.toString('utf8').slice(0,120000));
    return send(res,result.status,'text/html; charset=utf-8',injectSessionBuilder('<!doctype html><html lang="fr"><meta charset="utf-8"><title>Réponse PHP · HTTP '+result.status+'</title><body><h1>Réponse PHP · HTTP '+result.status+'</h1><pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+message+'</pre></body></html>',{...phpRuntimeConfig,phpHttpStatus:result.status}));
  }
  return send(res,result.status,contentType,result.body);
}
