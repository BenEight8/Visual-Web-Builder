'use strict';
const crypto=require('node:crypto');
const PREFIX='visualWebBuilderDev.';
const HIDDEN_SETTINGS=new Set(['appearanceRadius','panelOpacity','panelWidth','panelHeight']);
const GROUPS=[
 ['Apparence',['appearanceAccent']],
 ['Interface et catégories CSS',['rememberPanelSize','showHints','tooltipDelay','cssCategoryHoldDelay','cssCategoryArmDuration']],
 ['Inspection et édition',['showSourceBadge','enableWheelAdjust','textEditOnDoubleClick','highlightSourceChanges']],
 ['Aperçu et restauration',['openPreviewBeside','restoreWebviewsOnReload','restoreFreshPreviewsOnReload','clearDevToolsConsoleOnReload']],
 ['PHP, Docker et serveur',['phpAutoDocker','phpExecutable','phpDocumentRoot','phpExistingServerUrl','port']],
 ['Avancé',['macNativeHoverExit']]
];
const LABELS={appearanceAccent:'Couleur principale',appearanceRadius:'Arrondis du panneau',panelOpacity:'Opacité du panneau',panelWidth:'Largeur maximale',panelHeight:'Hauteur initiale',rememberPanelSize:'Mémoriser la hauteur',showHints:'Descriptions sous les champs',tooltipDelay:'Délai des infobulles (ms)',cssCategoryHoldDelay:'Maintien de sécurité (ms)',cssCategoryArmDuration:'Animation circulaire (ms)',showSourceBadge:'Badge source',enableWheelAdjust:'Roulette sur les champs numériques',textEditOnDoubleClick:'Édition texte au double-clic',highlightSourceChanges:'Surligner le code modifié',openPreviewBeside:'Ouvrir l’aperçu à droite',restoreFreshPreviewsOnReload:'Recréer les aperçus (secours)',restoreWebviewsOnReload:'Restaurer les fenêtres et onglets VWB / DM',clearDevToolsConsoleOnReload:'Effacer la console au rechargement',phpAutoDocker:'Détection automatique Docker Compose',phpExecutable:'Exécutable PHP',phpDocumentRoot:'Racine web PHP',phpExistingServerUrl:'URL du serveur PHP local',port:'Port de prévisualisation',macNativeHoverExit:'Détection native des sorties de survol (macOS)'};
const SHORTCUTS=[['Ouvrir VWB','Ctrl / Cmd + Alt + B','visualWebBuilderDev.openPreview'],['DevTools Chromium','Ctrl / Cmd + Alt + Maj + D','visualWebBuilderDev.openNativeDevTools'],['Recharger la page','Ctrl / Cmd + R',null],['Annuler','Ctrl / Cmd + Z',null],['Rétablir','Ctrl / Cmd + Maj + Z',null]];
function schemaFrom(pkg){const configurations=Array.isArray(pkg?.contributes?.configuration)?pkg.contributes.configuration:[pkg?.contributes?.configuration];const out={};for(const c of configurations)for(const [key,value] of Object.entries(c?.properties||{}))if(key.startsWith(PREFIX))out[key.slice(PREFIX.length)]=value;return out;}
function validate(key,value,schema){
 const d=Object.hasOwn(schema,key)?schema[key]:null;if(!d)return false;
 if(d.enum&&!d.enum.includes(value))return false;
 if(d.type==='boolean')return typeof value==='boolean';
 if(d.type==='number'||d.type==='integer')return typeof value==='number'&&Number.isFinite(value)&&(d.type!=='integer'||Number.isInteger(value))&&(d.minimum===undefined||value>=d.minimum)&&(d.maximum===undefined||value<=d.maximum);
 if(d.type!=='string'||typeof value!=='string'||value.length>4096||/[\x00-\x1f\x7f]/.test(value))return false;
 if(key==='appearanceAccent')return /^(?:blue|violet|green|orange|pink|neutral|#[0-9a-f]{6})$/i.test(value)&&(/^[#]/.test(value)||['blue','violet','green','orange','pink','neutral'].includes(value));
 if(key==='phpExistingServerUrl'&&value.trim()){try{const u=new URL(value);return u.protocol==='http:'&&['127.0.0.1','localhost'].includes(u.hostname)&&!u.username&&!u.password&&u.pathname==='/'&&!u.search&&!u.hash;}catch(_){return false;}}
 return true;
}
function settingsGroups(schema){
 const used=new Set(),groups=GROUPS.map(([name,keys])=>({name,keys:keys.filter(k=>Object.hasOwn(schema,k)).map(k=>(used.add(k),k))}));
 const other=Object.keys(schema).filter(k=>!used.has(k)&&!HIDDEN_SETTINGS.has(k));if(other.length)groups.push({name:'Autres réglages',keys:other});return groups;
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
  }catch(_){if(changed.length)try{await onChange?.(changed);}catch(_){}publish(s,'Enregistrement incomplet ('+changed.length+' réglage(s) appliqué(s)). Vérifiez les valeurs puis réessayez.',true);}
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
 ':host{font:13px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#e9edf4;color-scheme:dark}*{box-sizing:border-box;user-select:none;-webkit-user-select:none}input:not([type=checkbox]),textarea{user-select:text;-webkit-user-select:text}button,input,select{font:inherit}button{cursor:pointer}button,input,select{border-radius:7px;padding:7px 9px}button{color:#f5f7fa;background:#1d2127;border:1px solid #3b424d}input,select{color:#e9edf4;background:#222d3c;border:1px solid #46566b}button{transition:background .16s,border-color .16s,transform .12s}button:hover:not(:disabled){background:#262c34;border-color:#3b424d}button:active:not(:disabled){transform:none}button:disabled,input:disabled,select:disabled{opacity:.55;cursor:default}button:focus-visible,input:focus-visible,select:focus-visible,summary:focus-visible{outline:2px solid #83b9ff;outline-offset:1px}.card{position:absolute;pointer-events:auto;width:min(620px,calc(100% - 16px));max-height:calc(100% - 16px);display:flex;flex-direction:column;gap:12px;padding:16px;background:linear-gradient(145deg,#1b2432,#181f2a);border:1px solid #46566b;border-radius:13px;box-shadow:0 20px 70px #0008;overflow:hidden;animation:enter .18s cubic-bezier(.16,1,.3,1) both}.card.leaving{animation:leave .16s ease both;pointer-events:none}.top{display:flex;align-items:center;gap:9px;flex-shrink:0}.top svg{width:20px;height:20px;flex:none;color:#83b9ff}.title{font-size:16px;font-weight:700;flex:1;margin:0}.close{background:transparent;border:0;color:#a8b4c5;font-size:22px;padding:0 7px;line-height:1}.tools{display:flex;gap:7px;flex-shrink:0}.tools input{flex:1;min-width:0;background:#141c27}.tools button{white-space:nowrap}.content{min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#50647d transparent;display:flex;flex-direction:column;gap:8px}.group{border:1px solid #384558;border-radius:9px;background:#1a222e;overflow:hidden;flex-shrink:0}.group summary{list-style:none;padding:10px 12px;cursor:pointer;background:#222d3c;display:flex;align-items:center;gap:7px;font-weight:650;transition:background .16s,color .16s}.group summary::-webkit-details-marker{display:none}.group summary:hover{background:#30445c;color:#b8d7ff}.arrow{color:#83b9ff;display:inline-block;transition:transform .18s}.group[open] .arrow{transform:rotate(90deg)}.group[open] .rows{animation:enter .18s ease both}.count{margin-left:auto;color:#aab8ca;font-size:11px;font-weight:400}.rows{padding:0 10px}.setting{display:grid;grid-template-columns:minmax(0,1fr) minmax(85px,148px) auto;align-items:center;gap:8px;padding:10px 2px;border-top:1px solid #344154}.setting:first-child{border-top:0}.setting label{font-weight:600;overflow-wrap:anywhere}.description{display:block;color:#aab8ca;font-size:11px;line-height:1.4;margin-top:3px;overflow-wrap:anywhere}.scope{display:block;color:#7f9bbb;font-size:10px;margin-top:3px}.setting input:not([type=checkbox]),.setting select{width:100%;min-width:0;background:#141c27}.setting input[type=checkbox]{justify-self:end;width:18px;height:18px;accent-color:#83b9ff}.setting .reset{font-size:16px;padding:3px 6px;background:transparent}.setting .reset:hover{color:#f5f7fa}.setting.dirty{background:#26364b66}[hidden]{display:none!important}.swatches{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:5px}.swatch{width:23px;height:23px;padding:0;border-radius:50%;background:var(--swatch);border:2px solid transparent}.swatch:hover:not(:disabled){background:var(--swatch);border-color:#fff}.swatch[aria-pressed=true]{border-color:#fff;box-shadow:0 0 0 2px var(--swatch)}.footer{display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex-shrink:0}.footer .status{color:#aab8ca;font-size:11px;flex:1;min-width:100px;overflow-wrap:anywhere}.footer .status.error{color:#ffb5a0}.primary{background:#e8eef6;color:#111923;border-color:#e8eef6;font-weight:650}.primary:hover:not(:disabled){background:#d5dbe3;color:#111923}.muted{color:#aab8ca;font-size:11px;line-height:1.45}.shortcut{display:flex;align-items:center;gap:8px;justify-content:space-between;padding:9px 2px;border-top:1px solid #344154}.shortcut code{font-size:11px;color:#9ac9ff}.standalone{top:8px!important;left:50%!important;transform:translateX(-50%);animation:none!important}.empty{padding:12px;color:#aab8ca}.empty[hidden]{display:none}@keyframes enter{from{opacity:0;translate:0 6px}to{opacity:1;translate:0 0}}@keyframes leave{to{opacity:0;translate:0 -5px}}@media(max-width:410px){.card{padding:10px;gap:8px}.setting{grid-template-columns:minmax(0,1fr) 100px auto;gap:5px}.tools button{padding:5px}.shortcut{flex-wrap:wrap}}@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}';
 css.textContent+=' .card{width:min(580px,calc(100% - 16px));height:min(430px,calc(100% - 16px));gap:9px;padding:12px}.tabbar{display:flex;flex:0 0 auto;overflow-x:auto;overflow-y:hidden;scrollbar-width:thin;scrollbar-color:#50647d transparent;gap:4px;padding:2px 2px 5px;border-bottom:1px solid #384558}.tabbar button{flex:0 0 auto;padding:7px 10px;border-color:transparent;background:transparent;color:#aab8ca;white-space:nowrap;position:relative}.tabbar button:hover{color:#f5f7fa;background:#262c34;border-color:transparent}.tabbar button[aria-selected=true]{color:#f5f7fa;background:#262c34;border-color:#3b424d}.tabbar button[aria-selected=true]::after{content:"";position:absolute;bottom:0;left:8px;right:8px;height:2px;background:#83b9ff;border-radius:2px}.content{flex:1 1 0;min-height:0;overflow:auto;overflow-x:hidden}.tab-panel{min-width:0;padding:0 3px}.tab-panel.in-right{animation:tabRight .2s cubic-bezier(.16,1,.3,1) both}.tab-panel.in-left{animation:tabLeft .2s cubic-bezier(.16,1,.3,1) both}@keyframes tabRight{from{opacity:0;transform:translateX(16px)}to{opacity:1;transform:translateX(0)}}@keyframes tabLeft{from{opacity:0;transform:translateX(-16px)}to{opacity:1;transform:translateX(0)}}.footer{border-top:1px solid #384558;padding-top:8px}.tab-panel .muted{margin:8px 0}.setting{padding:9px 2px}.tools{margin:0}.standalone{height:min(540px,calc(100% - 16px))}@media(max-height:300px){.card{padding:7px;gap:4px}.tools input,.tabbar button{padding:4px 7px}.footer{padding-top:4px}.footer button{padding:4px 7px}.title{font-size:14px}}@media(prefers-reduced-motion:reduce){.tab-panel{animation:none!important}}';
 css.textContent+=' .card{background:rgba(18,21,26,.98);border-color:#46505d;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}.setting:has(.custom-colors){grid-template-columns:minmax(0,1fr) minmax(110px,180px) auto}.custom-colors{display:flex;align-items:center;gap:6px;flex:0 0 100%;margin-top:5px}.custom-colors input[type=color]{width:32px!important;height:28px;padding:2px;cursor:pointer;flex:none}.custom-colors .custom-hex{font:11px ui-monospace,monospace;text-transform:uppercase;min-width:0;flex:1}.discard-wrap{position:relative;display:inline-flex}.discard-tip{position:absolute;bottom:calc(100% + 8px);right:0;width:max-content;max-width:230px;padding:8px 10px;border:1px solid #526d90;border-radius:9px;background:linear-gradient(155deg,rgba(31,43,60,.985),rgba(15,22,33,.985));color:#ebf5ff;box-shadow:0 13px 38px #0008;font:500 11px/1.4 system-ui;pointer-events:none;opacity:0;visibility:hidden;transform:translateY(5px) scale(.98);transition:opacity .17s ease,transform .17s ease,visibility .17s}.discard-wrap:hover .discard-tip,.discard-wrap:focus-within .discard-tip{opacity:1;visibility:visible;transform:translateY(0) scale(1)}@media(prefers-reduced-motion:reduce){.discard-tip{transition:none!important}}';
 css.textContent+=' .card{padding-bottom:22px}.footer{padding-top:13px}.footer button{padding:9px 11px}.footer button:active,.card button:active:not(:disabled){transform:none!important}.footer-tip{position:absolute;z-index:10;pointer-events:none;display:block;width:max-content;max-width:min(330px,calc(100vw - 18px));padding:9px 11px;border-radius:9px;border:1px solid #526d90;background:linear-gradient(155deg,rgba(31,43,60,.985),rgba(15,22,33,.985));color:#ebf5ff;box-shadow:0 13px 38px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.07);font:500 11px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;white-space:normal;overflow-wrap:anywhere;opacity:0;visibility:hidden;transform:translateY(5px) scale(.98);transition:opacity .17s ease,transform .17s ease,visibility .17s;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}.footer-tip.show{opacity:1;visibility:visible;transform:translateY(0) scale(1)}.footer-tip-wrap{display:inline-flex}@media(max-height:350px){.card{padding-bottom:15px}.footer{padding-top:7px}.footer button{padding:5px 8px}}@media(prefers-reduced-motion:reduce){.footer-tip{transition:none!important}}';
 shadow.appendChild(css);document.body.appendChild(host);
 const node=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=String(text);return el;};
 let instance=null,card=null,anchor=null,timer=0,closing=false,pending=new Map(),activeName='Apparence',query='',busy=false;
 let content,search,tabs,empty,apply,discard,status,footerTip,tipTarget=null,rows=[],groups=[],currentState=null;
 const colors={blue:'#5aa2ff',violet:'#a78bfa',green:'#67d6a0',orange:'#fb923c',pink:'#f472b6',neutral:'#cbd5e1'};
 const colorNames={blue:'Bleu',violet:'Violet',green:'Vert',orange:'Orange',pink:'Rose',neutral:'Gris'};
 function position(){if(!card||standalone)return;
  const vv=window.visualViewport,pad=8,vl=(vv?vv.offsetLeft:0)+pad,vt=(vv?vv.offsetTop:0)+pad,vr=Math.min(innerWidth,document.documentElement.clientWidth||innerWidth,vv?vv.offsetLeft+vv.width:innerWidth)-pad,vb=Math.min(innerHeight,document.documentElement.clientHeight||innerHeight,vv?vv.offsetTop+vv.height:innerHeight)-pad,vw=Math.max(1,vr-vl),vh=Math.max(1,vb-vt),w=Math.min(580,vw),h=Math.min(430,vh);
  const cx=anchor?(anchor.left+anchor.right)/2:vl+vw/2,edge=anchor?Math.max(vt,Math.min(anchor.top,anchor.panelTop,vb)):vb,bottom=anchor?Math.max(vt,Math.min(anchor.panelBottom,vb)):vt;
  const above=edge-vt-8,below=vb-bottom-8;
  const y=anchor?(above>=h?edge-h-8:below>=h?bottom+8:Math.max(vt,Math.min(vb-h,edge-h-8))):vt+(vh-h)/2;
  card.style.width=w+'px';card.style.height=h+'px';card.style.maxHeight=h+'px';card.style.left=Math.max(vl,Math.min(vr-w,cx-w/2))+'px';card.style.top=y+'px';
  card.style.overflowY=h<240?'auto':'hidden';if(content){content.style.minHeight=h<240?'72px':'0';}
 }
 function finish(){footerTip?.remove();footerTip=null;tipTarget=null;clearTimeout(timer);timer=0;host.style.display='none';card?.remove();card=null;instance=null;closing=false;pending.clear();busy=false;query='';}
 function hide(emit){if(!instance||closing)return;footerTip?.classList.remove('show');closing=true;const id=instance;card?.classList.add('leaving');if(emit)send('close',id);clearTimeout(timer);timer=setTimeout(()=>{if(instance===id)finish();},window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?0:160);}
 function updateStatus(){if(!status)return;apply.disabled=busy||!pending.size||!currentState.trusted;discard.disabled=busy||!pending.size;status.textContent=busy?'Enregistrement…':pending.size?pending.size+' modification(s) à appliquer':currentState.message||(!currentState.trusted?'Workspace non approuvé : lecture seule.':'Les réglages sont enregistrés dans VS Code.');status.classList.toggle('error',!!currentState.error&&!pending.size);}
 function record(item,value,reset=false){if(busy||!currentState.trusted)return;if(Object.is(reset?item.default:value,item.value))pending.delete(item.key);else pending.set(item.key,reset?{key:item.key,reset:true}:{key:item.key,value});const entry=rows.find(r=>r.key===item.key);if(entry)entry.el.classList.toggle('dirty',pending.has(item.key));updateStatus();}
 function normalize(v){return String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();}
 function activate(name,animate=true,focus=false){
  const next=groups.findIndex(g=>g.name===name&&!g.tab.hidden),prev=groups.findIndex(g=>g.name===activeName);if(next<0)return;
  activeName=name;for(const [i,g] of groups.entries()){const on=i===next;g.el.hidden=!on;g.tab.setAttribute('aria-selected',String(on));g.tab.tabIndex=on?0:-1;g.el.classList.remove('in-left','in-right');if(on&&animate&&next!==prev){void g.el.offsetWidth;g.el.classList.add(next>prev?'in-right':'in-left');}}
  content.scrollTop=0;groups[next].tab.scrollIntoView?.({block:'nearest',inline:'nearest',behavior:'auto'});if(focus)groups[next].tab.focus();empty.hidden=true;
 }
 function filter(){const q=normalize(query.trim());for(const g of groups){let n=0;for(const r of g.rows){const show=!q||normalize(r.text).includes(q)||normalize(g.name).includes(q);r.el.hidden=!show;if(show)n++;}g.tab.hidden=!n;g.tab.title=g.name+' · '+n+' réglage(s)';}
  const visible=groups.filter(g=>!g.tab.hidden);if(visible.length)activate(visible.some(g=>g.name===activeName)?activeName:visible[0].name,false);else{for(const g of groups)g.el.hidden=true;empty.hidden=false;}position();
 }
 function addGroup(name,shortName,index){
  const tab=node('button','tab',shortName),panel=node('section','tab-panel'),list=node('div','rows');tab.type='button';tab.id='vwb-settings-tab-'+index;panel.id='vwb-settings-pane-'+index;tab.setAttribute('role','tab');tab.setAttribute('aria-controls',panel.id);panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',tab.id);panel.hidden=true;panel.appendChild(list);tabs.appendChild(tab);content.appendChild(panel);
  const g={name,el:panel,tab,rows:[]};groups.push(g);tab.onclick=e=>{if(e.isTrusted)activate(name,true);};tab.onkeydown=e=>{if(!e.isTrusted)return;const visible=groups.filter(x=>!x.tab.hidden),i=visible.indexOf(g);let target;if(e.key==='ArrowRight')target=visible[(i+1)%visible.length];else if(e.key==='ArrowLeft')target=visible[(i+visible.length-1)%visible.length];else if(e.key==='Home')target=visible[0];else if(e.key==='End')target=visible.at(-1);if(target){e.preventDefault();activate(target.name,true,true);}};return {g,list};
 }
 function render(s){
  currentState=s;pending.clear();busy=false;content.replaceChildren();tabs.replaceChildren();rows=[];groups=[];
  for(const [index,g] of s.groups.entries()){
   const shortNames=['Apparence','Interface','Édition','Aperçu','PHP / Docker','Avancé'];
   const {g:group,list}=addGroup(g.name,shortNames[index]||g.name,index);
   for(const item of g.items){
    const row=node('div','setting'),copy=node('div'),label=node('label','',item.label),desc=node('span','description',item.description),scope=node('span','scope',item.scope),reset=node('button','reset','↶');
    reset.type='button';reset.title='Rétablir la valeur héritée / par défaut de '+item.label;reset.setAttribute('aria-label',reset.title);reset.disabled=!s.trusted;
    copy.append(label,desc,scope);let control,setValue;
    if(item.key==='appearanceAccent'){
     control=node('div','swatches');control.setAttribute('role','group');control.setAttribute('aria-label',item.label);
     for(const [key,color] of Object.entries(colors)){const b=node('button','swatch');b.type='button';b.style.setProperty('--swatch',color);b.title=colorNames[key];b.setAttribute('aria-label',colorNames[key]);b.dataset.value=key;b.disabled=!s.trusted;b.onclick=e=>{if(e.isTrusted){setValue(key);record(item,key);}};control.appendChild(b);}
          const custom=node('input','custom-color');custom.type='color';custom.title='Choisir une couleur personnalisée';custom.setAttribute('aria-label','Couleur personnalisée');custom.disabled=!s.trusted;
     const hex=node('input','custom-hex');hex.type='text';hex.maxLength=7;hex.placeholder='#RRGGBB';hex.setAttribute('aria-label','Couleur hexadécimale');hex.disabled=!s.trusted;hex.spellcheck=false;
     const extra=node('div','custom-colors');extra.append(custom,hex);control.appendChild(extra);
     setValue=v=>{for(const b of control.children)if(b.dataset.value)b.setAttribute('aria-pressed',String(b.dataset.value===v));const value=colors[v]||(/^#[0-9a-f]{6}$/i.test(v)?v:colors.blue);custom.value=value;hex.value=value.toUpperCase();};
     custom.oninput=()=>{setValue(custom.value);record(item,custom.value);};
     hex.oninput=()=>{if(/^#[0-9a-f]{6}$/i.test(hex.value)){const value=hex.value.toLowerCase();custom.value=value;for(const b of control.children)if(b.dataset.value)b.setAttribute('aria-pressed','false');record(item,value);}else{pending.delete(item.key);updateStatus();}};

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
  const {g:sg,list}=addGroup('Raccourcis clavier','Raccourcis',groups.length);
  for(const [name,keys,command] of s.shortcuts||[]){const r=node('div','shortcut');r.append(node('span','',name),node('code','',keys));if(command){const b=node('button','','Modifier');b.type='button';b.onclick=e=>{if(e.isTrusted)send('shortcut',instance,command);};r.appendChild(b);}else r.appendChild(node('span','muted','Dans l’aperçu'));list.appendChild(r);sg.rows.push({el:r,text:(name+' '+keys).toLowerCase()});}
  const note=node('div','muted','Les modifications visuelles s’appliquent après enregistrement et actualisation de l’aperçu. Les tailles déjà mémorisées peuvent rester prioritaires. Pour le serveur PHP et le port, ferme puis rouvre l’aperçu.');for(const g of groups){const copy=node('div','muted',note.textContent);g.el.appendChild(copy);}empty=node('p','empty','Aucun réglage ne correspond à la recherche.');empty.hidden=true;content.appendChild(empty);filter();updateStatus();
 }
 function wrapFooterTip(button,message){
  const wrap=node('span','footer-tip-wrap');wrap.appendChild(button);button.removeAttribute('title');button.setAttribute('aria-description',message);
  function showTip(){if(!footerTip||closing)return;tipTarget=wrap;footerTip.textContent=message;const r=wrap.getBoundingClientRect();const w=footerTip.offsetWidth||160,h=footerTip.offsetHeight||34;footerTip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+(r.width-w)/2))+'px';footerTip.style.top=Math.max(8,r.top-h-8)+'px';footerTip.classList.add('show');}
  function hideTip(){if(tipTarget===wrap){tipTarget=null;footerTip?.classList.remove('show');}}
  wrap.addEventListener('pointerenter',showTip);wrap.addEventListener('pointerleave',hideTip);wrap.addEventListener('focusin',showTip);wrap.addEventListener('focusout',hideTip);wrap.addEventListener('pointerdown',hideTip);return wrap;
 }
 function create(){
  card=node('section','card'+(standalone?' standalone':''));card.setAttribute('role','dialog');card.setAttribute('aria-label','Paramètres de VWB');
  const top=node('div','top'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS('http://www.w3.org/2000/svg','path');for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true'}))svg.setAttribute(k,v);path.setAttribute('d','M4 6h16M4 12h16M4 18h16M9 3v6M15 9v6M8 15v6');svg.appendChild(path);
  const close=node('button','close','×');close.type='button';close.setAttribute('aria-label','Fermer');close.onclick=e=>{if(e.isTrusted)hide(true);};top.append(svg,node('h1','title','Paramètres de VWB'),close);
  const tools=node('div','tools');search=node('input');search.type='search';search.placeholder='Rechercher un réglage…';search.setAttribute('aria-label','Rechercher un réglage');search.oninput=()=>{query=search.value;filter();};tools.appendChild(search);tabs=node('div','tabbar');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Catégories de paramètres');
  content=node('div','content');const footer=node('div','footer');status=node('span','status');status.setAttribute('role','status');const native=node('button','','VS Code');native.type='button';native.title='Ouvrir les paramètres natifs de VS Code';native.onclick=e=>{if(e.isTrusted)send('native',instance);};apply=node('button','primary','Appliquer');apply.type='button';apply.onclick=e=>{if(!e.isTrusted||busy||!pending.size)return;busy=true;updateStatus();send('apply',instance,[...pending.values()]);};discard=node('button','','Annuler');discard.type='button';discard.setAttribute('aria-label','Annuler les modifications non appliquées');discard.onclick=e=>{if(e.isTrusted&&!busy&&pending.size)render(currentState);};footerTip=node('div','footer-tip');footerTip.setAttribute('role','tooltip');shadow.appendChild(footerTip);footer.append(status,wrapFooterTip(native,'Ouvrir les paramètres natifs de VS Code'),wrapFooterTip(discard,'Annuler les modifications non appliquées'),wrapFooterTip(apply,'Appliquer les modifications des paramètres'));card.append(top,tools,tabs,content,footer);shadow.appendChild(card);shadow.appendChild(footerTip);host.style.display='block';
  card.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation();});card.addEventListener('selectstart',e=>{if(!['INPUT','TEXTAREA'].includes(e.target?.tagName))e.preventDefault();});card.addEventListener('keydown',e=>{if(e.isTrusted&&e.key==='Escape'){e.preventDefault();hide(true);}});position();
 }
 window.addEventListener('resize',position,{passive:true});
 if(window.visualViewport){visualViewport.addEventListener('resize',position,{passive:true});visualViewport.addEventListener('scroll',position,{passive:true});}
 return {receive(m){if(!m||typeof m.instance!=='string')return;if(!m.open){if(m.instance===instance)hide(false);return;}if(!m.state||!Array.isArray(m.state.groups))return;if(m.instance!==instance){finish();instance=m.instance;anchor=m.anchor;create();}if(!closing)render(m.state);},dismiss(){hide(true);}};
}
module.exports={register,mountSettingsCenter,schemaFrom,validate,settingsGroups};
