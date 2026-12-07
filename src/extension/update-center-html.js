'use strict';
function centerHtml(nonce){
 return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'nonce-'+nonce+'\'; script-src \'nonce-'+nonce+'\';"><title>VWB Update Center</title><style nonce="'+nonce+'">'+CSS+'</style></head><body><main id="shell"><header><span class="brandicon">‹/›</span><strong>Visual Web Builder</strong><span id="brandVersion" class="version"></span><span class="spacer"></span><span id="channel" class="channel"></span></header><section id="dialog" aria-labelledby="heading"><div class="top"><svg class="cloud" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17a5 5 0 1 1 1-9 6 6 0 0 1 11 3 3.5 3.5 0 0 1 0 7M12 12v9m-4-4 4 4 4-4"/></svg><h1 id="heading">Mise à jour de VWB</h1><button class="close" id="close" aria-label="Fermer">×</button></div><div id="body" aria-live="polite"></div><footer id="actions"></footer></section><p class="foot">VWB Update Center · Aucune installation automatique</p></main><script nonce="'+nonce+'">'+JS+'</script></body></html>';
}
const CSS = `
:root{color-scheme:dark;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#e9edf4;background:#11161e;font-size:13px}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:clamp(12px,4vw,36px)}#shell{width:min(720px,100%);background:#141920;border:1px solid #303a47;border-radius:16px;padding:clamp(14px,3vw,26px);box-shadow:0 20px 70px #0005;animation:enter .22s ease both}header{display:flex;align-items:center;gap:10px;padding-bottom:18px;border-bottom:1px solid #303b4b;margin-bottom:20px;flex-wrap:wrap}header strong{font-size:16px}.brandicon{color:#8fbdff;font-size:23px;font-weight:700}.version,.channel{font-size:11px;padding:4px 7px;border-radius:5px;border:1px solid #405977;background:#263a54;color:#9ac9ff}.channel{color:#cdbdf6;background:#302b44;border-color:#594a77}.spacer{flex:1}
#dialog{background:linear-gradient(145deg,#1b2432,#181f2a);border:1px solid #3b4b60;border-radius:13px;padding:clamp(14px,3vw,24px)}.top{display:flex;gap:10px;align-items:center;margin-bottom:19px}.cloud{width:26px;height:26px;color:#83b9ff;flex:none}h1{font-size:clamp(16px,3vw,21px);margin:0;flex:1}.close{background:none;border:none;color:#a8b4c5;font-size:23px;min-width:30px;padding:0;cursor:pointer}.close:hover{color:white}
#body{min-height:120px}.phase{animation:enter .2s ease both}.label{display:inline-block;font-size:12px;padding:5px 9px;border-radius:20px;background:#1d3853;color:#8abfff;margin-bottom:17px}.versions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;padding:0 0 19px;border-bottom:1px solid #384558;margin-bottom:19px}.muted{color:#aab8ca;font-size:12px;margin:0 0 6px}.ver{font-size:clamp(15px,3vw,20px);font-weight:650;overflow-wrap:anywhere}.green{color:#67d6a0}h2{font-size:15px;margin:0 0 12px}.notes{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.75;color:#c9d4e4;max-height:min(37vh,320px);overflow:auto;padding-right:4px;scrollbar-width:thin}.center{text-align:center;padding:20px 8px 26px}.center h2{font-size:19px;margin:12px 0}.center p{color:#b4c2d5;line-height:1.6;overflow-wrap:anywhere}.symbol{font-size:36px;color:#83b9ff}.error{color:#ff9da7}.spin{width:33px;height:33px;border:3px solid #364759;border-top-color:#80b8ff;border-radius:50%;margin:0 auto;animation:spin 1s linear infinite}.track{height:8px;background:#303e50;border-radius:10px;overflow:hidden;margin:20px 0 10px}.fill{height:100%;width:0;background:#6cafff;border-radius:10px;transition:width .22s ease}.percent{font-variant-numeric:tabular-nums;color:#9ac9ff}
footer{display:flex;gap:10px;margin-top:22px;flex-wrap:wrap}footer button{flex:1 1 135px;border:1px solid #46566b;background:#222d3c;color:#e9edf4;padding:11px 13px;border-radius:9px;cursor:pointer;font:600 13px inherit;transition:background .16s,border-color .16s,transform .12s}footer button:hover{background:#30445c;border-color:#7199c9}footer button.primary{background:#e8eef6;color:#111923;border-color:#e8eef6}footer button.primary:hover{background:#b8d7ff}button:focus-visible{outline:2px solid #83b9ff;outline-offset:3px}button:active{transform:scale(.985)}button:disabled{opacity:.5;cursor:default}.foot{text-align:center;color:#8c9aad;font-size:11px;margin:16px 0 0}.leaving{animation:leave .16s ease both}@keyframes enter{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:translateY(0)}}@keyframes leave{to{opacity:0;transform:translateY(-6px)}}@keyframes spin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
`;
const JS = `
(()=>{'use strict';const api=acquireVsCodeApi(),body=document.getElementById('body'),actions=document.getElementById('actions'),shell=document.getElementById('shell');let previous='',closing=false;
const send=action=>api.postMessage({action});
function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function button(text,action,primary=false){const b=node('button',primary?'primary':'',text);b.type='button';b.onclick=e=>{if(!e.isTrusted)return;if(action==='close')close();else{b.disabled=true;send(action);}};actions.appendChild(b);}
function close(){if(closing)return;closing=true;shell.classList.add('leaving');setTimeout(()=>send('close'),matchMedia('(prefers-reduced-motion: reduce)').matches?0:160);}
document.getElementById('close').onclick=e=>{if(e.isTrusted)close();};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&e.isTrusted){e.preventDefault();close();}});
function render(s){
 if(!s||typeof s.phase!=='string')return;
 document.getElementById('brandVersion').textContent='V'+s.current;document.getElementById('channel').textContent=s.channel;
 const busy=['download','verify','install'].includes(s.phase);
 if(busy&&previous==='busy'){document.getElementById('fill').style.width=Math.max(0,Math.min(100,Number(s.progress)||0))+'%';document.getElementById('percent').textContent=s.progress+' %';document.getElementById('status').textContent=s.message;return;}
 previous=busy?'busy':s.phase;body.replaceChildren();actions.replaceChildren();const area=node('div','phase');body.appendChild(area);
 if(s.phase==='available'){
  area.appendChild(node('span','label','Nouvelle version disponible'));
  const versions=node('div','versions');
  for(const [label,value,cls] of [['Version installée',s.current,'ver'],['Nouvelle version',s.version,'ver green']]){const v=node('div');v.append(node('p','muted',label),node('div',cls,value));versions.appendChild(v);}
  area.append(versions,node('h2','','Notes de mise à jour'),node('div','notes',s.notes||'Aucune note de version.'));
  button('Plus tard','close');button('Mettre à jour','install',true);return;
 }
 const center=node('div','center');area.appendChild(center);
 if(busy){center.append(node('div','spin'),node('h2','','Mise à jour en cours'));const track=node('div','track'),fill=node('div','fill');fill.id='fill';fill.style.width=Math.max(0,Math.min(100,Number(s.progress)||0))+'%';track.appendChild(fill);const percent=node('div','percent',s.progress+' %');percent.id='percent';const status=node('p','',s.message);status.id='status';center.append(track,percent,status);return;}
 if(s.phase==='checking'){center.append(node('div','spin'),node('h2','','Recherche des mises à jour'),node('p','',s.message));button('Fermer','close');return;}
 const data={current:['✓','VWB est à jour !','green'],done:['✓','Installation réussie !','green'],auth:['↗','Connexion GitHub privée',''],error:['!','Mise à jour indisponible','error']}[s.phase]||['…','VWB Update Center',''];
 center.append(node('div','symbol '+data[2],data[0]),node('h2','',data[1]),node('p','',s.message));
 button(s.phase==='done'?'Plus tard':'Fermer','close');if(s.phase==='done')button('Reload VSC','reload',true);else if(s.phase==='auth')button('Connecter GitHub','connect',true);else button(s.phase==='error'?'Réessayer':'Vérifier à nouveau','check',true);
}
window.addEventListener('message',e=>{if(e.data?.type==='state')render(e.data.state);});send('ready');
})();
`;
module.exports={centerHtml};
