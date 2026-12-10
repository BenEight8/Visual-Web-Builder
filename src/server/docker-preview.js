'use strict';
// GUI extension hosts can have a much smaller PATH than the integrated terminal.
// Never run a shell, start containers, change Docker contexts or fall back to a
// different server on a Compose error.
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {execFile}=require('node:child_process');
function dockerPaths(platform=process.platform,home=os.homedir(),env=process.env){
  const dirs=platform==='darwin'?[path.join(home,'.docker','bin'),'/usr/local/bin','/opt/homebrew/bin','/Applications/Docker.app/Contents/Resources/bin']:platform==='win32'?[path.join(env.ProgramFiles||'C:\\Program Files','Docker','Docker','resources','bin')]:['/usr/local/bin','/usr/bin'];
  const plugins=platform==='darwin'?[path.join(home,'.docker','cli-plugins'),'/usr/local/lib/docker/cli-plugins','/opt/homebrew/lib/docker/cli-plugins','/Applications/Docker.app/Contents/Resources/cli-plugins']:platform==='win32'?[path.join(env.ProgramFiles||'C:\\Program Files','Docker','Docker','resources','cli-plugins')]:[path.join(home,'.docker','cli-plugins'),'/usr/local/lib/docker/cli-plugins','/usr/lib/docker/cli-plugins','/usr/libexec/docker/cli-plugins'];
  const executable=platform==='win32'?'docker.exe':'docker';
  const compose=platform==='win32'?'docker-compose.exe':'docker-compose';
  return {docker:[executable,...dirs.map(d=>path.join(d,executable)).filter(p=>fs.existsSync(p))],compose:[compose,...[...dirs,...plugins].map(d=>path.join(d,compose)).filter(p=>fs.existsSync(p))],env:{...env,PATH:[env.PATH||env.Path||'',...dirs,...plugins].filter(Boolean).join(path.delimiter)}};
}
function classify(error,stderr){
  const value=String(stderr||error?.message||'');
  if(error?.code==='ENOENT')return 'missing';
  if(error?.code==='EACCES')return 'permission';
  if(error?.killed||error?.signal==='SIGTERM'||error?.code==='ETIMEDOUT')return 'timeout';
  if(/unknown command.*compose|compose.*is not a docker command|docker: 'compose' is not|unknown shorthand flag: 'f'|unknown flag: --format|no such option: --format|unrecognized arguments: --format/i.test(value))return /--format/.test(value)?'format':'plugin';
  if(/cannot connect to the docker daemon|is the docker daemon running|error during connect|connection refused|open .*docker_engine|failed to connect to the docker api/i.test(value))return 'daemon';
  if(/permission denied|access is denied/i.test(value))return 'permission';
  if(/no configuration file provided|no such file or directory|invalid compose project|validating |yaml:|interpolation|variable .* is not set|env file|services\..* must/i.test(value))return 'config';
  return 'failure';
}
function diagnostic(kind,args){
  const action=args[0]==='compose'?'Compose (liste des services)':args[0]==='inspect'?'inspect (conteneur)':args[0]==='exec'?'exec (racine web)':'Docker';
  const messages={missing:'CLI introuvable. Vérifie que Docker est installé et accessible à VS Code.',plugin:'plugin Compose introuvable. Vérifie docker compose version.',format:'format JSON non pris en charge par cette version de Compose.',daemon:'moteur Docker inaccessible. Démarre Docker Desktop et vérifie le contexte Docker.',permission:'accès refusé. Vérifie les droits de VS Code sur Docker.',timeout:'délai de réponse dépassé. Attends que Docker soit prêt, puis réouvre l’aperçu.',config:'configuration du projet ou fichier .env invalide/inaccessible. Vérifie docker compose config dans le terminal.',failure:'commande en échec. Vérifie docker compose ps dans le terminal du projet.'};
  return Object.assign(new Error('Docker '+action+' : '+(messages[kind]||messages.failure)),{dockerKind:kind});
}
function execute(file,args,cwd,env,exec=execFile){return new Promise((resolve,reject)=>exec(file,args,{cwd,env,timeout:18000,maxBuffer:4*1024*1024,windowsHide:true},(error,stdout,stderr)=>error?reject(Object.assign(new Error('Docker command failed'),{dockerKind:classify(error,stderr)})):resolve(stdout)));}
async function dockerCommand(args,cwd,options={}){
  const paths=options.paths||dockerPaths(),exec=options.exec||execFile;
  let last='missing';
  for(const executable of [...new Set(paths.docker)]){
    try{return await execute(executable,args,cwd,paths.env,exec);}
    catch(e){last=e.dockerKind;if(last==='timeout'&&args[0]==='compose'&&args.includes('ps')){try{return await execute(executable,args,cwd,paths.env,exec);}catch(retry){last=retry.dockerKind;}}
      if(!['missing','plugin'].includes(last))throw diagnostic(last,args);}
  }
  if(args[0]==='compose'&&['missing','plugin'].includes(last)){
    for(const executable of [...new Set(paths.compose)]){
      try{return await execute(executable,args.slice(1),cwd,paths.env,exec);}
      catch(e){if(e.dockerKind==='missing')continue;throw diagnostic(e.dockerKind,args);}
    }
    if(last==='missing')last='plugin';
  }
  throw diagnostic(last,args);
}
function composeRows(output){const value=String(output).trim();if(!value)return [];try{const parsed=JSON.parse(value);return Array.isArray(parsed)?parsed:[parsed];}catch(_){return value.split(/\r?\n/).filter(Boolean).map(line=>JSON.parse(line));}}
async function dockerComposeRows(run,compose,dir){
  let raw;
  try{raw=await run(['compose','-f',compose,'ps','--format','json'],dir);}
  catch(e){if(e.dockerKind!=='format')throw e;}
  if(raw!==undefined){try{const rows=composeRows(raw);if(rows.every(row=>row&&typeof row==='object'&&('ID' in row||'Name' in row)))return rows;}catch(_){} }
  // Older Compose versions expose container IDs even when JSON is unavailable.
  const ids=String(await run(['compose','-f',compose,'ps','-q'],dir)).trim().split(/\s+/).filter(Boolean);
  if(ids.some(id=>!(/^[a-f0-9]{12,64}$/i.test(id))))throw diagnostic('failure',['compose']);
  const rows=[];
  for(const id of ids.slice(0,100)){
    const info=JSON.parse(await run(['inspect','--format','{{json .}}',id],dir));
    const Publishers=[];
    for(const [key,bindings] of Object.entries(info.NetworkSettings?.Ports||{})){
      const [target,protocol]=key.split('/');for(const b of bindings||[])Publishers.push({URL:b.HostIp,TargetPort:Number(target),PublishedPort:Number(b.HostPort),Protocol:protocol});
    }
    rows.push({ID:info.Id||id,State:info.State?.Status,Service:info.Config?.Labels?.['com.docker.compose.service']||'',Publishers});
  }
  return rows;
}
module.exports={dockerCommand,dockerPaths,dockerComposeRows,classify};
