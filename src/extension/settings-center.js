'use strict';
const crypto=require('node:crypto');
const PREFIX='visualWebBuilderDev.';
const GROUPS=[
 ['Apparence',['appearanceAccent','appearanceRadius','panelOpacity','panelWidth','panelHeight','rememberPanelSize']],
 ['Interface et catégories CSS',['showHints','tooltipDelay','cssCategoryHoldDelay','cssCategoryArmDuration']],
 ['Inspection et édition',['showSourceBadge','enableWheelAdjust','textEditOnDoubleClick','highlightSourceChanges']],
 ['Aperçu et restauration',['openPreviewBeside','restoreFreshPreviewsOnReload','restoreWebviewsOnReload','clearDevToolsConsoleOnReload']],
 ['PHP, Docker et serveur',['phpAutoDocker','phpExecutable','phpDocumentRoot','phpExistingServerUrl','port']],
 ['Avancé',['macNativeHoverExit']]
];
const LABELS={appearanceAccent:'Couleur principale',appearanceRadius:'Arrondis du panneau',panelOpacity:'Opacité du panneau',panelWidth:'Largeur maximale',panelHeight:'Hauteur initiale',rememberPanelSize:'Mémoriser la hauteur',showHints:'Descriptions sous les champs',tooltipDelay:'Délai des infobulles (ms)',cssCategoryHoldDelay:'Maintien de sécurité (ms)',cssCategoryArmDuration:'Animation circulaire (ms)',showSourceBadge:'Badge source',enableWheelAdjust:'Roulette sur les champs numériques',textEditOnDoubleClick:'Édition texte au double-clic',highlightSourceChanges:'Surligner le code modifié',openPreviewBeside:'Ouvrir l’aperçu à droite',restoreFreshPreviewsOnReload:'Recréer les aperçus au redémarrage',restoreWebviewsOnReload:'Restaurer les anciennes Webviews (expérimental)',clearDevToolsConsoleOnReload:'Effacer la console au rechargement',phpAutoDocker:'Détection automatique Docker Compose',phpExecutable:'Exécutable PHP',phpDocumentRoot:'Racine web PHP',phpExistingServerUrl:'URL du serveur PHP local',port:'Port de prévisualisation',macNativeHoverExit:'Détection native des sorties de survol (macOS)'};
const SHORTCUTS=[['Ouvrir VWB','Ctrl / Cmd + Alt + B','visualWebBuilderDev.openPreview'],['DevTools Chromium','Ctrl / Cmd + Alt + Maj + D','visualWebBuilderDev.openNativeDevTools'],['Recharger la page','Ctrl / Cmd + R',null],['Annuler','Ctrl / Cmd + Z',null],['Rétablir','Ctrl / Cmd + Maj + Z',null]];
function schemaFrom(pkg){const configurations=Array.isArray(pkg?.contributes?.configuration)?pkg.contributes.configuration:[pkg?.contributes?.configuration];const out={};for(const c of configurations)for(const [key,value] of Object.entries(c?.properties||{}))if(key.startsWith(PREFIX))out[key.slice(PREFIX.length)]=value;return out;}
function validate(key,value,schema){
 const d=Object.hasOwn(schema,key)?schema[key]:null;if(!d)return false;
 if(d.enum&&!d.enum.includes(value))return false;
 if(d.type==='boolean')return typeof value==='boolean';
 if(d.type==='number'||d.type==='integer')return typeof value==='number'&&Number.isFinite(value)&&(d.type!=='integer'||Number.isInteger(value))&&(d.minimum===undefined||value>=d.minimum)&&(d.maximum===undefined||value<=d.maximum);
 if(d.type!=='string'||typeof value!=='string'||value.length>4096||/[\x00-\x1f\x7f]/.test(value))return false;
 if(key==='phpExistingServerUrl'&&value.trim()){try{const u=new URL(value);return u.protocol==='http:'&&['127.0.0.1','localhost'].includes(u.hostname)&&!u.username&&!u.password&&u.pathname==='/'&&!u.search&&!u.hash;}catch(_){return false;}}
 return true;
}
function settingsGroups(schema){
 const used=new Set(),groups=GROUPS.map(([name,keys])=>({name,keys:keys.filter(k=>Object.hasOwn(schema,k)).map(k=>(used.add(k),k))}));
 const other=Object.keys(schema).filter(k=>!used.has(k));if(other.length)groups.push({name:'Autres réglages',keys:other});return groups;
}
function register(vscode,context,onChange){
 const schema=schemaFrom(context.extension?.packageJSON||require('../../package.json')),sessions=new Map(),watched=new WeakSet();let standalone=null;
 const send=(panel,payload)=>{try{void Promise.resolve(panel.webview.postMessage(payload)).catch(()=>{});}catch(_){}};
 function scoped(uri,key){
  const d=schema[key],folder=uri&&vscode.workspace.getWorkspaceFolder?.(uri);
  const cfg=vscode.workspace.getConfiguration('visualWebBuilderDev',d.scope==='resource'?uri:undefined);
  const hasWorkspace=!!vscode.workspace.workspaceFile||!!vscode.workspace.workspaceFolders?.length;
  const target=d.scope==='machine'?vscode.ConfigurationTarget.Global:d.scope==='resource'&&folder&&(vscode.workspace.workspaceFolders?.length||0)>1?vscode.ConfigurationTarget.WorkspaceFolder:hasWorkspace?vscode.ConfigurationTarget.Workspace:vscode.ConfigurationTarget.Global;
  const label=target===vscode.ConfigurationTarget.Global?'Utilisateur':target===vscode.ConfigurationTarget.WorkspaceFolder?'Dossier du projet':'Workspace';
  return {cfg,target,label};
 }
 function state(s,message='',error=false){
  const groups=settingsGroups(schema).map(g=>({name:g.name,items:g.keys.map(key=>{const d=schema[key],{cfg,label}=scoped(s.uri,key);return {key,label:LABELS[key]||key,description:String(d.description||d.markdownDescription||'').replace(/\*\*/g,''),type:d.type,value:cfg.get(key,d.default),default:d.default,enum:d.enum,min:d.minimum,max:d.maximum,scope:label};})}));
  return {groups,shortcuts:SHORTCUTS,trusted:vscode.workspace.isTrusted===true,message,error};
 }
 function publish(s,message='',error=false){if(sessions.get(s.panel)!==s)return;send(s.panel,{command:'vwb-settings-popup',open:true,instance:s.instance,anchor:s.anchor,state:state(s,message,error)});}
 function close(s){if(!s||sessions.get(s.panel)!==s)return;sessions.delete(s.panel);send(s.panel,{command:'vwb-settings-popup',open:false,instance:s.instance});}
 function cleanAnchor(a){const keys=['left','top','right','bottom','panelTop','panelBottom'];if(!a||!keys.every(k=>Number.isFinite(a[k])&&Math.abs(a[k])<100000))return null;return Object.fromEntries(keys.map(k=>[k,a[k]]));}
 function begin(panel,uri,anchor){const prior=sessions.get(panel);if(prior){close(prior);return;}const s={panel,uri,instance:crypto.randomBytes(24).toString('hex'),anchor:cleanAnchor(anchor),busy:false};sessions.set(panel,s);if(!watched.has(panel)){watched.add(panel);panel.onDidDispose(()=>sessions.delete(panel));}publish(s);}
 async function action(panel,instance,kind,payload){
  const s=sessions.get(panel);if(!s||s.instance!==instance||!panel.visible)return;
  if(kind==='close'){close(s);return;}
  if(!panel.active||s.busy)return;
  if(kind==='shortcut'){if(SHORTCUTS.some(x=>x[2]&&x[2]===payload))await vscode.commands.executeCommand('workbench.action.openGlobalKeybindings',payload);return;}
  if(kind==='native'){await vscode.commands.executeCommand('workbench.action.openSettings','@ext:local-ben.visual-web-builder-dev');return;}
  if(vscode.workspace.isTrusted!==true)return;
  if(kind!=='apply'||!Array.isArray(payload)||!payload.length||payload.length>Object.keys(schema).length)return;
  const seen=new Set();
  for(const item of payload){if(!item||typeof item.key!=='string'||!Object.hasOwn(schema,item.key)||seen.has(item.key)||!(item.reset===true||validate(item.key,item.value,schema))){publish(s,'Réglage invalide. Aucune modification appliquée.',true);return;}seen.add(item.key);}
  s.busy=true;const changed=[];
  try{
   for(const item of payload){const {cfg,target}=scoped(s.uri,item.key);await cfg.update(item.key,item.reset===true?undefined:item.value,target);changed.push(item.key);}
   if(changed.length)await onChange?.(changed);
   publish(s,'Réglages enregistrés. Les options de serveur s’appliquent à la prochaine ouverture.');
  }catch(_){if(changed.length)try{await onChange?.(changed);}catch(_){}publish(s,'Enregistrement incomplet ('+changed.length+' réglage(s) appliqué(s)). Vérifie les valeurs puis réessaie.',true);}
  finally{s.busy=false;}
 }
 function open(panel,kind,anchor,uri){
  if(panel?.webview&&panel.visible){begin(panel,uri,anchor);return;}
  if(standalone){standalone.reveal(undefined,false);return;}
  uri=uri||vscode.window.activeTextEditor?.document.uri;
  const target=vscode.window.createWebviewPanel('visualWebBuilderDev.settings','Visual Web Builder · Paramètres',vscode.ViewColumn.Active,{enableScripts:true,retainContextWhenHidden:true,localResourceRoots:[]});standalone=target;
  const nonce=crypto.randomBytes(16).toString('base64');
  target.webview.onDidReceiveMessage(m=>{if(m?.command==='vwb-settings-ready'){if(!sessions.has(target))begin(target,uri,null);return;}if(m?.command==='vwb-settings-action'){if(m.action==='close'){target.dispose();return;}void action(target,m.instance,m.action,m.payload);}});
  target.onDidDispose(()=>{if(standalone===target)standalone=null;sessions.delete(target);});
  target.webview.html='<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \u0027none\u0027; style-src \u0027unsafe-inline\u0027; script-src \u0027nonce-'+nonce+'\u0027;"><style>body{margin:0;background:#141a23}</style></head><body><script nonce="'+nonce+'">const api=acquireVsCodeApi();const ui=('+mountSettingsCenter.toString()+')((action,instance,payload)=>api.postMessage({command:"vwb-settings-action",action,instance,payload}),true);window.addEventListener("message",e=>{if(e.data?.command==="vwb-settings-popup"&&e.origin===window.origin&&e.source!==window)ui.receive(e.data);});api.postMessage({command:"vwb-settings-ready"});</script></body></html>';
 }
 context.subscriptions.push(vscode.commands.registerCommand(PREFIX+'settingsCenterOpen',open),vscode.commands.registerCommand(PREFIX+'settingsCenterAction',action),{dispose(){sessions.clear();}});
 return {open,action};
}
function mountSettingsCenter(send,standalone=false){
 const host=document.createElement('div');host.id='vwb-settings-center-host';host.style.cssText='position:fixed;inset:0;z-index:2147483647;pointer-events:none;display:none';
 const shadow=host.attachShadow({mode:'closed'}),css=document.createElement('style');css.textContent=
 ':host{font:13px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#e9edf4;color-scheme:dark}*{box-sizing:border-box;user-select:none;-webkit-user-select:none}input:not([type=checkbox]),textarea{user-select:text;-webkit-user-select:text}button,input,select{font:inherit}button{cursor:pointer}button,input,select{color:#e9edf4;background:#222d3c;border:1px solid #46566b;border-radius:7px;padding:7px 9px}button{transition:background .16s,border-color .16s,transform .12s}button:hover:not(:disabled){background:#30445c;border-color:#7199c9}button:active:not(:disabled){transform:scale(.985)}button:disabled,input:disabled,select:disabled{opacity:.55;cursor:default}button:focus-visible,input:focus-visible,select:focus-visible,summary:focus-visible{outline:2px solid #83b9ff;outline-offset:1px}.card{position:absolute;pointer-events:auto;width:min(620px,calc(100% - 16px));max-height:calc(100% - 16px);display:flex;flex-direction:column;gap:12px;padding:16px;background:linear-gradient(145deg,#1b2432,#181f2a);border:1px solid #46566b;border-radius:13px;box-shadow:0 20px 70px #0008;overflow:hidden;animation:enter .18s cubic-bezier(.16,1,.3,1) both}.card.leaving{animation:leave .16s ease both;pointer-events:none}.top{display:flex;align-items:center;gap:9px;flex-shrink:0}.top svg{width:20px;height:20px;flex:none;color:#83b9ff}.title{font-size:16px;font-weight:700;flex:1;margin:0}.close{background:transparent;border:0;color:#a8b4c5;font-size:22px;padding:0 7px;line-height:1}.tools{display:flex;gap:7px;flex-shrink:0}.tools input{flex:1;min-width:0;background:#141c27}.tools button{white-space:nowrap}.content{min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#50647d transparent;display:flex;flex-direction:column;gap:8px}.group{border:1px solid #384558;border-radius:9px;background:#1a222e;overflow:hidden;flex-shrink:0}.group summary{list-style:none;padding:10px 12px;cursor:pointer;background:#222d3c;display:flex;align-items:center;gap:7px;font-weight:650;transition:background .16s,color .16s}.group summary::-webkit-details-marker{display:none}.group summary:hover{background:#30445c;color:#b8d7ff}.arrow{color:#83b9ff;display:inline-block;transition:transform .18s}.group[open] .arrow{transform:rotate(90deg)}.group[open] .rows{animation:enter .18s ease both}.count{margin-left:auto;color:#aab8ca;font-size:11px;font-weight:400}.rows{padding:0 10px}.setting{display:grid;grid-template-columns:minmax(0,1fr) minmax(85px,148px) auto;align-items:center;gap:8px;padding:10px 2px;border-top:1px solid #344154}.setting:first-child{border-top:0}.setting label{font-weight:600;overflow-wrap:anywhere}.description{display:block;color:#aab8ca;font-size:11px;line-height:1.4;margin-top:3px;overflow-wrap:anywhere}.scope{display:block;color:#7f9bbb;font-size:10px;margin-top:3px}.setting input:not([type=checkbox]),.setting select{width:100%;min-width:0;background:#141c27}.setting input[type=checkbox]{justify-self:end;width:18px;height:18px;accent-color:#83b9ff}.setting .reset{font-size:16px;padding:3px 6px;background:transparent}.setting .reset:hover{color:#9ac9ff}.setting.dirty{background:#26364b66}[hidden]{display:none!important}.swatches{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:5px}.swatch{width:23px;height:23px;padding:0;border-radius:50%;background:var(--swatch);border:2px solid transparent}.swatch:hover:not(:disabled){background:var(--swatch);border-color:#fff;transform:translateY(-2px)}.swatch[aria-pressed=true]{border-color:#fff;box-shadow:0 0 0 2px var(--swatch)}.footer{display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex-shrink:0}.footer .status{color:#aab8ca;font-size:11px;flex:1;min-width:100px;overflow-wrap:anywhere}.footer .status.error{color:#ffb5a0}.primary{background:#e8eef6;color:#111923;border-color:#e8eef6;font-weight:650}.primary:hover:not(:disabled){background:#b8d7ff;color:#111923}.muted{color:#aab8ca;font-size:11px;line-height:1.45}.shortcut{display:flex;align-items:center;gap:8px;justify-content:space-between;padding:9px 2px;border-top:1px solid #344154}.shortcut code{font-size:11px;color:#9ac9ff}.standalone{top:8px!important;left:50%!important;transform:translateX(-50%);animation:none!important}.empty{padding:12px;color:#aab8ca}.empty[hidden]{display:none}@keyframes enter{from{opacity:0;translate:0 6px}to{opacity:1;translate:0 0}}@keyframes leave{to{opacity:0;translate:0 -5px}}@media(max-width:410px){.card{padding:10px;gap:8px}.setting{grid-template-columns:minmax(0,1fr) 100px auto;gap:5px}.tools button{padding:5px}.shortcut{flex-wrap:wrap}}@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}';
 shadow.appendChild(css);document.body.appendChild(host);
 const node=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=String(text);return el;};
 let instance=null,card=null,anchor=null,timer=0,closing=false,pending=new Map(),expanded=new Map(),query='',busy=false;
 let content,search,all,apply,status,rows=[],groups=[],currentState=null;
 const colors={blue:'#5aa2ff',violet:'#a78bfa',green:'#67d6a0',orange:'#fb923c',pink:'#f472b6',neutral:'#cbd5e1'};
 const colorNames={blue:'Bleu',violet:'Violet',green:'Vert',orange:'Orange',pink:'Rose',neutral:'Gris'};
 function position(){if(!card||standalone)return;const w=Math.min(620,Math.max(1,innerWidth-16)),h=card.offsetHeight||Math.max(1,innerHeight-16),cx=anchor?(anchor.left+anchor.right)/2:innerWidth/2;card.style.left=Math.max(8,Math.min(innerWidth-w-8,cx-w/2))+'px';const above=anchor?anchor.panelTop-8:innerHeight/2;card.style.top=Math.max(8,Math.min(innerHeight-h-8,above-h))+'px';}
 function finish(){clearTimeout(timer);timer=0;host.style.display='none';card?.remove();card=null;instance=null;closing=false;pending.clear();busy=false;query='';}
 function hide(emit){if(!instance||closing)return;closing=true;const id=instance;card?.classList.add('leaving');if(emit)send('close',id);clearTimeout(timer);timer=setTimeout(()=>{if(instance===id)finish();},window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:160);}
 function updateStatus(){if(!status)return;apply.disabled=busy||!pending.size||!currentState.trusted;status.textContent=busy?'Enregistrement…':pending.size?pending.size+' modification(s) à appliquer':currentState.message||(!currentState.trusted?'Workspace non approuvé : lecture seule.':'Les réglages sont enregistrés dans VS Code.');status.classList.toggle('error',!!currentState.error&&!pending.size);}
 function record(item,value,reset=false){if(busy||!currentState.trusted)return;if(!reset&&Object.is(value,item.value))pending.delete(item.key);else pending.set(item.key,reset?{key:item.key,reset:true}:{key:item.key,value});const entry=rows.find(r=>r.key===item.key);if(entry)entry.el.classList.toggle('dirty',pending.has(item.key));updateStatus();}
 function filter(){const q=query.trim().toLowerCase();for(const g of groups){let n=0;for(const r of g.rows){const show=!q||r.text.includes(q)||g.name.toLowerCase().includes(q);r.el.hidden=!show;if(show)n++;}g.el.hidden=!n;g.el.open=q?!!n:!!expanded.get(g.name);g.count.textContent=n+' réglage'+(n>1?'s':'');}all.textContent=groups.every(g=>g.el.open)?'Tout replier':'Tout déplier';all.disabled=!!q;position();}
 function render(s){
  currentState=s;pending.clear();busy=false;content.replaceChildren();rows=[];groups=[];
  for(const [index,g] of s.groups.entries()){
   if(!expanded.has(g.name))expanded.set(g.name,index===0);
   const detail=node('details','group'),summary=node('summary'),count=node('span','count'),list=node('div','rows');summary.append(node('span','arrow','›'),node('span','',g.name),count);detail.append(summary,list);content.appendChild(detail);
   const group={name:g.name,el:detail,count,rows:[]};groups.push(group);
   summary.onclick=e=>{if(!e.isTrusted||query.trim()){e.preventDefault();return;}e.preventDefault();expanded.set(g.name,!detail.open);filter();};
   for(const item of g.items){
    const row=node('div','setting'),copy=node('div'),label=node('label','',item.label),desc=node('span','description',item.description),scope=node('span','scope',item.scope),reset=node('button','reset','↶');
    reset.type='button';reset.title='Rétablir la valeur héritée / par défaut de '+item.label;reset.setAttribute('aria-label',reset.title);reset.disabled=!s.trusted;
    copy.append(label,desc,scope);let control,setValue;
    if(item.key==='appearanceAccent'){
     control=node('div','swatches');control.setAttribute('role','group');control.setAttribute('aria-label',item.label);
     for(const [key,color] of Object.entries(colors)){const b=node('button','swatch');b.type='button';b.style.setProperty('--swatch',color);b.title=colorNames[key];b.setAttribute('aria-label',colorNames[key]);b.dataset.value=key;b.disabled=!s.trusted;b.onclick=e=>{if(e.isTrusted){setValue(key);record(item,key);}};control.appendChild(b);}
     setValue=v=>{for(const b of control.children)b.setAttribute('aria-pressed',String(b.dataset.value===v));};
    }else if(Array.isArray(item.enum)){
     control=node('select');for(const v of item.enum){const o=node('option','',String(v));o.value=String(v);control.appendChild(o);}
     setValue=v=>control.value=String(v);control.onchange=()=>record(item,item.type==='integer'||item.type==='number'?Number(control.value):control.value);
    }else{
     control=node('input');control.type=item.type==='boolean'?'checkbox':item.type==='number'||item.type==='integer'?'number':'text';
     if(item.min!==undefined)control.min=String(item.min);if(item.max!==undefined)control.max=String(item.max);if(control.type==='number')control.step=item.type==='integer'?'1':item.key==='panelOpacity'?'0.01':'1';
     control.spellcheck=false;control.autocomplete='off';setValue=v=>{if(control.type==='checkbox')control.checked=!!v;else control.value=String(v??'');};
     control.oninput=()=>{if(control.type==='checkbox')record(item,control.checked);else if(control.type==='number'){if(control.value!==''&&control.checkValidity())record(item,Number(control.value));else{pending.delete(item.key);updateStatus();}}else record(item,control.value);};
    }
    control.id='setting-'+item.key;label.htmlFor=control.id;control.setAttribute('aria-label',item.label);if('disabled' in control)control.disabled=!s.trusted;setValue(item.value);
    reset.onclick=e=>{if(!e.isTrusted||busy)return;setValue(item.default);record(item,undefined,true);};
    row.append(copy,control,reset);list.appendChild(row);const entry={key:item.key,el:row,text:(item.label+' '+item.key+' '+item.description).toLowerCase()};group.rows.push(entry);rows.push(entry);
   }
  }
  const shortcuts=node('details','group'),head=node('summary'),count=node('span','count'),list=node('div','rows');head.append(node('span','arrow','›'),node('span','','Raccourcis clavier'),count);shortcuts.append(head,list);content.appendChild(shortcuts);if(!expanded.has('Raccourcis clavier'))expanded.set('Raccourcis clavier',false);
  const sg={name:'Raccourcis clavier',el:shortcuts,count,rows:[]};groups.push(sg);head.onclick=e=>{e.preventDefault();if(e.isTrusted&&!query.trim()){expanded.set(sg.name,!shortcuts.open);filter();}};
  for(const [name,keys,command] of s.shortcuts||[]){const r=node('div','shortcut');r.append(node('span','',name),node('code','',keys));if(command){const b=node('button','','Modifier');b.type='button';b.onclick=e=>{if(e.isTrusted)send('shortcut',instance,command);};r.appendChild(b);}else r.appendChild(node('span','muted','Dans l’aperçu'));list.appendChild(r);sg.rows.push({el:r,text:(name+' '+keys).toLowerCase()});}
  const note=node('div','muted','Les modifications visuelles s’appliquent après enregistrement et actualisation de l’aperçu. Les tailles déjà mémorisées peuvent rester prioritaires. Pour le serveur PHP et le port, ferme puis rouvre l’aperçu.');content.appendChild(note);filter();updateStatus();
 }
 function create(){
  card=node('section','card'+(standalone?' standalone':''));card.setAttribute('role','dialog');card.setAttribute('aria-label','Paramètres de VWB');
  const top=node('div','top'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS('http://www.w3.org/2000/svg','path');for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);path.setAttribute('d','M4 6h16M4 12h16M4 18h16M9 3v6M15 9v6M8 15v6');svg.appendChild(path);
  const close=node('button','close','×');close.type='button';close.setAttribute('aria-label','Fermer');close.onclick=e=>{if(e.isTrusted)hide(true);};top.append(svg,node('h1','title','Paramètres de VWB'),close);
  const tools=node('div','tools');search=node('input');search.type='search';search.placeholder='Rechercher un réglage…';search.setAttribute('aria-label','Rechercher un réglage');search.oninput=()=>{query=search.value;filter();};all=node('button','','Tout déplier');all.type='button';all.onclick=e=>{if(!e.isTrusted)return;const open=groups.some(g=>!g.el.open);for(const g of groups)expanded.set(g.name,open);filter();};tools.append(search,all);
  content=node('div','content');const footer=node('div','footer');status=node('span','status');status.setAttribute('role','status');const native=node('button','','VS Code');native.type='button';native.title='Ouvrir les paramètres natifs de VS Code';native.onclick=e=>{if(e.isTrusted)send('native',instance);};apply=node('button','primary','Appliquer');apply.type='button';apply.onclick=e=>{if(!e.isTrusted||busy||!pending.size)return;busy=true;updateStatus();send('apply',instance,[...pending.values()]);};footer.append(status,native,apply);card.append(top,tools,content,footer);shadow.appendChild(card);host.style.display='block';
  card.addEventListener('keydown',e=>{if(e.isTrusted&&e.key==='Escape'){e.preventDefault();hide(true);}});position();
 }
 window.addEventListener('resize',position,{passive:true});
 return {receive(m){if(!m||typeof m.instance!=='string')return;if(!m.open){if(m.instance===instance)hide(false);return;}if(!m.state||!Array.isArray(m.state.groups))return;if(m.instance!==instance){finish();instance=m.instance;anchor=m.anchor;create();}if(!closing)render(m.state);},dismiss(){hide(true);}};
}
module.exports={register,mountSettingsCenter,schemaFrom,validate,settingsGroups};
