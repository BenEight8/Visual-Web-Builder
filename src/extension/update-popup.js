'use strict';
// This code executes only in the VS Code-owned parent webview, not in the
// untrusted localhost preview. No secrets, HTML from releases or install URLs.
function mountUpdatePopup(send){
 const host=document.createElement('div');host.id='vwb-update-popup-host';
 Object.assign(host.style,{position:'fixed',zIndex:'2147483647',display:'none',margin:'0',padding:'0',border:'0',width:'min(520px, calc(100vw - 16px))',pointerEvents:'auto'});
 // VS Code handles native webview menus; suppress them only inside this popup.
 host.setAttribute('data-vscode-context',JSON.stringify({preventDefaultContextMenuItems:true}));
 host.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation();},{capture:true});
 const scope=host.attachShadow({mode:'closed'}),style=document.createElement('style');
 style.textContent=`
:host{color-scheme:dark;font:13px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#e9edf4}
*,*::before,*::after{box-sizing:border-box;-webkit-user-select:none!important;user-select:none!important}button{font:inherit}
.card{background:rgba(18,21,26,.98);border:1px solid #46505d;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border-radius:13px;box-shadow:0 20px 70px #0008;padding:16px;display:flex;flex-direction:column;max-height:var(--popup-height,calc(100vh - 16px));overflow:hidden;animation:enter .18s cubic-bezier(.16,1,.3,1) both}
.top,.meta,.actions{flex-shrink:0}.content{flex:0 1 auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#50647d transparent;padding-right:2px}.content::-webkit-scrollbar{width:5px}.content::-webkit-scrollbar-track{background:transparent}.content::-webkit-scrollbar-thumb{background:#50647d;border-radius:8px}.content:focus-visible{outline:1px solid #83b9ff;outline-offset:-1px;border-radius:4px}.top{display:flex;align-items:center;gap:8px;margin-bottom:14px}.icon{color:#83b9ff;width:22px;height:22px;display:inline-flex;flex:0 0 22px;align-items:center;justify-content:center;line-height:1}.icon svg{width:20px;height:20px;display:block}.title{font-weight:700;font-size:16px;flex:1;margin:0}.close{background:transparent;color:#a8b4c5;border:0;border-radius:5px;font-size:22px;line-height:1;padding:2px 6px;cursor:pointer}.close:hover{color:white;background:#262c34}
.meta{display:flex;align-items:center;gap:6px;margin:0 0 15px;color:#aab8ca;font-size:11px}.chip{padding:2px 6px;border:1px solid #405977;border-radius:5px;color:#9ac9ff;background:#263a54}.channel{color:#cdbdf6;background:#302b44;border-color:#594a77}.label{display:inline-block;font-size:12px;padding:4px 8px;border-radius:15px;background:#1d3853;color:#8abfff;margin-bottom:13px}
.label.ready{background:#193b33;color:#67d6a0}.ready-message{font-size:12px;color:#67d6a0;line-height:1.55;margin:10px 0 0}.versions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;padding:0 0 15px;border-bottom:1px solid #384558;margin-bottom:15px}.muted{color:#aab8ca;font-size:12px;margin:0 0 4px}.ver{font-size:17px;font-weight:650;overflow-wrap:anywhere}.green{color:#67d6a0}h2{font-size:14px;margin:0 0 9px}.notes{overflow-wrap:anywhere;color:#c9d4e4;line-height:1.55;min-width:0}.notes p{margin:0 0 7px;white-space:pre-wrap}.notes h3{margin:14px 0 7px;font-size:13px;color:#9ac9ff;border-top:1px solid #384558;padding-top:12px}.notes h3:first-child{margin-top:0;border-top:0;padding-top:0}.notes ul{margin:4px 0 8px;padding-left:18px}.notes li{margin:4px 0}.notes .note-line{border-radius:6px;padding:3px 6px;transition:color .18s ease,background-color .18s ease,transform .18s cubic-bezier(.16,1,.3,1)}.notes .note-line:hover{color:#9ac9ff;background-color:#83b9ff18;transform:translateY(-2px)}.notes .note-line::marker{color:#aab8ca;transition:color .18s ease}.notes .note-line:hover::marker{color:#83b9ff}.versions.single{grid-template-columns:1fr}.release-tools{display:flex;gap:6px;align-items:center;margin:0 0 10px}.release-tools input{min-width:0;flex:1;background:#141c27;border:1px solid #46566b;color:#e9edf4;border-radius:7px;padding:7px 9px;font:inherit;user-select:text!important;-webkit-user-select:text!important}.release-tools button,.release-toggle{background:#1d2127;color:#f5f7fa;border:1px solid #3b424d;border-radius:8px;cursor:pointer;transition:background .16s,border-color .16s}.release-tools button{padding:7px 9px;white-space:nowrap}.release-tools button:hover,.release-toggle:hover{background:#262c34;border-color:#3b424d}.release-list{display:flex;flex-direction:column;gap:7px}.release-item{border:1px solid #384558;border-radius:9px;overflow:hidden;background:#1a222e}.release-toggle{width:100%;border:0;border-radius:0;padding:9px 10px;text-align:left;display:flex;gap:7px;align-items:center}.release-toggle .arrow{color:#83b9ff;transition:transform .18s ease;flex-shrink:0}.release-toggle[aria-expanded=true] .arrow{transform:rotate(90deg)}.release-version{color:#9ac9ff;font-weight:650;flex:1;overflow-wrap:anywhere}.release-date{font-size:10px;color:#aab8ca}.release-detail{padding:7px 10px;animation:enter .18s ease both}.release-detail[hidden],.release-item[hidden]{display:none}.release-empty{font-size:12px;color:#aab8ca;padding:8px}.release-tag{display:inline-block;margin-right:5px;font-size:10px;color:#9ac9ff}.release-tag.fix{color:#ffbf91}.release-tag.perf{color:#67d6a0}.release-tag.ui{color:#cdbdf6}
.channel-picker{display:flex;gap:6px;margin:0 0 12px}.channel-picker button{flex:1;background:#1d2127;color:#b4c2d5;border:1px solid #3b424d;border-radius:8px;padding:7px 10px;cursor:pointer;transition:background .16s,color .16s,border-color .16s}.channel-picker button:hover{background:#262c34}.channel-picker button[aria-pressed=true]{color:#e9edf4;border-color:#58749a;background:#263a54}.dev-notice{margin:0 0 10px;padding:8px 10px;border:1px solid #695331;border-radius:8px;background:#29251d;color:#d5c7ac;font-size:12px;line-height:1.45}.dev-notice strong{display:block;color:#e9b65b;margin-bottom:3px}.public-transition{margin:0 0 10px;padding:8px 10px;border:1px solid #3b424d;border-radius:8px;color:#b4c2d5;font-size:12px;line-height:1.45}
.center{text-align:center;padding:12px 4px 16px}.center h2{font-size:16px;margin:9px 0}.center p{color:#b4c2d5;margin:6px 0;overflow-wrap:anywhere}.symbol{font-size:32px;color:#83b9ff}.symbol.green{color:#67d6a0}.symbol.error{color:#ff9da7}.spin{width:28px;height:28px;border:3px solid #364759;border-top-color:#80b8ff;border-radius:50%;margin:0 auto;animation:spin 1s linear infinite}.track{height:7px;background:#303e50;border-radius:9px;overflow:hidden;margin:16px 0 8px}.fill{height:100%;width:0;background:#6cafff;border-radius:9px;transition:width .22s ease}.percent{font-variant-numeric:tabular-nums;color:#9ac9ff}
.actions{display:flex;gap:8px;margin-top:13px;flex-wrap:wrap}.actions:empty{display:none}@media(max-height:350px){.card{padding:9px}.top{margin-bottom:6px}.meta{margin-bottom:6px}.actions{margin-top:7px}.actions button{padding:5px 8px}}.actions button{flex:1 1 120px;border:1px solid #3b424d;background:#1d2127;color:#f5f7fa;padding:9px 11px;border-radius:8px;cursor:pointer;font-weight:600;transition:background .16s,border-color .16s}.actions button:hover{background:#262c34;border-color:#3b424d}.actions button.primary{background:#e8eef6;color:#111923;border-color:#e8eef6}.actions button.primary:hover{background:#d5dbe3}button:focus-visible{outline:2px solid #83b9ff;outline-offset:2px}button:active{transform:none}button:disabled{opacity:.5;cursor:default}.phase-frame{display:flow-root;overflow:clip;min-width:0}.phase{animation:enter .17s ease both}.leaving{animation:leave .16s ease both;pointer-events:none}
@keyframes enter{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}@keyframes leave{to{opacity:0;transform:translateY(-5px)}}@keyframes spin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
`;
 scope.appendChild(style);document.body.appendChild(host);
 function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=String(text);return n;}
 let instance=null,anchor=null,previous='',closing=false,closeTimer=0,card,body,actions,fill,percent,status;
 let expandedReleases=new Map(),releaseQuery='',actionRetry=0;
 function emit(action){if(instance)send(action,instance);}
 function button(text,action,primary=false){const b=node('button',primary?'primary':'',text);b.type='button';b.onclick=e=>{if(!e.isTrusted||b.disabled)return;if(action==='close'){close();return;}b.disabled=true;const id=instance;clearTimeout(actionRetry);actionRetry=setTimeout(()=>{if(instance===id&&!closing)b.disabled=false;actionRetry=0;},2000);try{emit(action);}catch(_){clearTimeout(actionRetry);actionRetry=0;b.disabled=false;}};actions.appendChild(b);}
 function notes(text){const box=node('div','notes');let list=null;for(const line of String(text||'Aucune note de version.').split('\n')){const bullet=/^\s*[-*]\s+(.+)$/.exec(line);if(bullet){if(!list){list=node('ul');box.appendChild(list);}list.appendChild(node('li','note-line',bullet[1]));continue;}list=null;if(!line.trim())continue;const heading=/^#{1,6}\s+(.+)$/.exec(line);box.appendChild(node(heading?'h3':'p',heading?'':'note-line',heading?heading[1]:line));}return box;}
 function releaseType(line){
  if(/corrig|correctif|bug|régression|erreur|fix/i.test(line))return ['Correctif','fix'];
  if(/optimis|performance|latence|mémoire|ralentissement/i.test(line))return ['Optimisation','perf'];
  if(/interface|hover|animation|visuel|bouton|couleur|fenêtre/i.test(line))return ['Interface','ui'];
  if(/ajout|nouveau|nouvelle|fonctionnalité|prise en charge/i.test(line))return ['Nouveauté',''];
  return null;
 }
 function catalog(s){
  let rows;try{rows=JSON.parse(s.notesCatalog||'[]');}catch(_){rows=[];}
  if(!Array.isArray(rows)||!rows.length)return notes(s.notes);
  rows=rows.filter(r=>r&&typeof r.version==='string'&&typeof r.body==='string').slice(0,1000);
  if(!rows.length)return notes(s.notes);
  const wrap=node('div','release-catalog'),tools=node('div','release-tools'),input=node('input'),all=node('button','','Tout déplier'),list=node('div','release-list'),empty=node('p','release-empty','Aucune note ne correspond à la recherche.');
  input.type='search';input.placeholder='Rechercher dans les notes…';input.setAttribute('aria-label','Rechercher dans les notes');input.value=releaseQuery;all.type='button';
  tools.append(input,all);wrap.append(tools,list,empty);
  const entries=[];
  const normalized=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  for(const [index,r] of rows.entries()){
   if(!expandedReleases.has(r.version))expandedReleases.set(r.version,s.phase!=='current'&&index===0);
   const item=node('section','release-item'),toggle=node('button','release-toggle'),arrow=node('span','arrow','›'),ver=node('span','release-version',r.version);
   toggle.type='button';toggle.append(arrow,ver);
   const date=typeof r.date==='string'?new Date(r.date):null;if(date&&Number.isFinite(date.valueOf()))toggle.appendChild(node('span','release-date',date.toLocaleDateString('fr-FR')));
   const detail=node('div','release-detail'),content=notes(r.body);
   // Heuristic labels are visual hints, not release metadata.
   for(const li of content.querySelectorAll('li')){const type=releaseType(li.textContent);if(type)li.prepend(node('span','release-tag '+type[1],type[0]+' · '));}
   detail.appendChild(content);item.append(toggle,detail);list.appendChild(item);
   entries.push({r,item,toggle,detail,haystack:normalized(r.version+' '+content.textContent)});
   toggle.onclick=e=>{if(!e.isTrusted)return;expandedReleases.set(r.version,!expandedReleases.get(r.version));apply();position();};
  }
  function apply(){
   const query=normalized(input.value).trim();let visible=0,allOpen=true;
   for(const e of entries){const match=!query||e.haystack.includes(query),open=query?match:!!expandedReleases.get(e.r.version);e.item.hidden=!match;e.detail.hidden=!open;e.toggle.setAttribute('aria-expanded',String(open));if(match){visible++;if(!open)allOpen=false;}}
   empty.hidden=visible>0;all.textContent=allOpen?'Tout replier':'Tout déplier';all.disabled=!!query;
  }
  input.addEventListener('input',()=>{releaseQuery=input.value;apply();position();});
  all.onclick=e=>{if(!e.isTrusted||input.value.trim())return;const open=entries.some(e=>!expandedReleases.get(e.r.version));for(const e of entries)expandedReleases.set(e.r.version,open);apply();position();};
  apply();return wrap;
 }
 function position(){
  if(!instance||!card)return;
  const vw=window.innerWidth,vh=window.innerHeight,gap=8;
  const w=Math.min(520,Math.max(1,vw-16));
  const ax=anchor?Math.max(0,Math.min(vw,(anchor.left+anchor.right)/2)):vw/2;
  const top=anchor?Math.max(0,Math.min(vh,anchor.panelTop)):vh/2;
  const bottom=anchor?Math.max(0,Math.min(vh,anchor.panelBottom)):vh/2;
  const above=Math.max(0,top-gap*2),below=Math.max(0,vh-bottom-gap*2),full=Math.max(1,vh-gap*2);
  host.style.width=w+'px';host.style.left=Math.max(gap,Math.min(vw-w-gap,ax-w/2))+'px';
  // Measure with all usable viewport height first. Prefer a side only if it fits;
  // otherwise use the full viewport instead of cutting the card or its buttons.
  host.style.setProperty('--popup-height',full+'px');
  const wanted=card.offsetHeight||full;
  const side=above>=wanted?'above':below>=wanted?'below':'overlap';
  const h=Math.min(full,card.offsetHeight||full);
  const y=side==='above'?top-gap-h:side==='below'?bottom+gap:Math.max(gap,Math.min(vh-h-gap,(anchor?.top??vh/2)-h-gap));
  host.style.top=Math.max(gap,Math.min(vh-h-gap,y))+'px';
 }
 function hide(){clearTimeout(actionRetry);actionRetry=0;clearTimeout(closeTimer);closeTimer=0;instance=null;anchor=null;previous='';closing=false;expandedReleases.clear();releaseQuery='';host.style.display='none';card?.remove();card=null;}
 function close(){if(!instance||closing)return;closing=true;card.classList.add('leaving');const id=instance;closeTimer=setTimeout(()=>{if(instance===id)hide();},matchMedia('(prefers-reduced-motion: reduce)').matches?0:160);emit('close');}
 function create(){
  card=node('section','card');card.setAttribute('role','dialog');card.setAttribute('aria-label','Mise à jour de VWB');
  const top=node('div','top'),closeBtn=node('button','close','×');closeBtn.type='button';closeBtn.setAttribute('aria-label','Fermer');closeBtn.onclick=e=>{if(e.isTrusted)close();};
  const icon=node('span','icon'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),svgPath=document.createElementNS('http://www.w3.org/2000/svg','path');
  for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);
  svgPath.setAttribute('d','M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4');svg.appendChild(svgPath);icon.appendChild(svg);
  top.append(icon,node('h1','title','Mise à jour de VWB'),closeBtn);
  body=node('div','content');body.setAttribute('aria-live','polite');body.tabIndex=0;actions=node('div','actions');card.append(top,body,actions);scope.appendChild(card);
  card.addEventListener('selectstart',e=>{if(e.target?.tagName!=='INPUT')e.preventDefault();});
  card.addEventListener('keydown',e=>{if(e.isTrusted&&e.key==='Escape'){e.preventDefault();close();}else if(e.isTrusted&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='a'&&e.target?.tagName!=='INPUT'){e.preventDefault();e.stopPropagation();}});
  host.style.display='block';
 }
 function render(s){
  if(!s||typeof s.phase!=='string')return;
  clearTimeout(actionRetry);actionRetry=0;
  const busy=['download','verify','install'].includes(s.phase);
  if(busy&&previous==='busy'&&s.phase!=='install'){fill.style.width=Math.max(0,Math.min(100,Number(s.progress)||0))+'%';percent.textContent=s.progress+' %';status.textContent=s.message;position();return;}
  previous=busy?'busy':s.phase;body.replaceChildren();actions.replaceChildren();const frame=node('div','phase-frame'),area=node('div','phase');frame.appendChild(area);body.appendChild(frame);
  if(s.selectedChannel&&['available','current'].includes(s.phase)){const picker=node('div','channel-picker');picker.setAttribute('role','group');picker.setAttribute('aria-label','Canal de mise à jour');for(const channel of ['Public','DEV']){const b=node('button','',channel);b.type='button';b.setAttribute('aria-pressed',String(s.selectedChannel===channel));b.onclick=e=>{if(e.isTrusted&&s.selectedChannel!==channel)emit(channel==='DEV'?'select-dev':'select-public');};picker.appendChild(b);}area.appendChild(picker);}
  if(s.channel==='DEV'||s.selectedChannel==='DEV'){const warning=node('div','dev-notice');warning.append(node('strong','','⚠ Version de développement'),node('div','',s.channel==='DEV'?'Vous utilisez une version expérimentale de VWB. Des bugs ou des instabilités peuvent être présents.':'Vous consultez les versions expérimentales de VWB. Des bugs ou des instabilités peuvent être présents.'));area.appendChild(warning);}
  if(s.phase==='available'||s.phase==='ready'){
   area.appendChild(node('span',s.phase==='ready'?'label ready':'label',s.phase==='ready'?'Prête à être installée':s.transition?'Version publique disponible':s.toDev?'Version DEV disponible':'Nouvelle version disponible'));const versions=node('div','versions');
   for(const [label,value,cls] of [['Version installée',s.current,'ver'],[s.transition?'Version publique':s.toDev?'Version DEV':'Nouvelle version',s.version,'ver green']]){const v=node('div');v.append(node('p','muted',label),node('div',cls,value));versions.appendChild(v);}
   if(s.toDev)area.appendChild(node('p','public-transition','Passez sur le canal DEV. Le retour en Public exige une version stable au moins aussi récente.'));
   if(s.transition)area.appendChild(node('p','public-transition','Passez sur le canal Public. Vos paramètres sont conservés et les prochaines mises à jour seront stables. Aucun retour vers une version antérieure.'));
   area.append(versions,node('h2','','Notes de mise à jour'+(Number.isSafeInteger(s.notesCount)&&s.notesCount>1?' · '+s.notesCount+' versions':'')),catalog(s));if(s.phase==='ready')area.appendChild(node('p','ready-message',s.message));button('Plus tard','close');button(s.transition?(s.phase==='ready'?'Installer Public':'Télécharger Public'):s.toDev?(s.phase==='ready'?'Installer DEV':'Télécharger DEV'):(s.phase==='ready'?'Installer':'Télécharger'),s.phase==='ready'?'install':'download',true);
  }else if(s.phase==='current'){
   const other=s.selectedChannel&&s.selectedChannel!==s.channel;
   area.appendChild(node('span',other?'label':'label ready',other?s.message:'VWB est à jour !'));
   const versions=node('div','versions single'),v=node('div');v.append(node('p','muted','Version installée'),node('div','ver green',s.current));versions.appendChild(v);
   area.appendChild(versions);if(!other)area.append(node('h2','','Nouveautés de cette version'),(s.notesCatalog&&s.notesCount?catalog(s):notes(s.notes||'Aucune note de version disponible sur GitHub.')));
   button('Fermer','close');button('Vérifier à nouveau','check',true);
  }else{
   const center=node('div','center');area.appendChild(center);
   if(busy){center.append(node('div','spin'),node('h2','',s.phase==='install'?'Installation de VWB':'Téléchargement de VWB'));const track=node('div','track');fill=node('div','fill');fill.style.width=Math.max(0,Math.min(100,Number(s.progress)||0))+'%';track.appendChild(fill);percent=node('div','percent',s.progress+' %');status=node('p','',s.message);center.append(track,percent,status);}
   else if(s.phase==='checking'){center.append(node('div','spin'),node('h2','','Recherche des mises à jour'),node('p','','Interrogation du dépôt GitHub…'));button('Fermer','close');}
   else if(s.phase==='confirm-dev'){center.append(node('div','symbol error','⚠'),node('h2','','Passer sur le canal DEV ?'),node('p','',s.message));button('Annuler','cancel-dev');button('Continuer en DEV','confirm-dev',true);}
   else if(s.phase==='reset'){center.append(node('div','symbol','↗'),node('h2','','Supprimer le jeton GitHub ?'),node('p','',s.message));button('Annuler','cancel-reset');button('Supprimer','reset-token',true);}
   else{const data={current:['✓','VWB est à jour !','green'],done:['✓','Installation réussie !','green'],auth:['↗','Connexion GitHub privée',''],error:['!','Mise à jour indisponible','error']}[s.phase]||['…','VWB Update Center',''];center.append(node('div','symbol '+data[2],data[1]),node('p','',s.phase==='current'?'Tu disposes de la dernière version de VWB.':s.message));button(s.phase==='done'?'Plus tard':'Fermer','close');if(s.phase==='done')button('Reload VSC','reload',true);else if(s.phase==='auth')button('Connecter GitHub','connect',true);else button(s.phase==='error'?'Réessayer':'Vérifier à nouveau','check',true);}
  }
  position();
 }
 window.addEventListener('resize',position,{passive:true});
 return {receive(m){if(!m||typeof m.instance!=='string')return;if(!m.open){if(m.instance===instance&&!closing){closing=true;card.classList.add('leaving');const id=instance;closeTimer=setTimeout(()=>{if(instance===id)hide();},matchMedia('(prefers-reduced-motion: reduce)').matches?0:160);}return;}if(instance!==m.instance){hide();instance=m.instance;anchor=m.anchor;create();}if(!closing)render(m.state);},dismiss(){close();}};
}
module.exports={mountUpdatePopup};
