'use strict';
// Logs stay in the extension host and trusted outer Webview, never in the inspected iframe.
function boundedPhpLog(value){
  return String(value||'').replace(/\x1b\[[0-?]*[ -/]*[@-~]/g,'').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g,'').slice(-65536).split(/\r?\n/).slice(-200).join('\n');
}
async function readPhpLogSnapshot(session,execFile,platform,exists){
  const backend=session.phpBackend,d=session.phpLastDiagnostic;
  const diagnostic=d?String(d.at)+' · '+String(d.reason):'';
  if(!backend)return {source:'PHP',text:'Serveur PHP indisponible.',diagnostic};
  if(backend.docker){
    const id=String(backend.dockerContainerId||'');
    if(!/^[a-f0-9]{12,64}$/i.test(id))return {source:'Docker',text:'Identifiant du conteneur indisponible. Consulte Docker Desktop.',diagnostic};
    const executable=platform==='darwin'?(['/usr/local/bin/docker','/opt/homebrew/bin/docker','/Applications/Docker.app/Contents/Resources/bin/docker'].find(p=>exists(p))||'docker'):'docker';
    const result=await new Promise(resolve=>execFile(executable,['logs','--tail','200','--timestamps',id],{timeout:6000,maxBuffer:512*1024,windowsHide:true},(error,stdout,stderr)=>{
      if(error)return resolve('Logs Docker indisponibles (conteneur arrêté/supprimé, accès refusé ou limite dépassée).');
      resolve(boundedPhpLog([stdout,stderr].filter(Boolean).join('\n'))||'Aucun log pour le moment.');
    }));
    return {source:'Docker · '+String(backend.service||'PHP').slice(0,80),text:result,diagnostic};
  }
  if(backend.existing)return {source:'Serveur PHP externe',text:'VWB ne contrôle pas ce serveur local configuré manuellement. Consulte son terminal ou les logs de son service.',diagnostic};
  return {source:'Serveur PHP intégré',text:boundedPhpLog(backend.logText)||'Aucun log pour le moment.',diagnostic};
}
function mountPhpLogs(api,isTrustedHostMessage){
  // Some non-browser test harnesses do not supply a DOM. The real Webview does.
  if(typeof document.createElement!=='function'||!document.head)return;
  const launcher=document.createElement('button');launcher.type='button';launcher.id='vwb-php-logs-launcher';launcher.textContent='PHP · Consulter les logs';launcher.title='Consulter les logs PHP de cet aperçu';
  const popup=document.createElement('section');popup.id='vwb-php-logs-popup';popup.hidden=true;popup.setAttribute('role','dialog');popup.setAttribute('aria-label','Logs PHP');
  const css=document.createElement('style');css.textContent='#vwb-php-logs-launcher{position:fixed;top:12px;right:12px;z-index:2147483644;border:1px solid #536478;border-radius:8px;background:#202733;color:#e8effa;font:600 12px system-ui;padding:7px 10px;cursor:pointer;box-shadow:0 3px 14px #0005}#vwb-php-logs-popup{position:fixed;top:48px;right:12px;z-index:2147483646;width:min(760px,calc(100vw - 24px));max-height:calc(100vh - 60px);box-sizing:border-box;overflow:hidden;background:#171c24;color:#e8effa;border:1px solid #536478;border-radius:12px;padding:14px;box-shadow:0 14px 48px #0009;font:13px system-ui;display:flex;flex-direction:column;gap:8px}#vwb-php-logs-popup[hidden]{display:none!important}#vwb-php-logs-popup .vwb-log-header{display:flex;align-items:center;gap:8px;flex-wrap:wrap}#vwb-php-logs-popup strong{flex:1;font-size:15px}#vwb-php-logs-popup button{border:1px solid #526276;border-radius:6px;padding:5px 9px;background:#263344;color:#e8effa;cursor:pointer}#vwb-php-logs-popup pre{min-height:80px;max-height:min(52vh,480px);overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;background:#0d1117;border-radius:7px;padding:10px;margin:0;font:12px/1.5 monospace}#vwb-php-logs-popup small{color:#b4c1d1}#vwb-php-logs-popup .vwb-log-diagnostic{color:#ffd39c;white-space:pre-wrap;overflow-wrap:anywhere}';
  document.head.appendChild(css);
  const header=document.createElement('div');header.className='vwb-log-header';
  const title=document.createElement('strong');title.textContent='Logs PHP';
  const refresh=document.createElement('button');refresh.type='button';refresh.textContent='Actualiser';
  const close=document.createElement('button');close.type='button';close.textContent='Fermer';header.append(title,refresh,close);
  const source=document.createElement('small');source.textContent='Chargement…';
  const diagnostic=document.createElement('div');diagnostic.className='vwb-log-diagnostic';diagnostic.hidden=true;
  const log=document.createElement('pre');log.textContent='Chargement des logs…';log.tabIndex=0;
  const note=document.createElement('small');note.textContent='Actualisation toutes les 2,5 s · 200 dernières lignes maximum. Les logs peuvent contenir des données sensibles. Aucun envoi vers la page PHP.';
  popup.append(header,source,diagnostic,log,note);document.body.append(launcher,popup);
  let serial=0,pending=0,requestedAt=0,timer=0,lastText='';
  function request(){
    if(popup.hidden||document.visibilityState==='hidden')return;
    if(pending&&Date.now()-requestedAt<9000)return;
    if(Date.now()-requestedAt<1100)return;
    pending=++serial;requestedAt=Date.now();api.postMessage({command:'vwb-php-logs-read',id:pending});
  }
  function hide(){popup.hidden=true;pending=0;clearInterval(timer);timer=0;}
  launcher.onclick=e=>{if(!e.isTrusted)return;if(!popup.hidden){hide();return;}popup.hidden=false;requestedAt=0;request();timer=setInterval(request,2500);};
  close.onclick=e=>{if(e.isTrusted)hide();};
  refresh.onclick=e=>{if(e.isTrusted)request();};
  document.addEventListener('keydown',e=>{if(e.isTrusted&&e.key==='Escape'&&!popup.hidden){hide();launcher.focus();}});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='hidden')request();});
  window.addEventListener('pagehide',hide);
  window.addEventListener('message',e=>{
    if(!isTrustedHostMessage(e)||popup.hidden||e.data?.command!=='vwb-php-logs-result'||e.data.id!==pending)return;
    pending=0;const d=e.data;
    source.textContent=String(d.source||'PHP')+' · '+new Date().toLocaleTimeString();
    diagnostic.textContent=String(d.diagnostic||'');diagnostic.hidden=!d.diagnostic;
    const text=String(d.text||'Aucun log.').slice(-65536);
    if(text!==lastText){const follow=log.scrollHeight-log.scrollTop-log.clientHeight<30;log.textContent=text;lastText=text;if(follow)log.scrollTop=log.scrollHeight;}
  });
}
module.exports={boundedPhpLog,readPhpLogSnapshot,mountPhpLogs};
