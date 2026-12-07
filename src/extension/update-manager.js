'use strict';
// DEV and stable channels are isolated. No GitHub secret enters a webview, workspace or source file.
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
function selectRelease(releases,current){
 const channel=channelFor(current);if(!channel||!Array.isArray(releases))return null;
 const matches=[];
 for(const r of releases){
  if(!r||r.draft!==false||r.prerelease!==(channel==='dev')||typeof r.tag_name!=='string'||!r.tag_name.startsWith('v'))continue;
  const version=r.tag_name.slice(1);
  if(channelFor(version)!==channel||compare(version,current)<=0)continue;
  const assets=Array.isArray(r.assets)?r.assets.filter(a=>a&&a.name===(channel==='dev'?'visual-web-builder-dev-':'visual-web-builder-')+version+'.vsix'&&a.state==='uploaded'&&Number.isSafeInteger(a.id)&&a.id>0&&Number.isSafeInteger(a.size)&&a.size>0&&a.size<=LIMIT&&/^sha256:[a-f0-9]{64}$/i.test(a.digest||'')):[];
  if(assets.length===1)matches.push({version,asset:assets[0],notes:typeof r.body==='string'?r.body:''});
 }
 matches.sort((a,b)=>compare(b.version,a.version));return matches[0]||null;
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
 if(!res.ok){await res.body?.cancel();const error=Error('GitHub HTTP '+res.status);error.status=res.status;throw error;}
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
async function download(asset,token,progress,signal){
 const res=await request(API+'/releases/assets/'+asset.id,token,'application/octet-stream',signal);
 const data=await readBounded(res,asset.size,progress);
 if(data.length!==asset.size)throw Error('Taille du VSIX incorrecte');
 const digest='sha256:'+crypto.createHash('sha256').update(data).digest('hex');
 if(digest.toLowerCase()!==asset.digest.toLowerCase())throw Error('Intégrité SHA-256 du VSIX incorrecte');
 if(data[0]!==80||data[1]!==75)throw Error('Le téléchargement n’est pas une archive VSIX');
 return data;
}
function register(vscode,context){
 let busy=false,lastRequest=0,pendingVersion=null;
 const current=context.extension.packageJSON.version;
 const command='visualWebBuilderDev.checkUpdates';
 const run=async()=>{
  if(busy||Date.now()-lastRequest<1500)return;busy=true;lastRequest=Date.now();
  let dir;
  try{
   if(vscode.env.remoteName){await vscode.window.showWarningMessage('VWB Update : disponible uniquement dans VS Code local.');return;}
   if(pendingVersion){const reload=await vscode.window.showInformationMessage('VWB '+pendingVersion+' est installé. Recharger VS Code ?', {modal:true},'Reload VSC');if(reload==='Reload VSC')await vscode.commands.executeCommand('workbench.action.reloadWindow');return;}
   const channel=channelFor(current);if(!channel)return;const channelLabel=channel==='dev'?'DEV':'Public';
   const check=await vscode.window.showInformationMessage('VWB '+current+' · Vérifier les mises à jour '+channelLabel+' ?', {modal:true,detail:'VWB recherche uniquement les versions '+channelLabel+' validées dans le dépôt GitHub officiel. Aucune installation automatique.'},'Vérifier');
   if(check!=='Vérifier')return;
   let token=null,releases;
   const lookup=t=>vscode.window.withProgress({location:vscode.ProgressLocation.Notification,title:'VWB · Recherche des mises à jour'},()=>listReleases(t));
   // Anonymous first. Stable never requests, reads or transmits a token.
   try{releases=await lookup(null);}
   catch(publicError){
    if(channel!=='dev'||publicError.status!==404)throw publicError;
    token=await context.secrets.get(SECRET);let fresh=false;
    if(!token){
     const value=await vscode.window.showInputBox({title:'VWB · Connexion GitHub privée',prompt:'Jeton fine-grained limité à Visual-Web-Builder, Contents: Read-only. Il sera enregistré dans le stockage sécurisé de VS Code.',password:true,ignoreFocusOut:true,validateInput:v=>v.trim().startsWith('github_pat_')?undefined:'Utilise un jeton fine-grained GitHub (github_pat_…).'});
     if(!value)return;token=value.trim();fresh=true;
    }
    try{releases=await lookup(token);}
    catch(e){if([401,403,404].includes(e.status)){await context.secrets.delete(SECRET);throw Error('Accès GitHub refusé. Vérifie le jeton, son expiration et Contents: Read-only sur le dépôt VWB.');}throw e;}
    if(fresh)await context.secrets.store(SECRET,token);
   }
   const update=selectRelease(releases,current);
   if(!update){await vscode.window.showInformationMessage('VWB '+current+' : aucune version '+channelLabel+' plus récente avec VSIX vérifiable.',{modal:true});return;}
   const answer=await vscode.window.showInformationMessage('VWB · Nouvelle version '+update.version,{modal:true,detail:'Version actuelle : '+current+'\nNouvelle version : '+update.version+'\n\n'+(update.notes.slice(0,6000)||'Aucune note de version.')},'Mettre à jour');
   if(answer!=='Mettre à jour')return;
   dir=await fs.mkdtemp(path.join(os.tmpdir(),'vwb-update-'));
   const file=path.join(dir,update.asset.name);
   await vscode.window.withProgress({location:vscode.ProgressLocation.Notification,title:'VWB · Mise à jour '+update.version,cancellable:false},async progress=>{
    let last=0;
    const data=await download(update.asset,token,loaded=>{const percent=Math.floor(loaded/update.asset.size*75);if(percent>last){progress.report({increment:percent-last,message:'Téléchargement '+Math.floor(loaded/update.asset.size*100)+' %'});last=percent;}},AbortSignal.timeout(120000));
    await fs.writeFile(file,data,{mode:0o600,flag:'wx'});
    progress.report({increment:15,message:'VSIX vérifié · Installation'});
    await vscode.commands.executeCommand('workbench.extensions.installExtension',vscode.Uri.file(file));
    progress.report({increment:10,message:'Installation terminée'});
   });
   pendingVersion=update.version;
   const reload=await vscode.window.showInformationMessage('VWB '+update.version+' installé !',{modal:true,detail:'Recharge la fenêtre VS Code pour utiliser la nouvelle version. Tes réglages VWB restent conservés.'},'Reload VSC');
   if(reload==='Reload VSC')await vscode.commands.executeCommand('workbench.action.reloadWindow');
  }catch(error){await vscode.window.showErrorMessage('VWB Update : '+String(error?.message||error).slice(0,350));}
  finally{if(dir)await fs.rm(dir,{recursive:true,force:true}).catch(()=>{});busy=false;}
 };
 context.subscriptions.push(vscode.commands.registerCommand(command,run),vscode.commands.registerCommand('visualWebBuilderDev.resetUpdateToken',async()=>{
  if(busy)return;const answer=await vscode.window.showWarningMessage('Supprimer le jeton GitHub de VWB ?',{modal:true},'Supprimer');if(answer==='Supprimer'){await context.secrets.delete(SECRET);await vscode.window.showInformationMessage('VWB : jeton supprimé.');}
 }));
}
module.exports={register,devVersion,stableVersion,channelFor,compare,selectRelease,redirectAllowed,download,request};
