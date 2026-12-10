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
  if(typeof document.createElement!=='function'||!document.head)return;
  const launcher=document.createElement('button');launcher.type='button';launcher.id='vwb-php-logs-launcher';launcher.textContent='PHP · Consulter les logs';launcher.title='Consulter les logs PHP de cet aperçu';launcher.setAttribute('aria-expanded','false');
  const popup=document.createElement('section');popup.id='vwb-php-logs-popup';popup.hidden=true;popup.setAttribute('role','dialog');popup.setAttribute('aria-label','Logs PHP');
  const css=document.createElement('style');css.textContent="\n#vwb-php-logs-launcher,#vwb-php-logs-popup{box-sizing:border-box;font:13px/1.45 -apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif;color:#e9edf4;-webkit-user-select:none;user-select:none}\n#vwb-php-logs-launcher{position:fixed;top:12px;right:12px;z-index:2147483644;box-shadow:0 3px 14px #0005;font-size:12px!important;padding:7px 10px!important}\n#vwb-php-logs-popup{position:fixed;top:48px;right:12px;z-index:2147483646;width:min(760px,calc(100vw - 24px));height:min(440px,calc(100vh - 60px));max-width:calc(100vw - 24px);max-height:calc(100vh - 60px);min-width:0;min-height:0;overflow:hidden;background:linear-gradient(145deg,#1b2432,#181f2a);border:1px solid #46566b;border-radius:13px;padding:14px 14px 18px;box-shadow:0 20px 70px #0008;display:flex;flex-direction:column;gap:8px;transform-origin:top right;animation:vwbPhpLogsEnter .18s cubic-bezier(.16,1,.3,1) both}\n#vwb-php-logs-popup[hidden]{display:none!important}\n#vwb-php-logs-popup.vwb-log-leaving{animation:vwbPhpLogsLeave .16s ease both;pointer-events:none}\n#vwb-php-logs-popup *{box-sizing:border-box;-webkit-user-select:none;user-select:none}\n#vwb-php-logs-popup .vwb-log-header{display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex-shrink:0}\n#vwb-php-logs-popup strong{flex:1;font-size:16px;min-width:70px}\n#vwb-php-logs-launcher,#vwb-php-logs-popup button:not(.vwb-log-resize){font:inherit;border:1px solid #46566b;background:#222d3c;color:#e9edf4;padding:9px 11px;border-radius:8px;cursor:pointer;font-weight:600;transition:background .16s,border-color .16s,transform .12s}\n#vwb-php-logs-launcher:hover,#vwb-php-logs-popup button:not(.vwb-log-resize):hover{background:#30445c;border-color:#7199c9}\n#vwb-php-logs-launcher:active,#vwb-php-logs-popup button:not(.vwb-log-resize):active{transform:scale(.985)}\n#vwb-php-logs-launcher:focus-visible,#vwb-php-logs-popup button:focus-visible{outline:2px solid #83b9ff;outline-offset:2px}\n#vwb-php-logs-popup pre{flex:1 1 0;min-height:0;min-width:0;overflow:auto;overscroll-behavior:contain;white-space:pre-wrap;overflow-wrap:anywhere;-webkit-user-select:text!important;user-select:text!important;background:#0d1117;border-radius:7px;padding:10px;margin:0;font:12px/1.5 monospace;scrollbar-width:thin;scrollbar-color:#50647d transparent}\n#vwb-php-logs-popup pre::selection{background:#405b83;color:#fff}\n#vwb-php-logs-popup small{color:#aab8ca;font-size:11px;flex-shrink:0;overflow-wrap:anywhere}\n#vwb-php-logs-popup .vwb-log-diagnostic{color:#ffd39c;white-space:pre-wrap;overflow-wrap:anywhere;flex-shrink:0;max-height:25%;overflow:auto}\n#vwb-php-logs-popup .vwb-log-resize{position:absolute;bottom:2px;left:2px;width:24px;height:24px;border:0;background:transparent;padding:0;cursor:nesw-resize;touch-action:none;z-index:2;border-radius:6px;transition:background .16s,color .16s;color:#8094ae}\n#vwb-php-logs-popup .vwb-log-resize::before,#vwb-php-logs-popup .vwb-log-resize::after{content:\"\";position:absolute;left:5px;bottom:5px;border-left:2px solid currentColor;border-bottom:2px solid currentColor;border-bottom-left-radius:2px;width:12px;height:12px;pointer-events:none}\n#vwb-php-logs-popup .vwb-log-resize::after{width:7px;height:7px}\n#vwb-php-logs-popup .vwb-log-resize:hover,#vwb-php-logs-popup.vwb-log-resizing .vwb-log-resize{background:#30445c;color:#b8d7ff}\n#vwb-php-logs-popup.vwb-log-resizing pre{-webkit-user-select:none!important;user-select:none!important}\n@keyframes vwbPhpLogsEnter{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}\n@keyframes vwbPhpLogsLeave{to{opacity:0;transform:translateY(-5px)}}\n@media(max-height:350px){#vwb-php-logs-popup{padding:8px 8px 18px;gap:5px}#vwb-php-logs-popup button:not(.vwb-log-resize){padding:4px 7px}#vwb-php-logs-popup small:last-of-type{display:none}}\n@media(prefers-reduced-motion:reduce){#vwb-php-logs-popup,#vwb-php-logs-popup *,#vwb-php-logs-launcher{animation:none!important;transition:none!important}}\n";
  css.textContent+=' #vwb-php-logs-launcher[hidden]{display:none!important}#vwb-php-logs-popup{background:rgba(18,21,26,.98);border-color:#46505d;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}#vwb-php-logs-popup .vwb-log-header{cursor:grab;touch-action:none;padding-bottom:7px;border-bottom:1px solid #303741}#vwb-php-logs-popup .vwb-log-header:active{cursor:grabbing}#vwb-php-logs-popup button:active{transform:none!important}';
  launcher.hidden=true;document.head.appendChild(css);
  const header=document.createElement('div');header.className='vwb-log-header';
  const title=document.createElement('strong');title.textContent='Logs PHP';
  const refresh=document.createElement('button');refresh.type='button';refresh.textContent='Actualiser';
  const close=document.createElement('button');close.type='button';close.textContent='Fermer';header.append(title,refresh,close);
  const source=document.createElement('small');source.textContent='Chargement…';
  const diagnostic=document.createElement('div');diagnostic.className='vwb-log-diagnostic';diagnostic.hidden=true;
  const log=document.createElement('pre');log.textContent='Chargement des logs…';log.tabIndex=0;
  const note=document.createElement('small');note.textContent='Actualisation toutes les 2,5 s · 200 dernières lignes maximum. Les logs peuvent contenir des données sensibles. Aucun envoi vers la page PHP.';
  const grip=document.createElement('button');grip.type='button';grip.className='vwb-log-resize';grip.title='Redimensionner la fenêtre des logs';grip.setAttribute('aria-label','Redimensionner les logs (flèches du clavier)');
  popup.append(header,source,diagnostic,log,note,grip);document.body.append(launcher,popup);
  let serial=0,pending=0,requestedAt=0,timer=0,lastText='',opened=false,closeTimer=0,drag=null;
  let desiredWidth=760,desiredHeight=440,moved=null,moveDrag=null;
  const reduced=()=>typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function geometry(w,h){
    const maxW=Math.max(1,(window.innerWidth||760)-24),maxH=Math.max(1,(window.innerHeight||500)-60);
    return {width:Math.max(Math.min(360,maxW),Math.min(maxW,w)),height:Math.max(Math.min(220,maxH),Math.min(maxH,h))};
  }
  function fit(){
    const g=geometry(desiredWidth,desiredHeight);popup.style.width=g.width+'px';popup.style.height=g.height+'px';if(moved){moved.x=Math.max(12,Math.min(window.innerWidth-g.width-12,moved.x));moved.y=Math.max(12,Math.min(window.innerHeight-g.height-12,moved.y));popup.style.left=moved.x+'px';popup.style.top=moved.y+'px';popup.style.right='auto';}return g;
  }
  function resize(w,h){const g=geometry(w,h);desiredWidth=g.width;desiredHeight=g.height;fit();}
  function stopDrag(){
    if(!drag)return;
    const id=drag.id;drag=null;popup.classList.remove('vwb-log-resizing');
    try{if(grip.hasPointerCapture(id))grip.releasePointerCapture(id);}catch(_){}
  }
  grip.addEventListener('pointerdown',e=>{
    if(!e.isTrusted||e.button!==0||!opened||drag)return;
    e.preventDefault();const rect=popup.getBoundingClientRect();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,w:rect.width,h:rect.height,right:Number.isFinite(rect.right)?rect.right:(moved?.x||12)+rect.width};
    popup.classList.add('vwb-log-resizing');
    try{grip.setPointerCapture(e.pointerId);}catch(_){stopDrag();}
  });
  grip.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    // Keep the top and right edges fixed; horizontal and vertical axes are independent.
    if(moved){const g=geometry(drag.w+drag.x-e.clientX,drag.h+e.clientY-drag.y);moved.x=drag.right-g.width;}resize(drag.w+drag.x-e.clientX,drag.h+e.clientY-drag.y);
  });
  for(const name of ['pointerup','pointercancel','lostpointercapture'])grip.addEventListener(name,e=>{if(drag&&e.pointerId===drag.id)stopDrag();});
  grip.addEventListener('keydown',e=>{
    if(!e.isTrusted||!opened)return;
    const delta=e.shiftKey?40:10,g=geometry(desiredWidth,desiredHeight);
    const directions={ArrowLeft:[delta,0],ArrowRight:[-delta,0],ArrowDown:[0,delta],ArrowUp:[0,-delta]},d=directions[e.key];
    if(!d)return;e.preventDefault();resize(g.width+d[0],g.height+d[1]);
  });
  window.addEventListener('resize',()=>{stopDrag();fit();},{passive:true});
  // Movement keeps the existing left-bottom resize handle independent.
  function raise(){if(typeof document.getElementById!=='function')return;const other=document.getElementById('vwb-viewport-tools');if(other)other.style.zIndex='2147483645';popup.style.zIndex='2147483646';}
  function stopMove(){if(!moveDrag)return;const id=moveDrag.id;moveDrag=null;try{if(header.hasPointerCapture(id))header.releasePointerCapture(id);}catch(_){}}
  header.addEventListener('pointerdown',e=>{if(!e.isTrusted||e.button!==0||!opened||e.target===refresh||e.target===close||moveDrag)return;e.preventDefault();raise();const r=popup.getBoundingClientRect();moveDrag={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top};try{header.setPointerCapture(e.pointerId);}catch(_){moveDrag=null;}});
  header.addEventListener('pointermove',e=>{if(!moveDrag||moveDrag.id!==e.pointerId)return;moved={x:moveDrag.left+e.clientX-moveDrag.x,y:moveDrag.top+e.clientY-moveDrag.y};fit();});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])header.addEventListener(name,e=>{if(moveDrag?.id===e.pointerId)stopMove();});
  popup.addEventListener('pointerdown',raise);window.addEventListener('blur',stopMove);
  window.addEventListener('blur',stopDrag);
  popup.addEventListener('selectstart',e=>{if(!log.contains(e.target))e.preventDefault();});
  function request(){
    if(!opened||document.visibilityState==='hidden')return;
    if(pending&&Date.now()-requestedAt<9000)return;
    if(Date.now()-requestedAt<1100)return;
    pending=++serial;requestedAt=Date.now();api.postMessage({command:'vwb-php-logs-read',id:pending});
  }
  function hide(immediate=false){
    opened=false;pending=0;clearInterval(timer);timer=0;stopDrag();stopMove();launcher.setAttribute('aria-expanded','false');
    clearTimeout(closeTimer);closeTimer=0;
    if(popup.hidden)return;
    if(immediate||reduced()){popup.hidden=true;popup.classList.remove('vwb-log-leaving');return;}
    popup.classList.add('vwb-log-leaving');
    closeTimer=setTimeout(()=>{if(!opened){popup.hidden=true;popup.classList.remove('vwb-log-leaving');}closeTimer=0;},160);
  }
  function open(x,y){
    if(!opened&&!moved&&Number.isFinite(x)&&Number.isFinite(y))moved={x,y};raise();
    clearTimeout(closeTimer);closeTimer=0;popup.classList.remove('vwb-log-leaving');
    popup.hidden=false;opened=true;launcher.setAttribute('aria-expanded','true');fit();
    requestedAt=0;request();clearInterval(timer);timer=setInterval(request,2500);
  }
  launcher.onclick=e=>{if(!e.isTrusted)return;if(opened)hide();else open();};
  close.onclick=e=>{if(e.isTrusted){hide();launcher.focus();}};
  refresh.onclick=e=>{if(e.isTrusted)request();};
  popup.addEventListener('keydown',e=>{if(e.isTrusted&&e.key==='Escape'&&opened&&!e.defaultPrevented){e.preventDefault();hide();}});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='hidden')request();else stopDrag();});
  window.addEventListener('pagehide',()=>hide(true));
  window.addEventListener('message',e=>{
    if(!isTrustedHostMessage(e)||!opened||e.data?.command!=='vwb-php-logs-result'||e.data.id!==pending)return;
    pending=0;const d=e.data;
    source.textContent=String(d.source||'PHP')+' · '+new Date().toLocaleTimeString();
    diagnostic.textContent=String(d.diagnostic||'');diagnostic.hidden=!d.diagnostic;
    const text=String(d.text||'Aucun log.').slice(-65536);
    // Keep an active selection intact while the user copies log text.
    const selection=window.getSelection?.();
    if(text!==lastText&&!(selection&&!selection.isCollapsed&&log.contains(selection.anchorNode))){const follow=log.scrollHeight-log.scrollTop-log.clientHeight<30;log.textContent=text;lastText=text;if(follow)log.scrollTop=log.scrollHeight;}
  });
  return {open,close:hide};
}
module.exports={boundedPhpLog,readPhpLogSnapshot,mountPhpLogs};
