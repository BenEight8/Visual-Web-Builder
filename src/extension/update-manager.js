'use strict';
// Ordinary updates remain channel-isolated. Explicit forward-only channel switches are supported.
// No GitHub secret enters a webview, workspace or source file.
const fs=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const crypto=require('node:crypto');
const API='https://api.github.com/repos/BenEight8/Visual-Web-Builder';
const SECRET='vwb.devUpdates.githubReadToken';
const LIMIT=80*1024*1024;
function devVersion(v){const m=/^(\d+)\.(\d+)\.(\d+)-dev\.(\d+)$/.exec(v||'');if(!m)return null;const p=m.slice(1).map(Number);return p.every(Number.isSafeInteger)?p:null;}
function stableVersion(v){const m=/^(\d+)\.(\d+)\.(\d+)$/.exec(v||'');if(!m)return null;const p=m.slice(1).map(Number);return p.every(Number.isSafeInteger)?p:null;}
function channelFor(v){return devVersion(v)?'dev':stableVersion(v)?'stable':null;}
function compare(a,b){const channel=channelFor(a);if(!channel||channel!==channelFor(b))throw Error('Canaux de versions incompatibles');const parse=channel==='dev'?devVersion:stableVersion;const x=parse(a),y=parse(b);for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]>y[i]?1:-1;return 0;}
function releaseCandidates(releases,channel){
 if(!channel||!Array.isArray(releases))return [];
 const matches=[];
 for(const r of releases){
  if(!r||r.draft!==false||r.prerelease!==(channel==='dev')||typeof r.tag_name!=='string'||!r.tag_name.startsWith('v'))continue;
  const version=r.tag_name.slice(1);
  if(channelFor(version)!==channel)continue;
  const assets=Array.isArray(r.assets)?r.assets.filter(a=>a&&a.name===(channel==='dev'?'visual-web-builder-dev-':'visual-web-builder-')+version+'.vsix'&&a.state==='uploaded'&&Number.isSafeInteger(a.id)&&a.id>0&&Number.isSafeInteger(a.size)&&a.size>0&&a.size<=LIMIT&&/^sha256:[a-f0-9]{64}$/i.test(a.digest||'')):[];
  if(assets.length===1)matches.push({version,asset:assets[0],notes:typeof r.body==='string'?r.body:''});
 }
 return matches.sort((a,b)=>compare(b.version,a.version));
}
function selectRelease(releases,current){return releaseCandidates(releases,channelFor(current)).find(r=>compare(r.version,current)>0)||null;}
// SemVer: the stable release of a DEV's base version is strictly newer, regardless of DEV counter.
function selectPublicTransition(releases,current){
 const dev=devVersion(current);if(!dev)return null;
 const floor=dev.slice(0,3).join('.');
 return releaseCandidates(releases,'stable').find(r=>compare(r.version,floor)>=0)||null;
}
function selectDevTransition(releases,current){
 if(!stableVersion(current))return null;
 return releaseCandidates(releases,'dev').find(r=>compare(devVersion(r.version).slice(0,3).join('.'),current)>0)||null;
}
function eligibleUpdate(current,target){
 const from=channelFor(current),to=channelFor(target);if(!from||!to)return false;
 if(from===to)return compare(target,current)>0;
 if(from==='dev'&&to==='stable')return compare(target,devVersion(current).slice(0,3).join('.'))>=0;
 return from==='stable'&&to==='dev'&&compare(devVersion(target).slice(0,3).join('.'),current)>0;
}
// Release notes are independent of the downloadable asset: show published
// changes within the chosen upgrade range, even if an intermediate VSIX is gone.
const COMPAT_HISTORY_HEADING='## Historique de compatibilité (versions précédentes)';
function ownReleaseNotes(r){
 const raw=typeof r?.body==='string'?r.body:'';
 const lines=raw.split(/\r?\n/),legacy=lines.findIndex(line=>line.trim()===COMPAT_HISTORY_HEADING);
 return (legacy<0?raw:lines.slice(0,legacy).join('\n')).trim();
}
function installedReleaseNotes(releases,current){
 const channel=channelFor(current);
 if(!channel||!Array.isArray(releases))return {notes:'',notesCount:0};
 const release=releases.find(r=>r&&r.draft===false&&r.prerelease===(channel==='dev')&&r.tag_name==='v'+current);
 const body=ownReleaseNotes(release);
 return {notes:body.slice(0,12000)+(body.length>12000?'\n\nNotes tronquées : consulte la release GitHub pour le détail.':''),notesCount:release?1:0};
}
function releaseNotesBetween(releases,current,target){
 const channel=channelFor(current);
 if(!channel||channel!==channelFor(target)||compare(target,current)<=0||!Array.isArray(releases))return {notes:'',notesCount:0};
 const versions=new Map();
 for(const r of releases){
  if(!r||r.draft!==false||r.prerelease!==(channel==='dev')||typeof r.tag_name!=='string'||!r.tag_name.startsWith('v'))continue;
  const version=r.tag_name.slice(1);
  if(channelFor(version)!==channel||compare(version,current)<=0||compare(version,target)>0||versions.has(version))continue;
  // DEV.48's one-time compatibility recap is for old clients only.
  // Never repeat earlier notes when the new client can retrieve each release.
  const own=ownReleaseNotes(r);
  versions.set(version,own||'Aucune note publiée pour cette version.');
 }
 const ordered=[...versions.entries()].sort((a,b)=>compare(b[0],a[0]));
 let budget=240000;
 const sections=ordered.map(([version,body])=>{
  const heading='## VWB '+version;
  const limit=Math.min(12000,Math.max(0,budget));
  const content=limit?body.slice(0,limit):'Notes non affichées : limite de taille atteinte.';
  budget-=Math.min(body.length,limit);
  const firstLine=content.split(/\r?\n/,1)[0];
  const hasVersionHeading=/^#{1,6}\s+/.test(firstLine)&&firstLine.includes(version);
  return (ordered.length===1||hasVersionHeading?'':heading+'\n\n')+content+(limit&&body.length>limit?'\n\nNotes tronquées : consulte la release GitHub pour le détail.':'');
 });
 return {notes:sections.join('\n\n'),notesCount:ordered.length};
}
// A bounded, text-only catalog for the richer Update Center. The serialized
// string preserves stable state equality during automatic refreshes.
function releaseCatalog(releases,current,target){
 const channel=channelFor(current),end=target||current,rows=new Map();
 if(!channel||channel!==channelFor(end)||!Array.isArray(releases))return '[]';
 for(const r of releases){
  if(!r||r.draft!==false||r.prerelease!==(channel==='dev')||typeof r.tag_name!=='string'||!r.tag_name.startsWith('v'))continue;
  const version=r.tag_name.slice(1);if(channelFor(version)!==channel||rows.has(version)||compare(version,end)>0||(target?compare(version,current)<=0:version!==current))continue;
  const own=ownReleaseNotes(r),date=typeof r.published_at==='string'&&/^\d{4}-\d{2}-\d{2}T/.test(r.published_at)&&Number.isFinite(Date.parse(r.published_at))?r.published_at:null;
  rows.set(version,{version,date,body:own.slice(0,12000)+(own.length>12000?'\n\nNotes tronquées : consulte la release GitHub.':'')});
 }
 let budget=240000;
 return JSON.stringify([...rows.values()].sort((a,b)=>compare(b.version,a.version)).map(r=>{const body=r.body.slice(0,budget);budget-=body.length;return {...r,body:body+(body.length<r.body.length?'\nNotes tronquées : limite de taille atteinte.':'')};}));
}
function redirectAllowed(url){return url.protocol==='https:'&&!url.username&&!url.password&&(!url.port||url.port==='443')&&['release-assets.githubusercontent.com','objects.githubusercontent.com','github-releases.githubusercontent.com'].includes(url.hostname);}
function headers(token,accept){return {'Accept':accept,...(token?{'Authorization':'Bearer '+token}:{}),'X-GitHub-Api-Version':'2022-11-28','User-Agent':'VWB-Update-Manager'};}
async function request(url,token,accept,signal,fetchImpl=fetch){
 let res=await fetchImpl(url,{headers:headers(token,accept),redirect:'manual',signal});
 if(accept==='application/octet-stream'&&[301,302,303,307,308].includes(res.status)){
  const location=res.headers.get('location');if(!location)throw Error('Redirection GitHub absente');
  const next=new URL(location);if(!redirectAllowed(next))throw Error('Redirection de téléchargement refusée');
  await res.body?.cancel();res=await fetchImpl(next,{redirect:'manual',signal});
 }
 if(!res.ok){await res.body?.cancel();const error=Error('GitHub HTTP '+res.status);error.status=res.status;const retry=res.headers?.get?.('retry-after'),remaining=res.headers?.get?.('x-ratelimit-remaining'),reset=res.headers?.get?.('x-ratelimit-reset');error.rateLimited=res.status===429||(res.status===403&&(remaining==='0'||retry!=null));if(error.rateLimited)error.retryAt=Math.max(Date.now()+60000,retry!=null&&Number.isFinite(Number(retry))?Date.now()+Number(retry)*1000:0,remaining==='0'&&reset?Number(reset)*1000||0:0);throw error;}
 return res;
}
async function readBounded(res,max,progress){
 const reader=res.body?.getReader();if(!reader)throw Error('Réponse GitHub vide');
 const chunks=[];let total=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>max)throw Error('Téléchargement trop volumineux');chunks.push(Buffer.from(value));progress?.(total);}}finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
 return Buffer.concat(chunks,total);
}
async function listReleases(token){
 const signal=AbortSignal.timeout(20000), releases=[];
 for(let page=1;page<=10;page++){
  const res=await request(API+'/releases?per_page=100&page='+page,token,'application/vnd.github+json',signal);
  const rows=JSON.parse((await readBounded(res,12*1024*1024)).toString('utf8'));if(!Array.isArray(rows))throw Error('Réponse GitHub invalide');
  releases.push(...rows);if(rows.length<100)return releases;
 }
 throw Error('Trop de versions GitHub : vérification interrompue');
}
function publicAssetUrl(asset){
 const m=/^visual-web-builder(-dev)?-(\d+\.\d+\.\d+(?:-dev\.\d+)?)\.vsix$/.exec(asset?.name||'');
 if(!m||channelFor(m[2])!==(m[1]?'dev':'stable'))throw Error('Nom du VSIX public invalide');
 return 'https://github.com/BenEight8/Visual-Web-Builder/releases/download/v'+m[2]+'/'+asset.name;
}
async function download(asset,token,progress,signal){
 const res=await request(token?API+'/releases/assets/'+asset.id:publicAssetUrl(asset),token,'application/octet-stream',signal);
 const data=await readBounded(res,asset.size,progress);
 if(data.length!==asset.size)throw Error('Taille du VSIX incorrecte');
 const digest='sha256:'+crypto.createHash('sha256').update(data).digest('hex');
 if(digest.toLowerCase()!==asset.digest.toLowerCase())throw Error('Intégrité SHA-256 du VSIX incorrecte');
 if(data[0]!==80||data[1]!==75)throw Error('Le téléchargement n’est pas une archive VSIX');
 return data;
}
// Popup UI is mounted only in the trusted parent preview webview.
const CHECK_INTERVAL=20*1000;
// Anonymous GitHub requests have a much smaller quota than authenticated DEV requests.
const ANONYMOUS_INTERVAL=120*1000;
function register(vscode,context,options={}){
 const current=context.extension.packageJSON.version,channel=channelFor(current),channelLabel=channel==='dev'?'DEV':'Public';
 const rawBuild=/(?:^|-)pre-(?:dev|public)(?:[.-]|$)/i.test(current);
 const list=options.listReleases||listReleases,fetchAsset=options.download||download;
 let panel=null,checkTask=null,installing=false,pendingVersion=null,selected=null,authToken=null,disposed=false,lastSuccess=0,authBusy=false,resetPrevious=null,popupInstance=null,popupAnchor=null,staged=null,nextSlowCheck=0,retryAt=0;
 let releaseRows=[],sameChannel=null,publicTransition=null,devTransition=null,choice='auto',devConfirmation=null;
 let state={phase:'checking',current,channel:channelLabel,selectedChannel:channelLabel,transition:false,toDev:false,publicVersion:null,devVersion:null,available:false,indicator:'none',version:null,notes:'',notesCount:0,notesCatalog:'[]',progress:0,message:'Recherche des mises à jour…'};
 const watchers=new Map();
 function send(target,data){try{Promise.resolve(target.webview.postMessage(data)).catch(()=>{});}catch(_){}}
 function badgeMessage(kind){return {[kind==='dm'?'type':'command']:'vwb-update-status',available:state.available,stage:state.indicator};}
 function notify(){for(const [target,kind] of watchers)send(target,badgeMessage(kind));}
 function sendPopup(target,open=true){if(!target||!watchers.has(target))return;const key=watchers.get(target)==='dm'?'type':'command';send(target,{[key]:'vwb-update-popup',open,instance:popupInstance,anchor:popupAnchor,...(open?{state}:{})});}
 function set(patch){if(disposed)return;const was=state.indicator;state={...state,...patch};state.indicator=pendingVersion?'reload':staged?'install':state.available?'download':'none';if(panel)sendPopup(panel);if(was!==state.indicator)notify();}
 function watch(target,kind){
  if(!target?.webview||typeof target.onDidDispose!=='function'||!['classic','dm'].includes(kind))return;
  if(!watchers.has(target)){watchers.set(target,kind);target.onDidDispose(()=>{if(panel===target)closePopup(false);watchers.delete(target);});}
  send(target,badgeMessage(kind));
 }
 function selectionPatch(releases){
  releaseRows=releases;sameChannel=selectRelease(releases,current);
  publicTransition=channel==='dev'?selectPublicTransition(releases,current):sameChannel;
  devTransition=channel==='stable'?selectDevTransition(releases,current):sameChannel;
  selected=choice==='public'?publicTransition:choice==='dev'?devTransition:(sameChannel||(channel==='dev'?publicTransition:null));
  const selectedChannel=choice==='auto'?(selected&&channelFor(selected.version)==='stable'?'Public':channelLabel):choice==='dev'?'DEV':'Public';
  const cross=!!selected&&channelFor(selected.version)!==channel;
  const transition=cross&&channelFor(selected.version)==='stable',toDev=cross&&channelFor(selected.version)==='dev';
  const otherSelected=selectedChannel!==channelLabel;
  const summary=selected?(cross?installedReleaseNotes(releases,selected.version):releaseNotesBetween(releases,current,selected.version)):otherSelected?{notes:'',notesCount:0}:installedReleaseNotes(releases,current);
  const notesCatalog=selected&&cross?releaseCatalog(releases,selected.version):otherSelected&&!selected?'[]':releaseCatalog(releases,current,selected?.version);
  return {phase:selected?'available':'current',available:!!selected,version:selected?.version||null,selectedChannel,transition,toDev,publicVersion:publicTransition?.version||null,devVersion:devTransition?.version||null,...summary,notesCatalog,progress:0,message:transition?'Version publique disponible':toDev?'Version DEV disponible':selected?'Nouvelle version disponible':otherSelected?'Aucune version '+selectedChannel+' plus récente disponible.':'VWB est à jour !'};
 }
 function safeError(e){return String(e?.message||e||'Erreur inconnue').replace(/github_pat_[A-Za-z0-9_]+/g,'[masqué]').slice(0,350);}
 async function check(interactive=false){
  if(disposed||installing||staged||pendingVersion||authBusy||resetPrevious||devConfirmation||!channel||vscode.env.remoteName)return;
  if(checkTask)return checkTask;
  if(Date.now()<retryAt){if(interactive)set({phase:'error',message:'Limite GitHub atteinte. Réessayez après le délai imposé.'});return;}
  if(!interactive&&(Date.now()<nextSlowCheck||(panel&&state.phase==='error')))return;
  if(interactive)set({phase:'checking',message:'Recherche des mises à jour…',progress:0});
  checkTask=(async()=>{
   try{
    let releases,token=channel==='dev'?await context.secrets.get(SECRET):null;
    // Use the stored private token directly, rather than spending anonymous quota on a guaranteed 404.
    if(!token)nextSlowCheck=Date.now()+ANONYMOUS_INTERVAL;
    try{releases=await list(token);}
    catch(e){
     if(e.rateLimited||e.status===429)throw e;
     if(channel!=='dev'||![401,403,404].includes(e.status))throw e;
     nextSlowCheck=Date.now()+ANONYMOUS_INTERVAL;
     if(token){try{releases=await list(null);token=null;}catch(fallback){if(fallback.rateLimited||fallback.status===429)throw fallback;if(![401,403,404].includes(fallback.status))throw fallback;}}
     if(!releases){set({phase:'auth',message:token?'Le jeton GitHub est expiré ou non autorisé. Reconnectez le dépôt privé.':'Connectez le dépôt DEV privé pour recevoir ses mises à jour.'});return;}
    }
    if(token)nextSlowCheck=0;
    if(disposed||installing||pendingVersion)return;
    authToken=token;lastSuccess=Date.now();
    const patch=selectionPatch(releases);
    const before=state.indicator;
    if(interactive||Object.keys(patch).some(k=>state[k]!==patch[k]))set(patch);
    // Refresh the badge even if the state did not change: a newly loaded iframe may have missed it.
    if(before===state.indicator)notify();
   }catch(e){if(e.rateLimited||e.status===429)retryAt=e.retryAt||Date.now()+60000;else if(!interactive)nextSlowCheck=Date.now()+60000;if(interactive||!lastSuccess)set({phase:'error',message:safeError(e)});}
  })();
  try{return await checkTask;}finally{checkTask=null;}
 }
 async function authenticate(){
  if(channel!=='dev'||authBusy||installing||!panel?.active)return;
  if(checkTask)await checkTask;
  if(disposed||authBusy||installing||!panel?.active||state.phase!=='auth')return;
  authBusy=true;let token;
  try{
   token=await vscode.window.showInputBox({title:'VWB · Connexion GitHub privée',prompt:'Jeton fine-grained limité à Visual-Web-Builder, Contents: Read-only. Stockage sécurisé VS Code.',password:true,ignoreFocusOut:true,validateInput:v=>v.trim().startsWith('github_pat_')?undefined:'Utilisez un jeton fine-grained GitHub (github_pat_…).'});
   if(!token){set({phase:'auth',message:'Connexion annulée. Tu peux réessayer.'});return;}
   token=token.trim();set({phase:'checking',message:'Vérification de la connexion…'});
   const releases=await list(token);await context.secrets.store(SECRET,token);
   authToken=token;lastSuccess=Date.now();nextSlowCheck=0;retryAt=0;
   set(selectionPatch(releases));
  }catch(e){set({phase:'auth',message:'Connexion impossible : '+safeError(e)});}
  finally{authBusy=false;}
 }
 function verifyBytes(data,asset){
  if(!Buffer.isBuffer(data)||data.length!==asset.size||data[0]!==80||data[1]!==75)throw Error('Archive VSIX invalide');
  if('sha256:'+crypto.createHash('sha256').update(data).digest('hex')!==asset.digest.toLowerCase())throw Error('Intégrité SHA-256 du VSIX incorrecte');
 }
 async function prepare(){
  if(disposed||installing||checkTask||pendingVersion||staged||!selected||state.phase!=='available'||!panel?.active||!panel.visible)return;
  const update=selected,token=authToken;if(!eligibleUpdate(current,update.version))return;installing=true;
  try{
   set({phase:'download',progress:0,message:'Téléchargement du VSIX…'});let last=-1;
   const data=await fetchAsset(update.asset,token,loaded=>{const percent=Math.min(95,Math.floor(loaded/update.asset.size*95));if(percent>last){last=percent;set({phase:'download',progress:percent,message:'Téléchargement '+Math.floor(loaded/update.asset.size*100)+' %'});}},AbortSignal.timeout(120000));
   if(disposed)return;
   set({phase:'verify',progress:98,message:'Vérification SHA-256 du VSIX…'});
   verifyBytes(data,update.asset);
   staged={update,data:Buffer.from(data)};
   set({phase:'ready',progress:100,message:'Téléchargement terminé. Le VSIX a été vérifié et est prêt à être installé.'});
  }catch(e){set({phase:'error',message:safeError(e),progress:0});}
  finally{installing=false;}
 }
 async function install(){
  if(disposed||installing||checkTask||pendingVersion||!staged||state.phase!=='ready'||!panel?.active||!panel.visible)return;
  const {update,data}=staged;if(!eligibleUpdate(current,update.version))return;installing=true;let dir;
  try{
   verifyBytes(data,update.asset);
   set({phase:'install',progress:90,message:'Installation dans VS Code…'});
   dir=await fs.mkdtemp(path.join(os.tmpdir(),'vwb-update-'));
   const file=path.join(dir,update.asset.name);
   await fs.writeFile(file,data,{mode:0o600,flag:'wx'});
   await vscode.commands.executeCommand('workbench.extensions.installExtension',vscode.Uri.file(file));
   pendingVersion=update.version;staged=null;
   set({phase:'done',progress:100,message:'Installation réussie ! Rechargez VS Code pour utiliser la nouvelle version.'});
  }catch(e){set({phase:'ready',message:'Installation impossible : '+safeError(e)+' · Tu peux réessayer.',progress:100});}
  finally{if(dir)await fs.rm(dir,{recursive:true,force:true}).catch(()=>{});installing=false;}
 }
 function closePopup(notifyHost=true){
  if(panel&&notifyHost)sendPopup(panel,false);
  panel=null;popupInstance=null;popupAnchor=null;
  if(resetPrevious){const before=resetPrevious;resetPrevious=null;set(before);}
  if(devConfirmation){const before=devConfirmation;devConfirmation=null;set(before);}
 }
 function safeAnchor(anchor){
  if(!anchor||typeof anchor!=='object')return null;
  const keys=['left','top','right','bottom','panelTop','panelBottom'];
  if(!keys.every(k=>Number.isFinite(anchor[k])&&Math.abs(anchor[k])<=100000))return null;
  return Object.fromEntries(keys.map(k=>[k,anchor[k]]));
 }
 function open(target,anchor,toggle=true){
  if(disposed)return;
  if(rawBuild){vscode.window.setStatusBarMessage?.('VWB · Update Center désactivé sur les versions PRE-DEV et PRE-PUBLIC.',4000);return;}
  const explicit=!!target;
  if(!target)target=[...watchers.keys()].find(p=>p.active&&p.visible);
  if(!target||!watchers.has(target)||!target.visible){if(!explicit)vscode.window.setStatusBarMessage?.('VWB · Ouvrez un aperçu pour afficher Update Center.',3500);return;}
  if(panel===target){if(explicit&&toggle)closePopup();else sendPopup(panel);return;}
  if(panel)closePopup();
  panel=target;popupInstance=crypto.randomBytes(24).toString('hex');popupAnchor=safeAnchor(anchor);
  sendPopup(panel);
  if(vscode.env.remoteName)set({phase:'error',message:'Les mises à jour sont disponibles uniquement dans VS Code local.'});
  else if(!channel)set({phase:'error',message:'Canal de version non reconnu.'});
  else if(!pendingVersion&&!installing&&!checkTask&&(!lastSuccess||Date.now()-lastSuccess>CHECK_INTERVAL))void check(true);
 }
 async function action(target,instance,actionName){
  if(rawBuild||disposed||target!==panel||!popupInstance||instance!==popupInstance)return;
  if(actionName==='close'){closePopup();return;}
  if(!target.active||!target.visible){if(target.visible)sendPopup(target);return;}
  if(actionName==='cancel-reset'&&resetPrevious){const before=resetPrevious;resetPrevious=null;set(before);return;}
  if(actionName==='reset-token'&&resetPrevious&&state.phase==='reset'){resetPrevious=null;await context.secrets.delete(SECRET);selected=null;staged=null;authToken=null;releaseRows=[];sameChannel=null;publicTransition=null;devTransition=null;choice='auto';lastSuccess=0;nextSlowCheck=Date.now()+ANONYMOUS_INTERVAL;set({phase:'auth',available:false,version:null,transition:false,publicVersion:null,devVersion:null,notes:'',notesCount:0,notesCatalog:'[]',message:'Jeton supprimé. Connectez le dépôt privé si nécessaire.'});return;}
  if(actionName==='check'&&!installing&&!pendingVersion&&!authBusy){await check(true);return;}
  if(actionName==='connect'){await authenticate();return;}
  if(actionName==='cancel-dev'&&devConfirmation&&state.phase==='confirm-dev'){const before=devConfirmation;devConfirmation=null;set(before);return;}
  if(actionName==='confirm-dev'&&devConfirmation&&state.phase==='confirm-dev'){
   devConfirmation=null;choice='dev';set(selectionPatch(releaseRows));return;
  }
  if(actionName==='select-public'||actionName==='select-dev'){
   if(!channel||installing||checkTask||pendingVersion||staged||authBusy||resetPrevious||devConfirmation||!['available','current'].includes(state.phase))return;
   const next=actionName==='select-public'?'public':'dev';
   if(next==='dev'&&channel==='stable'&&state.selectedChannel!=='DEV'){
    devConfirmation={...state};set({phase:'confirm-dev',message:'Les versions DEV sont expérimentales. Elles peuvent contenir des bugs ou des instabilités. Le retour au canal Public ne sera possible que lorsqu’une version stable au moins aussi récente sera disponible.'});return;
   }
   choice=next;set(selectionPatch(releaseRows));return;
  }
  if(actionName==='download'){
   const requested=selected;if(checkTask)await checkTask;
   if(disposed||target!==panel||instance!==popupInstance)return;
   if(!target.active||!target.visible||!selected||!requested||selected.version!==requested.version||selected.asset.id!==requested.asset.id||selected.asset.digest!==requested.asset.digest){sendPopup(target);return;}
   await prepare();if(!disposed&&target===panel&&instance===popupInstance)sendPopup(target);return;
  }
  if(actionName==='install'){await install();if(!disposed&&target===panel&&instance===popupInstance)sendPopup(target);return;}
  if(actionName==='reload'&&pendingVersion&&!installing)await vscode.commands.executeCommand('workbench.action.reloadWindow');
 }
 const reset=async()=>{if(channel!=='dev'||installing||authBusy||pendingVersion||resetPrevious||devConfirmation)return;open(undefined,undefined,false);if(checkTask)await checkTask;if(!panel||disposed||installing||authBusy||pendingVersion)return;resetPrevious={...state};set({phase:'reset',message:'Supprimer le jeton GitHub de VWB ? Tu pourras reconnecter le dépôt privé à tout moment.'});};
 const subscriptions=[vscode.commands.registerCommand('visualWebBuilderDev.checkUpdates',open),vscode.commands.registerCommand('visualWebBuilderDev.watchUpdateStatus',watch),vscode.commands.registerCommand('visualWebBuilderDev.updatePopupAction',action),vscode.commands.registerCommand('visualWebBuilderDev.resetUpdateToken',reset)];
 const timer=options.disableTimer||rawBuild?null:setInterval(()=>void check(false),CHECK_INTERVAL);timer?.unref?.();
 const service={check,watch,open,action,getState:()=>({...state}),dispose(){if(panel)closePopup();disposed=true;staged=null;if(timer)clearInterval(timer);watchers.clear();}};
 context.subscriptions.push(...subscriptions,service);
 if(!options.disableTimer&&!vscode.env.remoteName&&channel)void check(false);
 return service;
}
module.exports={register,devVersion,stableVersion,channelFor,compare,selectRelease,selectPublicTransition,selectDevTransition,eligibleUpdate,releaseNotesBetween,installedReleaseNotes,releaseCatalog,redirectAllowed,download,request,publicAssetUrl,CHECK_INTERVAL};
