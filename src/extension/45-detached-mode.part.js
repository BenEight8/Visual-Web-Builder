// Detached Mode V1: a controller Webview, never a second copy of the page.
const detachedProperties = new Set(["display","visibility","opacity","color","background-color","width","height","min-width","max-width","min-height","max-height","position","top","right","bottom","left","z-index","margin","margin-top","margin-right","margin-bottom","margin-left","padding","padding-top","padding-right","padding-bottom","padding-left","gap","row-gap","column-gap","flex-direction","flex-wrap","justify-content","align-items","align-content","flex-grow","flex-shrink","flex-basis","grid-template-columns","grid-template-rows","font-size","font-weight","font-family","line-height","text-align","letter-spacing","border-width","border-style","border-color","border-radius","box-shadow","transform","overflow","cursor"]);
const dmLayoutKeys=new Set(['__vwb_panel_width_v1','__vwb_drawer_height','__vwb_ui_opacity_v1','__vwb_ui_opacity_profile_v1','__vwb_ui_opacity_hover_v1','__vwb_fab_pos','__vwb_panel_hidden_v1','__vwb_collapsed','__vwb_url_side_position_v1','__vwb_zoom_side_position_v1','__vwb_dock_layout_preference_v1','__vwb_url_width_v2','__vwb_url_top_width_v1','__vwb_url_dock_compact_v1','__vwb_page_zoom_compact_v1','__vwb_tab','__vwb_dm_pinned']);
function dmSafeLayout(raw){const result={};for(const key of dmLayoutKeys){const v=raw?.[key];if(typeof v!=='string'||v.length>120)continue;if(key==='__vwb_ui_opacity_profile_v1'){try{const p=JSON.parse(v);if(!p||!['common','separate'].includes(p.mode)||!['common','panel','url','zoom'].every(k=>Number.isInteger(p[k])&&p[k]>=10&&p[k]<=100)||typeof p.initialized!=='boolean'||Object.keys(p).length!==6)continue;}catch(_){continue;}}else if(key==='__vwb_dock_layout_preference_v1'){if(!['1','2','3'].includes(v))continue;}else if(key.endsWith('_position_v1')){if(!['bottom','top','top-left','top-right'].includes(v))continue;}else if(key==='__vwb_tab'){if(!['Essentiel','Position','Espacement','Flex','Grid','Texte','Fond','Effets','Bordure','Transform','Listes/Table','Interaction','HTML','Avancé','Modifs','Favoris'].includes(v))continue;}else if(key==='__vwb_fab_pos'){try{const p=JSON.parse(v);if(![p.left,p.top].every(n=>Number.isFinite(n)&&n>=0&&n<=16384))continue;}catch(_){continue;}}else if(!/^\d+(?:\.\d+)?$/.test(v)||Number(v)>16384)continue;result[key]=v;}return result;}
// Keep only the default detached layout; read DEV.1's default profile for migration.
function dmLayoutKey(session){return 'visualWebBuilderDev.dmLayout.v1:'+previewFileKey(session.entryHtml);}
function dmLayoutState(session){const ctx=typeof extensionContext!=='undefined'?extensionContext:null;const fallback=ctx?.globalState?.get('visualWebBuilderDev.dmLayout',null)??ctx?.globalState?.get('visualWebBuilderDev.dmProfiles',{})?.layouts?.default??{};return dmSafeLayout(session?.entryHtml&&ctx?.workspaceState?ctx.workspaceState.get(dmLayoutKey(session),fallback):fallback);}
function dmSaveLayout(layout,session){const ctx=typeof extensionContext!=='undefined'?extensionContext:null;if(session?.entryHtml&&ctx?.workspaceState)return ctx.workspaceState.update(dmLayoutKey(session),layout);if(!ctx?.workspaceState)return ctx?.globalState?.update('visualWebBuilderDev.dmLayout',layout);}
// Restored native tabs may arrive in either order. Never open a closed preview
// just because its controller was restored; wait for its own serializer.
const pendingDmRestores=new Map();
function clearDmRestore(panel,record){
  if(pendingDmRestores.get(panel)!==record)return false;
  pendingDmRestores.delete(panel);clearTimeout(record.timer);record.dispose?.dispose?.();record.message?.dispose?.();return true;
}
function finishDmRestore(panel,record,session){
  if(!clearDmRestore(panel,record)||extensionShuttingDown)return;
  if(!session||session.disposed||session.detached||!session.restoredFromSerializer||!record.entry||previewFileKey(session.entryHtml)!==previewFileKey(record.entry)){session={id:null,entryHtml:'',panel:null,disposed:false,dmIdle:true};idleDmSessions.add(session);}
  // Reuse the native panel without revealing, moving or recreating the preview.
  void openDetachedController(session,session.dmIdle||record.native,panel,record.layout).catch(error=>{
    idleDmSessions.delete(session);
    if(session.detached?.panel===panel)releaseDmBinding(session,session.detached);
    try{panel.webview.html=restoreStatusHtml({vwbDm:record.state},'VWB DM · restauration interrompue : '+String(error?.message||error)+' — Rechargez VS Code.');}catch(_){}
  });
}
function restorePendingDmForPreview(session){for(const [panel,record] of pendingDmRestores)if(session.restoredFromSerializer&&record.entry&&previewFileKey(record.entry)===previewFileKey(session.entryHtml))finishDmRestore(panel,record,session);}
// Never create a replacement panel or schedule a delayed window open. The
// native serializer is invoked by VS Code when the original tab is visible.
async function resumePendingDmRestore(panel,record){
  const valid=()=>pendingDmRestores.get(panel)===record&&!extensionShuttingDown&&restoreWebviewsOnReload()&&vscode.workspace.isTrusted;
  if(!valid())return;
  const key=previewFileKey(record.entry);
  const ready=()=>[...previewSessions.values()].find(s=>!s.disposed&&s.restoredFromSerializer&&s.panel&&s.serverPort&&s.previewShell&&previewFileKey(s.entryHtml)===key);
  let session=ready();if(session){finishDmRestore(panel,record,session);return;}
  if(previewOpeningByFile.has(key)){
    try{await previewOpeningByFile.get(key);}catch(_){}
    if(!valid())return;session=ready();if(session){finishDmRestore(panel,record,session);return;}
  }
  if(!restorableFile(record.entry)){finishDmRestore(panel,record,null);return;}
  // Keep the exact association pending. The source serializer will reconnect
  // it; no polling, new WebviewPanel, group change or forced tab selection.
}
async function restoreDetachedPanel(panel,state){
  if(extensionShuttingDown||!restoreWebviewsOnReload()){try{panel.dispose();}catch(_){}return;}
  panel.webview.options={...panel.webview.options,enableScripts:true,localResourceRoots:[]};
  const raw=state?.vwbDm;
  if(raw?.version!==1){try{panel.dispose();}catch(_){}return;}
  const entry=restorableEntry(raw.entry),layout=dmSafeLayout(raw.layout),native=raw.native!==false;
  const saved={version:1,entry,layout,native};
  if(!vscode.workspace.isTrusted){panel.webview.html=restoreStatusHtml({vwbDm:saved},'VWB DM · espace de travail non approuvé. Approuvez-le puis rechargez VS Code.');return;}
  const record={entry,layout,native,state:saved,timer:null,dispose:null,message:null};
  pendingDmRestores.set(panel,record);
  record.dispose=panel.onDidDispose(()=>clearDmRestore(panel,record));
  record.message=panel.webview.onDidReceiveMessage(m=>{if(m?.type==='restore-idle'&&panel.active)finishDmRestore(panel,record,null);});
  if(!restorableFile(entry)){finishDmRestore(panel,record,null);return;}
  const session=entry&&[...previewSessions.values()].find(s=>!s.disposed&&s.restoredFromSerializer&&s.panel&&s.serverPort&&s.previewShell&&previewFileKey(s.entryHtml)===previewFileKey(entry));
  if(session){finishDmRestore(panel,record,session);return;}
  panel.webview.html=restoreStatusHtml({vwbDm:saved},'VWB DM · en attente de l’onglet existant '+path.basename(entry)+'… Sélectionnez cet aperçu si VS Code ne l’a pas encore chargé.',true);
  void resumePendingDmRestore(panel,record);
}
function detachedAction(message,native=false){
  if(!message||typeof message!=='object'||typeof message.document!=='string'||!/^[a-f0-9]{32}$/.test(message.document)||!Number.isSafeInteger(message.selection)||message.selection<0)return null;
  const action=message.action;
  if(!['raw-css','css','toggle','undo','redo','source','css-source','clear','parent','zoom','reload','back','forward','cancel-loading','tree','tree-close','preview-node','preview-clear','select-node','nav-to','history-list','history-jump','address','css-preview','css-preview-clear','history-reveal','html','html-body'].includes(action))return null;
  if(['cancel-loading','tree','tree-close','preview-node','preview-clear','select-node','nav-to','history-list','history-jump','address','css-preview','css-preview-clear','history-reveal','html','html-body'].includes(action)&&!native)return null;
  const result={action,document:message.document,selection:message.selection};
  if(action==='html'){const op=message.operation;if(!['setAttribute','removeAttribute','setText','setInnerHtml','renameTag','duplicate','delete'].includes(op))return null;result.operation=op;
    if(['setAttribute','removeAttribute'].includes(op)){if(typeof message.name!=='string'||! /^[a-zA-Z_:][a-zA-Z0-9_.:-]{0,127}$/.test(message.name)||/^on/i.test(message.name)||message.name.toLowerCase()==='data-vwb-node'||message.name.startsWith('__vwb_'))return null;result.name=message.name;}
    if(['setAttribute','setText','setInnerHtml','renameTag'].includes(op)){if(typeof message.value!=='string'||message.value.length>16384||op==='renameTag'&&!/^[a-z][a-z0-9-]{0,79}$/.test(message.value))return null;result.value=message.value;}
    if(op==='delete'){if(message.confirmed!==true)return null;result.confirmed=true;}
  }
  if(action==='history-reveal'){if(!Number.isSafeInteger(message.target)||message.target<0||typeof message.value!=='string'||message.value.length>30)return null;result.target=message.target;result.value=message.value;}
  if(action==='address'){if(typeof message.value!=='string'||!message.value.trim()||message.value.length>2048)return null;result.value=message.value;}
  if(action==='raw-css'){if(!native||typeof message.property!=='string'||!/^[a-z][a-z0-9-]{0,80}$/.test(message.property)||typeof message.value!=='string'||message.value.length>512||/[;{}]/.test(message.value))return null;result.property=message.property;result.value=message.value;}
  if(action==='css'||action==='css-preview'){
    if(!(native?typeof message.property==='string'&&/^[a-z][a-z0-9-]{0,80}$/.test(message.property):detachedProperties.has(message.property))||typeof message.value!=='string'||message.value.length>512||/[;{}]/.test(message.value))return null;
    result.property=message.property;result.value=message.value;if(native&&['normal','important'].includes(message.priority))result.priority=message.priority;
  }
  if(['preview-node','select-node'].includes(action)){if(!Number.isSafeInteger(message.target)||message.target<1)return null;result.target=message.target;if(action==='select-node')result.additive=message.additive===true;}
  if(action==='nav-to'){if(!Number.isInteger(message.target)||message.target<0||message.target>=80||typeof message.value!=='string'||message.value.length>2048)return null;result.target=message.target;result.value=message.value;}
  if(action==='history-jump'){if(!['undo','redo'].includes(message.direction)||!Number.isInteger(message.steps)||message.steps<1||message.steps>30||typeof message.value!=='string'||message.value.length>1500)return null;result.direction=message.direction;result.steps=message.steps;result.value=message.value;}
  if(action==='zoom'){if(!Number.isInteger(message.value)||message.value<20||message.value>400)return null;result.value=message.value;if(native&&message.intermediate===true)result.intermediate=true;}
  return result;
}
function detachedSend(session,message){
  if(session.disposed||!session.panel)return Promise.resolve(false);
  try{return Promise.resolve(session.panel.webview.postMessage(message)).catch(()=>false);}catch(_){return Promise.resolve(false);}
}
const idleDmSessions=new Set();
function releaseDmBinding(session,dm){session.restoreDmIntent=false;if(session.dmRestoreTimer!=null){clearTimeout(session.dmRestoreTimer);session.dmRestoreTimer=null;}session.detached=null;clearInterval(dm.timer);for(const d of dm.listeners||[])d?.dispose?.();idleDmSessions.delete(session);}
function parkDetachedController(session){
  const dm=session.detached;if(!dm?.native)return closeDetachedController(session);
  let previousColumn;try{previousColumn=session.panel?.viewColumn;}catch(_){}
  const idle={id:null,entryHtml:"",panel:null,disposed:false,dmIdle:true,previousColumn};
  releaseDmBinding(session,dm);idleDmSessions.add(idle);
  void openDetachedController(idle,true,dm.panel,dm.layout).catch(()=>{idleDmSessions.delete(idle);try{dm.panel.dispose();}catch(_){}});
}
function closeDetachedController(session,revealPreview=false){
  const dm=session.detached;if(!dm)return;
  releaseDmBinding(session,dm);
  void detachedSend(session,{command:'dm-control',enabled:false,channel:dm.channel});
  try{dm.panel.dispose();}catch(_){}
  if(revealPreview===true&&!session.disposed&&session.panel){try{session.panel.reveal(undefined,false);}catch(_){}}
}
function acceptDetachedSnapshot(session,message){
  const dm=session.detached;
  if(!dm||session.disposed||message.channel!==dm.channel||!message.snapshot||typeof message.snapshot!=='object')return;
  const s=message.snapshot;
  if(typeof s.document!=='string'||!/^[a-f0-9]{32}$/.test(s.document)||!Number.isSafeInteger(s.selection)||s.selection<0)return;
  // Only data, never HTML or executable commands, and never page input values.
  const safe={document:s.document,selection:s.selection,mode:s.mode==='PHP'?'PHP':'HTML',phpInternalSource:s.phpInternalSource===true,phpDockerOffline:s.phpDockerOffline===true,phpDiagnostic:s.phpDiagnostic===true,available:s.available===true,viewportNarrow:s.viewportNarrow===true,edit:s.edit===true,editable:s.editable===true,busy:s.busy===true,undo:s.undo===true,redo:s.redo===true,source:s.source===true,sourceTip:typeof s.sourceTip==='string'?s.sourceTip.slice(0,500):'',cssSource:s.cssSource===true,selected:typeof s.selected==='string'?s.selected.slice(0,320):'',count:Math.max(0,Math.min(10000,Number(s.count)||0)),zoom:Math.max(20,Math.min(400,Number(s.zoom)||100)),notice:typeof s.notice==='string'?s.notice.slice(0,500):'',values:{}};
  const keys=dm.native&&s.values&&typeof s.values==='object'?Object.keys(s.values).filter(k=>/^[a-z][a-z0-9-]{0,80}$/.test(k)).slice(0,1000):detachedProperties;
  for(const key of keys){const value=s.values?.[key];if(value&&typeof value.value==='string'){safe.values[key]={value:value.value.slice(0,512),active:value.active===true};if(dm.native){safe.values[key].authored=typeof value.authored==='string'?value.authored.slice(0,512):'';safe.values[key].priority=value.priority==='important'?'important':'';}}}
  if(dm.native){
    const str=(v,n)=>typeof v==='string'?v.slice(0,n):'';const id=v=>Number.isSafeInteger(v)&&v>0?v:0;
    if(s.html&&typeof s.html==='object'){
      const h=s.html;let length=0,invalid=false;const attrs=[];for(const a of (Array.isArray(h.attrs)?h.attrs:[]).slice(0,250)){if(!a||typeof a.name!=='string'||a.name.length>128||typeof a.value!=='string'||a.value.length>16384||length+a.value.length>65536){invalid=true;continue;}if(a.name==='data-vwb-node'||a.name.startsWith('__vwb_'))continue;length+=a.value.length;attrs.push({name:a.name,value:a.value});}
      safe.html={tag:str(h.tag,80),attrs,text:str(h.text,16384),editable:safe.mode==='HTML'&&safe.edit&&h.editable===true&&!invalid,textEditable:h.textEditable===true,targets:(Array.isArray(h.targets)?h.targets:[]).slice(0,80).filter(x=>x&&id(x.id)).map(x=>({id:x.id,label:str(x.label,320)}))};
    }
    const adv=s.advanced;if(adv&&typeof adv==='object')safe.advanced={selector:str(adv.selector,2048),source:str(adv.source,500),inner:str(adv.inner,16384),innerEditable:safe.mode==='HTML'&&safe.count===1&&safe.html?.editable===true&&adv.innerEditable===true};
    const historyRows=(rows,max)=>Array.isArray(rows)?rows.slice(0,max).filter(x=>x&&Number.isSafeInteger(x.index)&&x.index>=0).map(x=>({index:x.index,active:x.active===true,label:str(x.label,320),detail:str(x.detail,500),file:str(x.file,2048),line:Math.max(0,Number(x.line)||0),at:Math.max(0,Number(x.at)||0)})):[];safe.navBackItems=historyRows(s.navBackItems,30);safe.navForwardItems=historyRows(s.navForwardItems,30);if(Array.isArray(s.historyItems))safe.historyItems=historyRows(s.historyItems,60);
    safe.family=(Array.isArray(s.family)?s.family:[]).slice(0,81).filter(x=>x&&id(x.id)).map(x=>({id:x.id,crumb:str(x.crumb,320),info:str(x.info,900),visibilityReason:str(x.visibilityReason,120),current:x.current===true,future:x.future===true}));safe.childCount=Math.max(0,Math.min(100000,Number(s.childCount)||0));safe.siblingCount=Math.max(0,Math.min(100000,Number(s.siblingCount)||0));safe.siblingStart=Math.max(1,Math.min(100000,Number(s.siblingStart)||1));safe.siblingRows=(Array.isArray(s.siblingRows)?s.siblingRows:[]).slice(0,500).filter(x=>x&&id(x.id)).map(x=>({id:x.id,crumb:str(x.crumb,320),info:str(x.info,900),visibilityReason:str(x.visibilityReason,120)}));safe.descendantChain=(Array.isArray(s.descendantChain)?s.descendantChain:[]).slice(0,500).filter(x=>x&&id(x.id)).map(x=>({id:x.id,crumb:str(x.crumb,320),info:str(x.info,900),visibilityReason:str(x.visibilityReason,120)}));
    if(s.tree&&Number.isSafeInteger(s.tree.version)&&Array.isArray(s.tree.rows)){
      if(dm.treeDocument!==s.document||dm.treeVersion!==s.tree.version){dm.treeDocument=s.document;dm.treeVersion=s.tree.version;dm.treeSafe={version:s.tree.version,truncated:s.tree.truncated===true,rows:s.tree.rows.slice(0,2000).filter(x=>x&&id(x.id)).map(x=>({id:x.id,parent:id(x.parent),tag:str(x.tag,80),domId:str(x.domId,320),classes:(Array.isArray(x.classes)?x.classes:[]).slice(0,20).map(c=>str(c,100)),label:str(x.label,320),crumb:str(x.crumb,320),text:str(x.text,400),display:str(x.display,80),visibilityReason:str(x.visibilityReason,120),position:str(x.position,80),rect:Object.fromEntries(['width','height','left','top'].map(k=>[k,Math.max(-10000000,Math.min(10000000,Number(x.rect?.[k])||0))]))}))};}safe.tree=dm.treeSafe;
    }else{dm.treeVersion=null;dm.treeSafe=null;}
  }
  if(dm.native){safe.address=typeof s.address==='string'?s.address.slice(0,2048):'';safe.pageName=typeof s.pageName==='string'?s.pageName.slice(0,100):'';safe.back=s.back===true;safe.forward=s.forward===true;safe.backTip=typeof s.backTip==='string'?s.backTip.slice(0,300):'';safe.forwardTip=typeof s.forwardTip==='string'?s.forwardTip.slice(0,300):'';safe.loading={active:s.loading?.active===true,completed:s.loading?.completed===true,phase:Math.max(0,Math.min(100,Number(s.loading?.phase)||0)),label:typeof s.loading?.label==='string'?s.loading.label.slice(0,120):''};}
  const previous=dm.snapshot;dm.snapshot=safe;if(dm.native){const title='VWB DM · '+(safe.pageName.trim()||path.basename(session.entryHtml));if(dm.panel.title!==title)dm.panel.title=title;}dm.last=Date.now();if(dm.ui?.document===safe.document&&dm.ui.selection===safe.selection)dm.uiLast=dm.last;
  if(dm.native&&!dm.ready)return;
  if(dm.native&&!dm.forceSnapshot&&previous&&JSON.stringify(previous)===JSON.stringify(safe))return;
  dm.forceSnapshot=false;
  try{void Promise.resolve(dm.panel.webview.postMessage({type:'state',state:safe})).then(ok=>{if(ok===false)dm.forceSnapshot=true;},()=>{dm.forceSnapshot=true;});}catch(_){dm.forceSnapshot=true;}
}
function createDmLaunchGate(session,panel){
  let expires=0,opening=false;
  const valid=()=>!session.disposed&&session.panel===panel&&vscode.workspace.isTrusted&&!session.detached&&panel.visible!==false;
  async function flush(){if(!valid()){expires=0;return;}if(!expires||Date.now()>expires){expires=0;return;}if(!panel.active||opening)return;expires=0;opening=true;try{await openDetachedController(session,true);}finally{opening=false;}}
  return {request(){if(!valid())return;expires=Date.now()+1500;return flush();},flush,cancel(){expires=0;}};
}
// Inventory is restricted to actual open local text tabs; listing never opens
// a document, starts PHP, or scans the workspace. IDs are resolved again on click.
function dmOpenWebFiles(){
  const files=new Map();
  for(const group of vscode.window.tabGroups?.all||[])for(const tab of group.tabs||[]){
    const input=tab.input;
    if(vscode.TabInputText&&!(input instanceof vscode.TabInputText))continue;
    const uri=input?.uri;
    if(uri?.scheme!=='file'||typeof uri.fsPath!=='string'||!/\.(?:html?|php)$/i.test(uri.fsPath))continue;
    const key=previewFileKey(uri.fsPath),id='file:'+crypto.createHash('sha256').update(key).digest('hex');
    if(!files.has(id))files.set(id,{id,key,uri});
  }
  if(typeof nativePreviewFiles==='function')for(const row of nativePreviewFiles()){
    const key=previewFileKey(row.entry),id='file:'+crypto.createHash('sha256').update(key).digest('hex');
    if(!files.has(id))files.set(id,{id,key,uri:vscode.Uri.file(row.entry),restoring:true,title:row.title});
  }
  return files;
}
function dmWebRows(session){
  const rows=[],used=new Set();
  const kind=file=>/\.php$/i.test(file)?'PHP':'HTML';
  const sessions=[...previewSessions.values()].filter(s=>!s.disposed&&s.panel).sort((a,b)=>Number(b===session)-Number(a===session));
  for(const s of sessions){
    const key=previewFileKey(s.entryHtml);if(used.has(key))continue;used.add(key);
    rows.push({id:s.id,name:path.basename(s.entryHtml),title:String(s.panel.title||path.basename(s.entryHtml)).slice(0,240),path:String(s.entryHtml).slice(0,1000),current:s===session,detached:!!s.detached,unopened:false,kind:kind(s.entryHtml)});
  }
  for(const file of dmOpenWebFiles().values()){
    if(used.has(file.key))continue;used.add(file.key);const p=file.uri.fsPath;
    rows.push({id:file.id,name:path.basename(p),title:file.restoring?file.title+' · aperçu à restaurer':entryPreviewTitle(p,true),path:p.slice(0,1000),current:false,detached:false,unopened:true,kind:kind(p)});
  }
  return rows.sort((a,b)=>Number(b.current)-Number(a.current)||Number(a.unopened)-Number(b.unopened)||a.name.localeCompare(b.name)||a.path.localeCompare(b.path));
}
// Prefer an existing preview group, not the editor that happens to have focus.
// Read live columns each time: moving/closing tabs can renumber the groups.
function preferredPreviewColumn(source=null,controller=null,includeRestoredTabs=true){
  const groups=vscode.window.tabGroups?.all||[];
  const known=new Set(groups.map(g=>g.viewColumn).filter(c=>Number.isInteger(c)&&c>0));
  const valid=c=>Number.isInteger(c)&&c>0&&(!known.size||known.has(c));
  const columnOf=panel=>{try{return panel?.viewColumn;}catch(_){return undefined;}};
  const dmColumns=new Set();
  const addDm=p=>{const c=columnOf(p);if(valid(c))dmColumns.add(c);};
  addDm(controller);
  for(const s of [...previewSessions.values(),...idleDmSessions])if(!s.disposed)addDm(s.detached?.panel);
  for(const g of groups)if(g.tabs?.some(t=>t.input?.viewType==='visualWebBuilderDev.detached')&&valid(g.viewColumn))dmColumns.add(g.viewColumn);
  const usable=c=>valid(c)&&!dmColumns.has(c);
  const counts=new Map();
  for(const s of previewSessions.values())if(!s.disposed&&s.panel){const c=columnOf(s.panel);if(usable(c))counts.set(c,(counts.get(c)||0)+1);}
  // Restored preview tabs can exist before their sessions finish initializing.
  if(includeRestoredTabs)for(const g of groups)if(usable(g.viewColumn)){const n=(g.tabs||[]).filter(t=>t.input?.viewType==='visualWebBuilderDev.preview').length;if(n)counts.set(g.viewColumn,Math.max(n,counts.get(g.viewColumn)||0));}
  const sourceColumn=columnOf(source?.panel)??source?.previousColumn;
  const ranked=[...counts.keys()].sort((a,b)=>counts.get(b)-counts.get(a)||Number(b===sourceColumn)-Number(a===sourceColumn)||a-b);
  if(ranked.length)return ranked[0];
  // If all previews are gone, reuse a real non-DM group instead of splitting it.
  if(controller){if(usable(sourceColumn))return sourceColumn;const active=vscode.window.tabGroups?.activeTabGroup?.viewColumn;if(usable(active))return active;return [...known].find(usable);}
  return undefined;
}
function dmPreviewPlacement(source,controller,target){
  let targetColumn;try{targetColumn=target?.panel?.viewColumn;}catch(_){}
  // Do not move an already open preview merely because it was selected in DMMP.
  if(Number.isInteger(targetColumn)&&targetColumn>0&&targetColumn!==controller.viewColumn)return {viewColumn:targetColumn,preserveFocus:true};
  return {viewColumn:preferredPreviewColumn(source,controller)??vscode.ViewColumn.Beside,preserveFocus:true};
}
async function openDetachedController(session=previewSessions.get(activeSessionId),native=false,reusePanel=null,reuseLayout=null){
  if(!vscode.workspace.isTrusted||!session||session.disposed||(!session.panel&&!session.dmIdle)){vscode.window.showWarningMessage('VWB DM : ouvrez un aperçu HTML ou PHP local de confiance.');return;}
  if(session.detached){if(!reusePanel)session.detached.panel.reveal(undefined,false);return;}
  const idle=session.dmIdle===true;
  const panel=reusePanel||vscode.window.createWebviewPanel('visualWebBuilderDev.detached','VWB DM · '+path.basename(session.entryHtml),vscode.ViewColumn.Beside,{enableScripts:true,retainContextWhenHidden:true,localResourceRoots:[]});
  const dm={panel,native,layout:reuseLayout?dmSafeLayout(reuseLayout):dmLayoutState(session),switching:false,listing:false,listSignature:null,channel:crypto.randomBytes(16).toString('hex'),snapshot:null,last:0,timer:null,ui:null,uiLast:0,pendingUi:[],pendingNative:[],ready:!native,forceSnapshot:true};session.detached=dm;session.restoreDmIntent=native&&!idle;if(session.dmRestoreTimer!=null){clearTimeout(session.dmRestoreTimer);session.dmRestoreTimer=null;}if(idle)panel.title='VWB DM · Aucun aperçu';
  const send=(refresh=false)=>{if(session.detached!==dm||idle)return;void detachedSend(session,{command:'dm-control',enabled:true,channel:dm.channel,mirror:!native,native,viewportNarrow:dm.viewportNarrow===true,refresh:refresh===true});};
  async function receive(m){
    if(session.detached!==dm||session.disposed||!m||typeof m!=='object')return;
    if(m.type==='version-discovery'){
      const {recordVersionDiscovery,validDiscoveryId}=require(path.join(__dirname,'..','src/extension/version-discoveries.js'));
      if(!native||!panel.visible||!vscode.workspace.isTrusted||!validDiscoveryId(m.id))return;
      let count,ok=false;try{count=await recordVersionDiscovery(extensionContext?.globalState);ok=true;}catch(_){}
      if(session.detached===dm&&!session.disposed)try{await panel.webview.postMessage({type:'version-discovery-result',id:m.id,ok,count});}catch(_){}return;
    }
    if(m.type==='open-vwb-repository'){if(native&&panel.visible&&vscode.workspace.isTrusted===true)try{await vscode.env.openExternal(vscode.Uri.parse('https://github.com/BenEight8/Visual-Web-Builder'));}catch(_){}return;}
    if(m.type==='editor-tab'){if(panel.active&&vscode.workspace.isTrusted===true&&typeof m.reverse==='boolean'){try{await vscode.commands.executeCommand(m.reverse?'workbench.action.quickOpenLeastRecentlyUsedEditor':'workbench.action.quickOpenPreviousRecentlyUsedEditor');}catch(_){}}return;}
    if(m.type==='vwb-settings-request'){if(native&&panel.visible)await vscode.commands.executeCommand('visualWebBuilderDev.settingsCenterOpen',panel,'dm',m.anchor,session.dmIdle?undefined:vscode.Uri.file(session.entryHtml));return;}
    if(m.type==='vwb-settings-action'){if(native)await vscode.commands.executeCommand('visualWebBuilderDev.settingsCenterAction',panel,m.instance,m.action,m.payload);return;}
    if(m.type==='vwb-update-watch'){if(native)try{await vscode.commands.executeCommand('visualWebBuilderDev.watchUpdateStatus',panel,'dm');}catch(_){}return;}
    if(m.type==='vwb-update-request'){if(native&&panel.visible){await vscode.commands.executeCommand('visualWebBuilderDev.watchUpdateStatus',panel,'dm');await vscode.commands.executeCommand('visualWebBuilderDev.checkUpdates',panel,m.anchor);}return;}
    if(m.type==='vwb-update-popup-action'){if(native)await vscode.commands.executeCommand('visualWebBuilderDev.updatePopupAction',panel,m.instance,m.action);return;}
    if(m.type==='close'){closeDetachedController(session,m.revealPreview===true&&panel.active&&vscode.workspace.isTrusted===true);return;}
    if(native&&m.type==='layout-save'){if(idle)return;dm.layout=dmSafeLayout({...m.layout,__vwb_dm_pinned:dm.layout.__vwb_dm_pinned??'1'});void dmSaveLayout(dm.layout,session);return;}
    if(native&&m.type==='global-ui-save'&&!idle&&vscode.workspace.isTrusted&&typeof updateGlobalUiState==='function'){const patch=m.patch||{};await updateGlobalUiState({...(Array.isArray(patch.cssFavorites)?{cssFavorites:patch.cssFavorites}:{}),...(Array.isArray(patch.categoryOrder)?{categoryOrder:patch.categoryOrder}:{})});return;}
    if(native&&m.type==='pin-save'&&!idle&&typeof m.pinned==='boolean'){dm.layout.__vwb_dm_pinned=m.pinned?'1':'0';void dmSaveLayout(dm.layout,session);return;}
    if(!vscode.workspace.isTrusted)return;
    if(native&&['switch-preview','switch-target','close-preview'].includes(m.type)&&!panel.active){if(panel.visible){dm.pendingNative=dm.pendingNative.filter(x=>x.m.type!==m.type&&Date.now()-x.at<350).slice(-7);dm.pendingNative.push({m,at:Date.now()});}return;}
    if(native&&m.type==='chooser-closed'){dm.listing=false;dm.listSignature=null;dm.pendingNative=dm.pendingNative.filter(x=>x.m.type!=='switch-preview');return;}
    if(native&&m.type==='switch-preview'&&panel.active){
      dm.listing=true;dm.listSignature=null;publishRows(true);return;
    }
    if(native&&m.type==='close-preview'&&panel.active){
      if(!dm.listing||dm.switching||typeof m.id!=='string')return;
      const target=previewSessions.get(m.id);if(!target||target.disposed||!target.panel||!dmWebRows(session).some(r=>r.id===m.id&&!r.unopened))return;
      await closePreviewSession(target,true,true);if(session.detached===dm)publishRows();return;
    }
    if(native&&m.type==='switch-target'&&panel.active){
      if(dm.switching||typeof m.id!=='string')return;
      const notify=message=>{if(session.detached===dm)void panel.webview.postMessage({type:'local-notice',message});};
      let target=previewSessions.get(m.id),file=null;
      if(m.mode==='open'){
        file=dmOpenWebFiles().get(m.id);
        if(!file){notify('Ce fichier web n’est plus ouvert.');return;}
        target=[...previewSessions.values()].find(s=>!s.disposed&&s.panel&&previewFileKey(s.entryHtml)===file.key);
      }
      if((!target&&!file)||target===session||target?.disposed||(target&&!target.panel)){notify('Cet aperçu n’est plus disponible.');return;}
      if(m.mode==='focus'&&target?.detached){activeSessionId=target.id;target.detached.panel.reveal(undefined,false);return;}
      const canSwitch=()=>session.detached===dm&&!session.disposed&&vscode.workspace.isTrusted&&panel.active&&dm.ready&&(idle||dm.snapshot?.available&&!dm.snapshot.busy&&Date.now()-dm.last<=2200);
      if(!['reuse','merge','open'].includes(m.mode)||!canSwitch()){notify('Attendez la synchronisation ou la fin de la modification.');return;}
      if(target?.detached&&m.mode!=='merge'){notify('Cet aperçu possède maintenant un DM. Rouvrez la liste pour le regrouper.');return;}
      if(target?.detached&&(!target.detached.native||!target.detached.ready||!target.detached.snapshot?.available||target.detached.snapshot.busy||Date.now()-target.detached.last>2200)){notify('Le DM cible est occupé ou indisponible.');return;}
      dm.switching=true;dm.listing=false;
      try{
        if(!target){
          notify('Ouverture de '+path.basename(file.uri.fsPath)+'…');
          try{target=await openPreviewForUri(file.uri,()=>dmPreviewPlacement(session,panel));}catch(error){notify('Impossible d’ouvrir ce fichier : '+String(error?.message||error).slice(0,160));return;}
          if(!canSwitch()||!target||target.disposed||!target.panel||target.detached){notify('Aperçu ouvert. Rouvrez la liste pour le contrôler.');return;}
        }
        // Explicit reuse closes only the old controller, not its preview or history.
        if(target.detached)closeDetachedController(target);
        // Keep the new site visible in a group other than the controller's when possible.
        const placement=dmPreviewPlacement(session,panel,target);
        // Revealing an already visible preview can activate its auxiliary OS window.
        try{if(!target.panel.visible||target.panel.viewColumn===panel.viewColumn)target.panel.reveal(placement.viewColumn,true);}catch(_){}
        releaseDmBinding(session,dm);void detachedSend(session,{command:'dm-control',enabled:false,channel:dm.channel});
        panel.title='VWB DM · '+path.basename(target.entryHtml);activeSessionId=target.id;await openDetachedController(target,true,panel,dm.layout);
        // This was an explicit selection inside DM, not a request to reveal the preview.
        try{if(!panel.active)panel.reveal(undefined,false);}catch(_){}
      }finally{dm.switching=false;}
      return;
    }
    if(idle&&m.type==='ready'){dm.ready=true;void panel.webview.postMessage({type:'idle'});return;}
    if(idle)return;
    if(native&&m.type==='viewport-narrow'&&typeof m.narrow==='boolean'){if(dm.viewportNarrow!==m.narrow){dm.viewportNarrow=m.narrow;send(true);}return;}
    if(m.type==='focus-entry-file'){if(panel.visible&&session.detached===dm)await focusPreviewEntry(session);return;}
    if(m.type==='reveal-preview'){if(vscode.workspace.isTrusted&&panel.active)session.panel.reveal(undefined,false);else if(native&&vscode.workspace.isTrusted&&panel.visible)dm.pendingNative.push({m,at:Date.now()});return;}
    if(m.type==='ready'){dm.ready=true;dm.forceSnapshot=true;send(true);return;}
    if(!vscode.workspace.isTrusted)return;
    if(m.type==='ui-event'){
      if(native)return;
      const a=detachedUiEvent(m),u=dm.ui;if(!a||!u||Date.now()-dm.uiLast>2500||a.document!==u.document||a.selection!==u.selection)return;
      // A native first click can precede onDidChangeViewState. Never replay
      // editing actions while inactive; passive hover remains allowed for a visible DM.
      // Briefly keep the gesture until VS Code confirms focus.
      if(!panel.active){
        if(panel.visible!==true){dm.pendingUi=[];return;}
        if(a.buttons===0&&/^(pointer|mouse)(over|out|enter|leave|move)$/.test(a.event)&&!dm.pendingUi.length){await detachedSend(session,{command:'dm-action',channel:dm.channel,action:a});return;}
        if(a.event==='pointerdown')dm.pendingUi=[{a,at:Date.now()}];
        else if(dm.pendingUi.length&&Date.now()-dm.pendingUi[0].at<250&&dm.pendingUi.length<32)dm.pendingUi.push({a,at:Date.now()});
        return;
      }
      flushPendingUi();await detachedSend(session,{command:'dm-action',channel:dm.channel,action:a});return;
    }
    if(!panel.active&&!(native&&m.type==='action'&&['preview-clear','tree-close','history-list'].includes(m.action)&&panel.visible)){if(native&&panel.visible&&m.type==='action'&&detachedAction(m,true)){const now=Date.now();dm.pendingNative=dm.pendingNative.filter(x=>now-x.at<350).slice(-7);dm.pendingNative.push({m,at:now});}return;}
    if(m.type!=='action'||native&&!dm.ready)return;
    const action=detachedAction(m,native);const s=dm.snapshot;
    const pageAction=native&&action&&['zoom','reload','back','forward','cancel-loading','toggle','tree','tree-close','preview-node','preview-clear','select-node','nav-to','history-list','history-jump','undo','redo','address','history-reveal','html-body'].includes(action.action);
    if(action&&native&&(dm.viewportNarrow===true||s?.viewportNarrow===true)&&!['preview-clear','tree-close','cancel-loading'].includes(action.action))return;
    if(!action||!s||!s.available||(s.busy&&!['cancel-loading','preview-clear','tree-close','history-list'].includes(action.action))||Date.now()-dm.last>2200||action.document!==s.document||(!pageAction&&action.selection!==s.selection)){try{void panel.webview.postMessage({type:'feedback',message:'État périmé ou aperçu occupé. Réessayez après synchronisation.'});}catch(_){}return;}
    if(native&&action.action==='select-node'&&!s.edit)return;
    if(native&&['preview-node','select-node'].includes(action.action)&&!s.family?.some(n=>n.id===action.target)&&!s.descendantChain?.some(n=>n.id===action.target)&&!s.siblingRows?.some(n=>n.id===action.target)&&!s.tree?.rows.some(n=>n.id===action.target)&&!s.html?.targets.some(n=>n.id===action.target))return;
    if(native&&action.action==='nav-to'&&![...s.navBackItems,...s.navForwardItems].some(x=>x.index===action.target&&x.file===action.value))return;
    if(native&&action.action==='history-reveal'&&!s.historyItems?.some(x=>x.index===action.target&&String(x.at)===action.value))return;
    if(native&&action.action==='history-jump'){const rows=(s.historyItems||[]).filter(x=>action.direction==='undo'?x.active:!x.active);if(action.direction==='redo')rows.reverse();if(rows.length<action.steps||action.value!==JSON.stringify(rows.slice(0,action.steps).map(x=>[x.index,x.at])))return;}
    if(['css','css-preview'].includes(action.action)&&(!s.editable||!s.values[action.property]?.active))return;
    if(action.action==='raw-css'&&(!native||!s.editable||!s.count))return;
    if(action.action==='html'&&(!s.html?.editable||s.mode!=='HTML'||action.operation!=='delete'&&s.count!==1||action.operation==='setInnerHtml'&&!s.advanced?.innerEditable))return;
    if(native&&((action.action==='back'&&!s.back)||(action.action==='forward'&&!s.forward)||(action.action==='cancel-loading'&&!s.loading?.active)))return;
    await detachedSend(session,{command:'dm-action',channel:dm.channel,action});
  }
  function publishRows(initial=false){
    if(!dm.listing||session.detached!==dm||!vscode.workspace.isTrusted||panel.visible===false)return;
    const rows=dmWebRows(session),signature=JSON.stringify(rows);
    if(signature===dm.listSignature)return;dm.listSignature=signature;
    void panel.webview.postMessage({type:'preview-list',rows,refresh:!initial});
  }
  dm.listeners=[panel.webview.onDidReceiveMessage(receive)];
  function flushPendingUi(){
    const pending=dm.pendingUi.splice(0);const u=dm.ui;
    if(!panel.active||session.detached!==dm||!vscode.workspace.isTrusted||!u||!pending.length||Date.now()-pending[0].at>=250)return;
    for(const {a} of pending)if(a.document===u.document&&a.selection===u.selection)void detachedSend(session,{command:'dm-action',channel:dm.channel,action:a});
  }
  dm.listeners.push(panel.onDidChangeViewState(e=>{if(session.detached!==dm)return;if(e.webviewPanel.active){if(!idle)activeSessionId=session.id;flushPendingUi();const now=Date.now();for(const {m,at} of dm.pendingNative.splice(0))if(now-at<350)void receive(m);}else{dm.pendingUi=[];dm.pendingNative=[];}}));
  dm.listeners.push(panel.onDidDispose(()=>{if(session.detached===dm){releaseDmBinding(session,dm);void detachedSend(session,{command:'dm-control',enabled:false,channel:dm.channel});}}));
  if(native&&reuseLayout&&!idle&&typeof extensionContext!=='undefined'&&extensionContext?.workspaceState)void dmSaveLayout(dm.layout,session);
  panel.webview.html=native?detachedNativeHtml(session):detachedMirrorHtml(session);
  dm.timer=setInterval(()=>{if(native&&dm.ready){if(!idle)void panel.webview.postMessage({type:'health',connected:Date.now()-dm.last<2200});if(dm.listing)publishRows();}send(false);},750);send();
}
// DM V2: project the actual VWB chrome (DOM data, not page markup or scripts)
// into a second Webview. All application handlers remain in the original runtime.
function acceptDetachedUi(session,message){
  const dm=session.detached,u=message.ui;
  if(!dm||dm.native||session.disposed||message.channel!==dm.channel||!u||typeof u!=='object'||!(/^[a-f0-9]{32}$/).test(u.document)||!Number.isSafeInteger(u.selection)||u.selection<0||!Number.isInteger(u.w)||!Number.isInteger(u.h)||u.w<1||u.h<1||u.w>16384||u.h>16384||!Array.isArray(u.roots)||u.roots.length>100)return;
  try{if(JSON.stringify(u).length>3500000)return;}catch(_){return;}
  dm.ui={document:u.document,selection:u.selection};dm.uiLast=Date.now();
  try{void dm.panel.webview.postMessage({type:'ui',ui:u});}catch(_){}
}
function detachedUiEvent(m){
  if(!m||typeof m.document!=='string'||!(/^[a-f0-9]{32}$/).test(m.document)||!Number.isSafeInteger(m.selection)||m.selection<0||!Number.isSafeInteger(m.target)||m.target<1)return null;
  const events=['click','dblclick','contextmenu','pointerdown','pointerup','pointermove','pointercancel','pointerover','pointerout','pointerenter','pointerleave','mouseover','mouseout','mouseenter','mouseleave','mousedown','mouseup','keydown','keyup','input','change','focus','blur','wheel','scroll'];
  if(!events.includes(m.event))return null;
  const a={action:'ui-event',document:m.document,selection:m.selection,target:m.target,event:m.event};
  for(const k of ['related','x','y','button','buttons','detail','pointerId','dx','dy','deltaMode','sx','sy','gestureEnd','geometryWidth','geometryHeight','rx','ry','hover'])if(Number.isFinite(m[k])&&Math.abs(m[k])<1000000)a[k]=m[k];
  for(const k of ['ctrl','shift','alt','meta','repeat','checked','localWidth','geometryArmed'])if(typeof m[k]==='boolean')a[k]=m[k];
  for(const k of ['key','code'])if(typeof m[k]==='string')a[k]=m[k].slice(0,40);
  if(typeof m.value==='string')a.value=m.value.slice(0,16000);
  return a;
}
// Local visual math shared by classic VWB and the detached controller.
function vwbBrandHoverPaint(parts,brand,x,time,reduced){
  const phase=reduced?0:time*.13,brandLeft=brand.getBoundingClientRect().left;
  const geometry=parts.map(part=>{const r=part.getBoundingClientRect();return r.left+r.width/2;});
  parts.forEach((part,i)=>{const strength=Math.max(0,1-Math.abs(x-geometry[i])/46),hue=((i*36+phase+(x-brandLeft)*3)%360+360)%360;
    part.style.setProperty('--vwb-brand-hover-color',strength>.02?'color-mix(in srgb, hsl('+hue+' 92% 70%) '+Math.round(strength*100)+'%, #f5f7fa)':'#f5f7fa');
    part.style.setProperty('--vwb-brand-hover-glow',strength>.15?'0 0 '+(strength*6).toFixed(1)+'px hsl('+hue+' 95% 70% / .65)':'none');
    part.style.setProperty('--vwb-brand-hover-filter',strength>.15?'drop-shadow(0 0 '+(strength*4).toFixed(1)+'px hsl('+hue+' 95% 70% / .65))':'none');
  });
}
function vwbGripMarkerMath(rect,x,y,drag){
  const half=Math.min(13,rect.height*.3),proximity=drag?1:Math.max(0,Math.min(1,1-Math.max(0,rect.left-8-x,x-rect.right-8)/44)),influence=proximity*proximity*(3-2*proximity);
  return {half,influence,target:(Math.max(half,Math.min(rect.height-half,y-rect.top))-rect.height/2)*influence};
}
// Shared autonomous title choreography: never serialize its transient DOM into another window.
function vwbBrandAnimationEngine(brandName,canPlay){
    const document=brandName.ownerDocument,window=document.defaultView,crypto=window.crypto,getComputedStyle=window.getComputedStyle.bind(window),setTimeout=window.setTimeout.bind(window),clearTimeout=window.clearTimeout.bind(window);
    const label=brandName.querySelector('.__vwb_brand_label'),logo=brandName.querySelector('svg'),letters=Array.from(label.querySelectorAll('.vwb-brand-letter'));
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    // Capture only the original text node: transient ghost glyphs are descendants.
    const originalGlyph=new Map(letters.map(el=>[el,Array.from(el.childNodes).filter(n=>n.nodeType===3).map(n=>n.nodeValue).join('')]));
    const random=()=>{try{return crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;}catch(_){return Math.random();}};
    const between=(a,b)=>a+(b-a)*random();
    const pick=a=>a[Math.floor(random()*a.length)];
    const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
    const patterns=['wave','reverse','center','edges','constellation','words','ripple','comet','prism','echo','mosaic','duet','firefly','aurora','orbit','cascade','stardust','breath'];
    const tiers=[
      {name:'micro',weight:23,count:[1,3],time:[380,950],spread:.12,glow:3,lift:.65},
      {name:'small',weight:27,count:[3,7],time:[850,1900],spread:.28,glow:4,lift:1},
      {name:'medium',weight:27,count:[7,16],time:[1800,3900],spread:.42,glow:5,lift:1.6},
      {name:'large',weight:18,count:[16,16],time:[4000,7600],spread:.44,glow:7,lift:2.1},
      {name:'rare',weight:5,count:[16,16],time:[7800,12000],spread:.35,glow:8,lift:2.5}
    ];
    let bag=[],lastPattern='',lastHue=-1,lastTier='',tierRun=0,timer=0,completionTimer=0,animations=[],generation=0,first=true;
    // Les familles narratives et physiques utilisent le même calendrier que les
    // 18 signatures historiques, mais des chorégraphies réellement distinctes.
    const specialPatterns=['matrix-decode','rgb-glitch','terminal-boot','cyber-scanner','binary-overload','pixel-reconstruction','crt-monitor','css-compilation','gravity-failure','domino-effect','elastic-letters','magnetic-field','water-surface','seismic-wave','paper-fold','liquid-metal','solar-eclipse','northern-sky','phoenix','frozen-crystal','supernova','lightning-strike','black-hole','bioluminescence','letter-roulette','ghost-writing','ink-drop','neon-sign','shadow-dance','mirror-dimension','chromatic-rain','invisible-artist','power-outage'];
    const rarePatterns=['vwb-respawn','living-logo','chameleon','time-rewind','stealth-mode','developer-mode','multiverse','chaos-engine'];
    let rareBag=[],sinceRare=4,brandExtras=[];
    function chooseBrandPattern(){
      // Les spectacles exceptionnels ont leur propre sac et un temps de repos.
      if(sinceRare>=4&&random()<.12){if(!rareBag.length)rareBag=shuffle(rarePatterns);sinceRare=0;return rareBag.shift();}
      if(!bag.length){bag=shuffle([...patterns,...specialPatterns]);if(bag[0]===lastPattern)[bag[0],bag[1]]=[bag[1],bag[0]];}
      sinceRare++;return bag.shift();
    }
    function playSpecialBrand(pattern,tier){
      const exceptional=rarePatterns.includes(pattern),usable=letters.map((el,i)=>i).filter(i=>letters[i].textContent!==' '),n=usable.length;
      const narrative=['matrix-decode','terminal-boot','binary-overload','css-compilation','vwb-respawn','living-logo','chameleon','time-rewind','developer-mode','multiverse','chaos-engine','cyber-scanner','solar-eclipse','black-hole','domino-effect','neon-sign','power-outage'];
      const all=narrative.includes(pattern),count=all?n:Math.min(n,Math.max(1,Math.floor(between(tier.count[0],tier.count[1]+1))));
      const start=Math.floor(between(0,n-count+1)),chosen=all?usable:random()<.55?usable.slice(start,start+count):shuffle(usable).slice(0,count).sort((a,b)=>a-b);
      const hue=between(0,360),direction=pick([-1,1]),strength=Math.min(1.7,.65+tier.lift*.38),total=Math.min(12000,Math.max(all?1300:450,exceptional?4200:0,between(...tier.time)));
      const neutralColor=getComputedStyle(brandName).color,center=(letters.length-1)/2;
      const c=(shift=0,light=77,sat=88)=>'hsl('+((hue+shift+720)%360)+' '+sat+'% '+light+'%)';
      const shadow=(color,blur=4,x=0,y=0)=>x+'px '+y+'px '+blur+'px '+color;
      const transform='translate(0px,0px) rotate(0deg) scale(1)';
      const base={color:neutralColor,transform,opacity:1,textShadow:'none',filter:'none',clipPath:'none',webkitTextStroke:'0px transparent'};
      const K=(offset,props={})=>({...base,...props,offset});
      const seq=(...frames)=>[K(0),...frames,K(1)];
      const effect=(el,frames,duration=total,delay=0,easing='ease-in-out')=>{animations.push(el.animate(frames,{duration:Math.max(120,duration),delay:Math.max(0,delay),easing,fill:'none'}));};
      const extra=(parent,cls,text)=>{const el=document.createElement('span');el.className='vwb-brand-extra '+cls;el.setAttribute('aria-hidden','true');if(text!==undefined)el.textContent=text;parent.appendChild(el);brandExtras.push(el);return el;};
      const fade=(a,b)=>[{opacity:0,offset:0},{opacity:0,offset:a},{opacity:1,offset:Math.min(b,a+.06)},{opacity:1,offset:Math.max(a+.06,b-.06)},{opacity:0,offset:b},{opacity:0,offset:1}];
      const glyph=(el,text,color,duration,delay,a=.22,b=.72)=>{const ghost=extra(el,'vwb-brand-glyph',text);ghost.style.color=color;effect(ghost,fade(a,b),duration,delay,'linear');return ghost;};
      const particles=(el,color,duration,delay,kind)=>{const amount=tier.name==='micro'?2:3;for(let p=0;p<amount;p++){const dot=extra(label,'vwb-brand-particle');dot.style.left=(el.offsetLeft+el.offsetWidth/2)+'px';dot.style.top=(el.offsetTop+el.offsetHeight/2)+'px';const x=between(-7,7),y=kind==='rain'?between(4,9):between(-9,-3);dot.style.background=color;dot.style.boxShadow=shadow(color,3);dot.style.width=dot.style.height=kind==='pixel'?'2px':between(1,2.7)+'px';const tr=(a,b)=>'translate('+a+'px,'+b+'px)';effect(dot,[{opacity:0,transform:tr(0,0)},{opacity:.85,transform:tr(x*.3,y*.3),offset:.32},{opacity:.65,transform:tr(x,y),offset:.65},{opacity:0,transform:tr(x*1.25,y*1.25)}],duration*.8,delay+duration*.12);}};
      const cover=(text,color,props={})=>{const el=extra(label,'vwb-brand-caption',text);el.style.color=color;Object.assign(el.style,props);effect(el,fade(.19,.82),total,0,'linear');return el;};
      const sweep=(color,reverse=false)=>{const bar=extra(label,'vwb-brand-scan');bar.style.background=color;bar.style.boxShadow=shadow(color,5);const width=label.getBoundingClientRect().width;effect(bar,[{opacity:0,transform:'translateX('+(reverse?width:0)+'px)'},{opacity:.85,offset:.12},{opacity:.85,offset:.88},{opacity:0,transform:'translateX('+(reverse?0:width)+'px)'}],total*.88,0,'linear');};
      const modeFor=(i,j)=>pattern==='multiverse'?['paper-fold','matrix-decode','liquid-metal'][i<6?0:i<10?1:2]:pattern==='chaos-engine'?chaos[(j+Math.floor(i/4))%chaos.length]:pattern;
      const chaos=shuffle(['rgb-glitch','elastic-letters','ghost-writing','northern-sky','letter-roulette','supernova','water-surface','paper-fold','shadow-dance','chromatic-rain']).slice(0,3);
      if(pattern==='css-compilation')cover('.visual-web-builder',c(30,81),{fontFamily:'monospace',fontSize:'.82em'});
      if(pattern==='developer-mode')cover('Visual Web Builder_',c(95,79),{fontFamily:'monospace',fontSize:'.84em'});
      if(pattern==='cyber-scanner')sweep(c(170,85),direction<0);
      if(pattern==='crt-monitor'){const grid=extra(label,'vwb-brand-crt');effect(grid,[{opacity:0},{opacity:.36,offset:.24},{opacity:.24,offset:.75},{opacity:0}],total);const line=extra(label,'vwb-brand-crt-line');effect(line,[{opacity:0,transform:'translateY(0)'},{opacity:.6,offset:.16},{opacity:.6,offset:.84},{opacity:0,transform:'translateY('+label.getBoundingClientRect().height+'px)'}],total,0,'linear');}
      if(pattern==='solar-eclipse')sweep('#e8b76a',direction<0);
      if(pattern==='power-outage'){
        // Une seule famille, plusieurs pannes indépendantes. Les coupures sont
        // franches (1 ms), le rétablissement peut être sec ou progressif.
        const roll=random();
        const scope=roll<.35?'letters':roll<.60?'word':roll<.80?'global-short':roll<.92?'global-recovery':'dramatic';
        const words=[];let word=[];
        for(let i=0;i<letters.length;i++){if(letters[i].textContent===' '){if(word.length)words.push(word);word=[];}else word.push(i);}
        if(word.length)words.push(word);
        const global=scope!=='letters'&&scope!=='word';
        const amount=Math.min(n-1,Math.floor(between(1,6)));
        const groupStart=Math.floor(between(0,n-amount+1));
        const affected=global?usable:scope==='word'?(random()<.22?shuffle(words).slice(0,2).flat():pick(words)):random()<.5?usable.slice(groupStart,groupStart+amount):shuffle(usable).slice(0,amount);
        const mode=scope==='dramatic'?pick(['flicker-cut','chain-failure','brownout','legacy-outage']):scope==='global-recovery'?pick(['full-cut','chain-failure']):pick(['false-contact','full-cut','brownout','flicker-cut']);
        if(mode==='legacy-outage'){
          // A shared outage, with per-letter restart speeds and slight jitter.
          // Low-frequency dimming, never bright full-screen flashing.
          const duration=between(3800,7600),outage=between(.39,.48),restore=between(.56,.68);
          const flickers=pick([2,3]),flickerEnd=outage-.035;
          for(const i of affected){
            const el=letters[i],start=restore+between(0,.15),speed=between(.025,.16);
            const lit={color:neutralColor,opacity:1,textShadow:'none'},dim={color:neutralColor,opacity:between(.16,.42),textShadow:'none'};
            const frames=[K(0),K(.075,{color:'#e4cfa1',opacity:.85})];
            for(let k=0;k<flickers;k++){const a=.09+k*(flickerEnd-.09)/flickers;frames.push(K(a,dim),K(a+.025,dim),K(a+.045,lit));}
            frames.push(K(outage-.012,lit),K(outage,{opacity:.035}),K(start,{opacity:.035}),K(Math.min(.96,start+speed),{color:pick(['#ffd9a3','#e5f1ff',neutralColor]),opacity:1}),K(1));
            effect(el,frames,duration,0,'linear');
          }
          if(logo)effect(logo,[{opacity:1,offset:0},{opacity:.4,offset:.12},{opacity:1,offset:.18},{opacity:.2,offset:.3},{opacity:1,offset:outage-.012},{opacity:.035,offset:outage},{opacity:.035,offset:restore},{opacity:1,offset:.91},{opacity:1,offset:1}],duration,0,'linear');
          return duration;
        }

        const speed=scope==='dramatic'?'slow':mode==='false-contact'?pick(['fast','fast','mixed']):pick(['fast','fast','mixed','slow']);
        const recovery=scope==='global-recovery'?pick(['soft','random','words','chain']):pick(['instant','instant','soft','random','words','chain']);
        const fadeTime=recovery==='instant'?0:between(160,scope==='dramatic'?1100:580);
        const offLevel=mode==='brownout'?between(.14,.42):between(.015,.045);
        const intro=between(45,180),pulses=mode==='full-cut'||mode==='chain-failure'?0:mode==='brownout'?pick([0,1,2]):pick([1,2,3]);
        // Les impulsions locales peuvent être très brèves, mais les cycles
        // lumineux sont espacés (au moins 350 ms). Aucun flash blanc ajouté.
        const fault=[];let cursor=intro;
        for(let k=0;k<pulses;k++){
          const quick=speed==='fast'||(speed==='mixed'&&random()<.65);
          const down=quick?between(45,105):between(150,330);
          fault.push([cursor,offLevel],[cursor+down,1]);
          cursor+=Math.max(350,down+between(quick?240:290,quick?420:690));
        }
        const cut=cursor;
        const dark=scope==='dramatic'?between(650,2000):scope==='global-recovery'?between(280,800):mode==='false-contact'?between(45,130):speed==='fast'?between(65,180):between(180,620);
        const chainStep=mode==='chain-failure'?between(28,85):0;
        const cutOrder=direction>0?[...affected]:[...affected].reverse();
        const restoreBase=cut+dark+chainStep*Math.max(0,affected.length-1);
        const restoreOrder=recovery==='random'?shuffle(affected):direction>0?[...affected]:[...affected].reverse();
        const wordOrder=shuffle(words);
        const recoverStep=between(28,scope==='dramatic'?105:65);
        const restartDelay=i=>recovery==='random'||recovery==='chain'?restoreOrder.indexOf(i)*recoverStep:recovery==='words'?Math.max(0,wordOrder.findIndex(w=>w.includes(i)))*recoverStep*3:0;
        const plans=affected.map(i=>({i,cutAt:cut+cutOrder.indexOf(i)*chainStep,restoreAt:restoreBase+restartDelay(i),fade:fadeTime?fadeTime*between(.65,1.3):0}));
        // L'icône peut perdre son courant avec le titre, jamais les autres commandes.
        if(global&&logo)plans.push({i:-1,cutAt:cut,restoreAt:restoreBase+(recovery==='instant'?0:between(0,180)),fade:fadeTime});
        const duration=Math.max(280,...plans.map(p=>p.restoreAt+p.fade))+between(60,160);
        for(const plan of plans){
          const el=plan.i<0?logo:letters[plan.i],frames=[{offset:0,opacity:1}];
          let level=1;
          const at=(time,opacity)=>frames.push({offset:time/duration,opacity});
          const change=(time,next,fade=0)=>{at(time,level);at(time+Math.max(1,fade),next);level=next;};
          for(const [time,next] of fault)change(time,next);
          change(plan.cutAt,offLevel);change(plan.restoreAt,1,plan.fade);at(duration,1);
          effect(el,frames,duration,0,'linear');
        }
        return duration;
      }
      for(let j=0;j<chosen.length;j++){
        const i=chosen[j],el=letters[i],mode=modeFor(i,j),rank=direction===1?j:chosen.length-1-j,frac=chosen.length>1?rank/(chosen.length-1):0;
        let spread=.28,phase=frac,duration=total*.7,delay=0,frames;
        if(['supernova','black-hole','magnetic-field'].includes(mode))phase=Math.abs(i-center)/center;
        if(['pixel-reconstruction','vwb-respawn','bioluminescence','chromatic-rain','frozen-crystal'].includes(mode))phase=between(0,1);
        if(['css-compilation','developer-mode','stealth-mode','crt-monitor','chameleon','time-rewind'].includes(mode)){phase=0;spread=0;duration=total;}
        if(['terminal-boot','binary-overload','matrix-decode','letter-roulette'].includes(mode)){spread=.46;duration=total*.53;}
        if(mode==='terminal-boot'){spread=0;duration=total;phase=0;}
        delay=phase*total*spread;duration=Math.min(duration,total-delay);
        const color=c(i*13+between(-20,20)),alt=c(95+i*5,81),glow=shadow(color,3+strength*2),y=direction*(1.4+strength),dx=(center-i)*.34*strength;
        const T=(x=0,y=0,r=0,s=1)=>'translate('+x+'px,'+y+'px) rotate('+r+'deg) scale('+s+')';
        const hide={color:'transparent',textShadow:'none'};
        switch(mode){
          case 'matrix-decode':{
            const pool='01<>[]{}#$%&ABCDEFGHIJKLMNOPQRSTUVWXYZ';
            frames=seq(K(.17,hide),K(.72,hide),K(.84,{color:'#9af4b4',textShadow:shadow('#61d88b',4)}));
            for(let k=0;k<3;k++)glyph(el,pool[Math.floor(random()*pool.length)],'#86e7aa',duration,delay,.14+k*.20,.33+k*.20);break;}
          case 'rgb-glitch':{
            for(const pair of [['#f2638c',-1],['#72e9fa',1]]){const g=extra(el,'vwb-brand-glyph',originalGlyph.get(el));g.style.color=pair[0];effect(g,[{opacity:0,transform:T()},{opacity:.65,transform:T(pair[1]*2,0),offset:.27},{opacity:.35,transform:T(-pair[1],.6),offset:.54},{opacity:0,transform:T()}],duration,delay,'ease-in-out');}
            frames=seq(K(.25,{transform:T(-direction,0),clipPath:'inset(0% 0% 14% 0%)'}),K(.52,{transform:T(direction,.3),clipPath:'inset(11% 0% 0% 0%)'}),K(.76,{color:alt}));break;}
          case 'terminal-boot':{const reveal=.23+j/Math.max(1,chosen.length-1)*.52;frames=seq(K(.10,{color:'transparent'}),K(reveal,{color:'transparent'}),K(reveal+.045,{color:'#9ee7b2'}),K(.84,{color:'#9ee7b2'}));if(j===chosen.length-1){const cursor=extra(label,'vwb-brand-terminal-cursor','▌');cursor.style.color='#a3efb6';cursor.style.left=(el.offsetLeft+el.offsetWidth)+'px';effect(cursor,fade(.73,.92),duration,delay);}break;}
          case 'cyber-scanner':frames=seq(K(.27,{color:'#b8fbff',textShadow:shadow('#63e5ef',5)}),K(.55,{color:'#8ed8eb'}));break;
          case 'binary-overload':frames=seq(K(.15,hide),K(.69,hide),K(.85,{color:'#91dcd9'}));glyph(el,pick(['0','1']),'#70d9d4',duration,delay,.12,.43);glyph(el,pick(['0','1']),'#d0fff2',duration,delay,.43,.75);break;
          case 'pixel-reconstruction':particles(el,color,duration,delay,'pixel');frames=seq(K(.31,{opacity:.2,clipPath:'inset(40% 20% 5% 0%)',transform:T(1,-1)}),K(.58,{opacity:.55,clipPath:'inset(0% 0% 30% 0%)',transform:T(-1,0)}),K(.82,{color,textShadow:glow}));break;
          case 'crt-monitor':frames=seq(K(.23,{color:'#93deab',textShadow:'1px 0 0 #91c9ef',transform:'scaleY(.84) skewX(5deg)',filter:'blur(.5px)'}),K(.55,{color:'#b3e8b2',transform:'scaleY(1.05)'}),K(.8,{color:'#d6f1dc'}));break;
          case 'css-compilation':case 'developer-mode':frames=seq(K(.16,{opacity:0}),K(.83,{opacity:0}),K(.94,{color:alt}));break;
          case 'gravity-failure':frames=seq(K(.31,{color,transform:T(direction*.6,-4*strength,-6*direction)}),K(.60,{color:alt,transform:T(0,1.3,2*direction)}),K(.78,{transform:T(0,-.8)}));break;
          case 'domino-effect':frames=seq(K(.30,{color,transform:'rotate('+direction*55+'deg) scale(.93)'}),K(.65,{color:alt,transform:'rotate('+(-direction*9)+'deg)'}),K(.82,{transform:'rotate('+direction*4+'deg)'}));break;
          case 'elastic-letters':frames=seq(K(.28,{color,transform:'scaleX(.82) scaleY(1.25)'}),K(.56,{color:alt,transform:'scaleX(1.18) scaleY(.83)'}),K(.8,{transform:'scaleX(.96) scaleY(1.05)'}));break;
          case 'magnetic-field':frames=seq(K(.36,{color,textShadow:glow,transform:T(dx,Math.sin(i)*strength,0,.92)}),K(.62,{color:alt,transform:T(dx*.6,0)}),K(.83,{transform:T(-dx*.25,0)}));break;
          case 'water-surface':frames=seq(K(.22,{color:'#a7e7f1',transform:T(0,2.5*strength)}),K(.47,{color:'#82b9e8',transform:T(0,-2.5*strength)}),K(.72,{color:'#caeff4',transform:T(0,1.2*strength)}));break;
          case 'seismic-wave':frames=seq(K(.22,{color,transform:T(-2*direction,1)}),K(.35,{transform:T(2*direction,-1)}),K(.48,{color:alt,transform:T(-1,0)}),K(.64,{transform:T(.7,.5)}));break;
          case 'paper-fold':frames=seq(K(.30,{color,transform:'perspective(70px) rotateX(76deg)',filter:'brightness(.7)'}),K(.56,{color:alt,transform:'perspective(70px) rotateX(-35deg)'}),K(.82,{transform:'perspective(70px) rotateX(9deg)'}));break;
          case 'liquid-metal':frames=seq(K(.2,{color:'#8e98a5',textShadow:'0 -1px 0 #dce5ed'}),K(.46,{color:'#eef3f8',textShadow:'0 1px 1px #6f7d93,0 -1px 2px #b3d3ee'}),K(.72,{color:'#a8bacd',textShadow:'0 -1px 0 #e7eff5'}));break;
          case 'solar-eclipse':frames=seq(K(.28,{color:'#52515d',textShadow:'1px 0 2px #e6a558'}),K(.53,{color:'#9e7954',textShadow:'0 0 5px #f4bf72'}),K(.75,{color:'#f4d5a5'}));break;
          case 'northern-sky':frames=seq(K(.2,{color:'#66cfb2',textShadow:shadow('#57ceae',4),transform:T(0,-strength)}),K(.48,{color:'#80c9e8',textShadow:shadow('#387fa0',5)}),K(.76,{color:'#c7a6eb',textShadow:shadow('#af83d7',4),transform:T(0,strength*.5)}));break;
          case 'phoenix':particles(el,'#ffb56e',duration,delay,'spark');frames=seq(K(.26,{color:'#df7655',textShadow:shadow('#f08049',4),transform:T(0,-strength)}),K(.54,{color:'#ffce82',textShadow:shadow('#f6a253',6),transform:T(0,-2*strength)}),K(.78,{color:'#eaa38a'}));break;
          case 'frozen-crystal':particles(el,'#bfeaff',duration,delay,'pixel');frames=seq(K(.27,{color:'#a7d6fa',textShadow:'-1px -1px 1px #e0f8ff'}),K(.52,{color:'#d4f4ff',textShadow:'0 0 4px #78bde1',transform:T(0,0,0,1.05)}),K(.82,{color:'#b4d2ec',filter:'blur(.25px)'}));break;
          case 'supernova':frames=seq(K(.25,{color:'#977bdd',transform:T(0,0,0,.94)}),K(.48,{color:'#ffdea2',textShadow:shadow('#c49ee9',7),transform:T(0,0,0,1.09)}),K(.78,{color:'#b3caf3',textShadow:shadow('#75bddf',3)}));break;
          case 'lightning-strike':frames=seq(K(.22,{color:'#8597dc',textShadow:shadow('#889bee',2)}),K(.37,{color:'#d6e2ff',textShadow:'-1px 0 3px #718cfc,1px 0 3px #9dc9ff',transform:T(direction,-.6)}),K(.69,{color:'#aebcf3'}));break;
          case 'black-hole':frames=seq(K(.28,{color:'#8775ba',transform:T(dx*1.4,0,direction*12,.72)}),K(.53,{color:'#59516c',opacity:.28,transform:T(dx*1.9,0,0,.5)}),K(.78,{color:'#c7b1ee',transform:T(-dx*.2,0,0,1.08)}));break;
          case 'bioluminescence':particles(el,'#79e5bf',duration,delay,'spark');frames=seq(K(.30,{color:'#62c8bc',textShadow:shadow('#47c3ba',5)}),K(.63,{color:'#b9ebc8',textShadow:shadow('#a9e8bc',3)}));break;
          case 'letter-roulette':{frames=seq(K(.27,{color,transform:'translateY(-2px) scaleY(.12)',clipPath:'inset(0% 0% 30% 0%)'}),K(.34,hide),K(.66,hide),K(.75,{color:alt,transform:'translateY(2px) scaleY(.3)'}),K(.88,{transform:'scaleY(1.07)'}));const g=extra(el,'vwb-brand-glyph',pick('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('')));g.style.color=color;effect(g,[{opacity:0,transform:'translateY(6px)'},{opacity:0,offset:.28},{opacity:1,transform:'translateY(1px)',offset:.42},{opacity:1,transform:'translateY(-1px)',offset:.58},{opacity:0,transform:'translateY(-5px)',offset:.70},{opacity:0}],duration,delay);break;}
          case 'ghost-writing':{const g=extra(el,'vwb-brand-glyph',originalGlyph.get(el));g.style.color=alt;effect(g,[{opacity:0,transform:T(-3,2)},{opacity:.5,transform:T(-2,1),offset:.35},{opacity:.3,transform:T(),offset:.65},{opacity:0,transform:T()}],duration,delay);frames=seq(K(.36,{color,textShadow:shadow(color,2)}),K(.67,{color:alt}));break;}
          case 'ink-drop':frames=seq(K(.2,{color:c(0,48),textShadow:shadow(c(0,44),2)}),K(.51,{color:c(0,71),textShadow:shadow(c(0,63),5)}),K(.76,{color:alt}));break;
          case 'neon-sign':frames=seq(K(.25,{color:c(0,53),textShadow:shadow(c(0,52),2)}),K(.48,{color:c(0,87),textShadow:shadow(color,7)}),K(.76,{color:c(0,81),textShadow:shadow(color,4)}));break;
          case 'shadow-dance':frames=seq(K(.25,{textShadow:shadow(color,2,-3,2)}),K(.5,{textShadow:shadow(alt,3,2,-2)}),K(.75,{textShadow:shadow(color,2,1,2)}));break;
          case 'mirror-dimension':frames=seq(K(.35,{color,transform:'perspective(75px) rotateY('+direction*165+'deg)'}),K(.58,{color:alt,transform:'perspective(75px) rotateY('+direction*205+'deg)'}),K(.83,{transform:'perspective(75px) rotateY('+direction*340+'deg)'}));frames[frames.length-1].transform='perspective(75px) rotateY('+direction*360+'deg)';break;
          case 'chromatic-rain':particles(el,color,duration,delay,'rain');frames=seq(K(.3,{color,textShadow:shadow(color,3,0,2)}),K(.64,{color:alt,textShadow:shadow(alt,2,0,3)}));break;
          case 'invisible-artist':frames=seq(K(.23,{color:'transparent',webkitTextStroke:'.65px '+color}),K(.55,{color:'transparent',webkitTextStroke:'.8px '+alt}),K(.8,{color,webkitTextStroke:'.2px '+color}));break;
          case 'vwb-respawn':particles(el,alt,duration,delay,'pixel');frames=seq(K(.26,{opacity:.15,transform:T(direction*2,-2,10*direction,.65),filter:'blur(.7px)'}),K(.47,{opacity:0,transform:T(-direction*3,3,0,.5)}),K(.72,{color,textShadow:glow,transform:T(0,0,0,1.12)}),K(.87,{transform:T(0,0,0,.98)}));break;
          case 'living-logo':frames=seq(K(.18,{color,textShadow:shadow(color,5)}),K(.38,{color:alt}),K(.60,{color:alt,textShadow:shadow(alt,5)}),K(.82,{color}));break;
          case 'chameleon':{const w=i<6?0:i<10?1:2;frames=seq(K(.25,{color:c(w*120),textShadow:shadow(c(w*120),3)}),K(.55,{color:c((w+1)%3*120),textShadow:shadow(c((w+1)%3*120),3)}),K(.80,{color:c((w+2)%3*120)}));break;}
          case 'time-rewind':{const A={color,transform:T(direction*1.2,-2*strength,5*direction),textShadow:glow},B={color:alt,transform:T(-direction,1,-7*direction,1.07)};frames=seq(K(.2,A),K(.4,B),K(.57,B),K(.77,A));break;}
          case 'stealth-mode':frames=seq(K(.23,{opacity:.25,color:'transparent',webkitTextStroke:'.65px '+color}),K(.66,{opacity:.35,color:'transparent',webkitTextStroke:'.65px '+alt}),K(.85,{opacity:.8,color:alt}));break;
          default:frames=seq(K(.3,{color,textShadow:glow,transform:T(0,y)}),K(.65,{color:alt,transform:T()}));
        }
        effect(el,frames,duration,delay,mode==='matrix-decode'||mode==='binary-overload'?'linear':'ease-in-out');
      }
      if(logo&&(pattern==='living-logo'||pattern==='vwb-respawn'||pattern==='chaos-engine'||exceptional||random()<.22)){
        const color=c(40,78),pulse={filter:'drop-shadow(0 0 5px '+color+')',transform:'rotate('+direction*9+'deg) scale(1.08)'};
        effect(logo,[{filter:'none',transform:'none'},{...pulse,offset:.14},{filter:'none',transform:'none',offset:.47},{...pulse,offset:.83},{filter:'none',transform:'none'}],total);
      }
      return total;
    }
    function stopBrand(){generation++;clearTimeout(timer);clearTimeout(completionTimer);timer=0;completionTimer=0;for(const anim of animations){try{anim.cancel();}catch(_){}}animations=[];for(const extra of brandExtras)extra.remove();brandExtras=[];for(const extra of label.querySelectorAll('.vwb-brand-extra'))extra.remove();brandName.removeAttribute('data-vwb-brand-effect');brandName.removeAttribute('data-vwb-brand-intensity');}
    function eligible(){return canPlay()&&!motion.matches&&!document.hidden&&brandName.isConnected&&brandName.getClientRects().length>0;}
    function nextBrandDelay(initial){
      if(initial)return between(1500,3000);
      const r=random();return r<.30?between(4000,7000):r<.75?between(7000,12000):r<.95?between(12000,20000):between(20000,28000);
    }
    function scheduleBrand(){
      clearTimeout(timer);timer=0;if(!eligible())return;
      timer=setTimeout(()=>{timer=0;if(!eligible())return;try{playBrand();}catch(_){stopBrand();scheduleBrand();}},nextBrandDelay(first));
    }
    function chooseTier(){
      const pool=tierRun>=2?tiers.filter(t=>t.name!==lastTier):tiers;
      let r=random()*pool.reduce((n,t)=>n+t.weight,0),chosen=pool[pool.length-1];
      for(const t of pool){r-=t.weight;if(r<0){chosen=t;break;}}
      tierRun=chosen.name===lastTier?tierRun+1:1;lastTier=chosen.name;return chosen;
    }
    function playBrand(){
      stopBrand();if(!eligible()){scheduleBrand();return;}
      first=false;const currentGeneration=generation,pattern=chooseBrandPattern();
      const tier=rarePatterns.includes(pattern)?(random()<.68?tiers[3]:tiers[4]):chooseTier();
      lastPattern=pattern;brandName.dataset.vwbBrandEffect=pattern;brandName.dataset.vwbBrandIntensity=tier.name;
      let total;
      if(specialPatterns.includes(pattern)||rarePatterns.includes(pattern)){total=playSpecialBrand(pattern,tier);}else{
      let hue=between(0,360);if(lastHue>=0&&Math.abs(((hue-lastHue+540)%360)-180)<65)hue=(lastHue+between(85,265))%360;lastHue=hue;
      const palettes=[[0,18,42],[0,125,240],[0,180,210],[0,42,190],[0,90,160],[0,15,330],[0,55,110,220],[0,180],[0,0,0]];
      total=between(...tier.time);const offsets=pick(palettes),order=shuffle(letters.map((_,i)=>i));
      const center=(letters.length-1)/2,origin=Math.floor(between(0,letters.length)),white=getComputedStyle(brandName).color;
      const hsl=(h,l,s)=>'hsl('+((h+720)%360)+' '+s+'% '+l+'%)';
      const usable=letters.map((el,i)=>i).filter(i=>letters[i].textContent!==' '),count=Math.min(usable.length,Math.floor(between(tier.count[0],tier.count[1]+1)));
      // Parfois un groupe contigu, parfois des lettres éparpillées dans les trois mots.
      const start=Math.floor(between(0,usable.length-count+1));
      const chosen=new Set(count===usable.length?usable:random()<.48?usable.slice(start,start+count):shuffle(usable).slice(0,count));
      const saturation=between(64,96),phaseMap=[],wordMap=[];let word=0;
      letters.forEach((el,i)=>{if(el.textContent===' '){word++;return;}wordMap[i]=word;
        phaseMap[i]={wave:i,reverse:letters.length-1-i,center:Math.abs(i-center),edges:center-Math.abs(i-center),constellation:order.indexOf(i),words:word*3,ripple:Math.abs(i-origin),comet:i%5,prism:i%3,echo:(i%4)*2,mosaic:order.indexOf(i)%6,duet:i%2*4,firefly:random()*8,aurora:Math.sin(i*.48+origin)*4+4,orbit:(i+origin)%letters.length,cascade:(word*4)+(i%4),stardust:order.indexOf(i),breath:Math.abs(i-center)*.3}[pattern];
      });
      const phases=[...chosen].map(i=>phaseMap[i]),min=Math.min(...phases),max=Math.max(...phases),spread=total*tier.spread*between(.35,1);
      const easing=pick(['ease-in-out','cubic-bezier(.22,.65,.34,1)','cubic-bezier(.4,0,.2,1)']);
      for(const i of chosen){
        const el=letters[i],w=wordMap[i],delay=max===min?0:(phaseMap[i]-min)/(max-min)*spread;
        const duration=Math.max(280,(total-spread)*between(.83,1));
        const color=hsl(hue+offsets[(pattern==='words'?w:i)%offsets.length]+between(-18,18),between(69,84),saturation);
        const alternate=hsl(hue+pick(offsets)+between(-12,12),between(72,88),saturation);
        const third=hsl(hue+between(70,260),between(70,86),saturation);
        const lift=between(-tier.lift,tier.lift*.45),scale=between(1,1+Math.min(.075,tier.lift*.027)),glow=between(0,tier.glow);
        const frame=(color,transform,shadow,offset)=>({color,transform,textShadow:shadow,offset});
        const neutral=offset=>frame(white,'translateY(0) scale(1)','none',offset);
        const halo=(c,n=glow)=>'0 0 '+n.toFixed(2)+'px '+c;
        const mid=frame(color,'translateY('+lift+'px) scale('+scale+')',halo(color),.27);
        const late=frame(alternate,'translateY(0) scale(1)',halo(alternate,glow*.55),.62);
        const frames=[neutral(0),mid,late,neutral(1)];
        // Des signatures distinctes, sans flash blanc ni déplacement de la barre.
        if(pattern==='constellation'||pattern==='firefly'){mid.transform='scale('+scale+')';mid.offset=.16;late.offset=.43;late.textShadow=halo(alternate);}
        else if(pattern==='prism'){mid.transform='skewX(-5deg)';late.transform='skewX(3deg)';late.offset=.73;}
        else if(pattern==='comet'){mid.textShadow='-2px 0 '+glow.toFixed(2)+'px '+color;late.textShadow='2px 0 '+(glow*.6).toFixed(2)+'px '+alternate;mid.offset=.18;late.offset=.45;}
        else if(pattern==='echo'||pattern==='stardust'){frames.splice(3,0,frame(third,'translateY('+lift*.5+'px)',halo(third),.83));}
        else if(pattern==='mosaic'){mid.offset=.36;late.offset=.75;}
        else if(pattern==='duet'){mid.transform='translateY('+(i%2?tier.lift:-tier.lift)+'px)';late.transform='translateY('+(i%2?-tier.lift*.4:tier.lift*.4)+'px)';}
        else if(pattern==='ripple'){mid.transform='scale('+scale+')';late.transform='scale(.99)';}
        else if(pattern==='words'){late.textShadow='none';}
        else if(pattern==='aurora'){mid.offset=.22;late.offset=.76;frames.splice(2,0,frame(third,'translateY('+lift*.4+'px)',halo(third),.5));}
        else if(pattern==='orbit'){mid.transform='translate('+Math.sin(i)*tier.lift*.4+'px,'+lift+'px) rotate('+between(-5,5)+'deg)';late.transform='translateY('+(-lift*.35)+'px)';}
        else if(pattern==='cascade'){mid.transform='translateY('+(-tier.lift)+'px)';late.transform='translateY('+tier.lift*.35+'px)';}
        else if(pattern==='breath'){mid.offset=.4;late.offset=.68;mid.transform='scale('+scale+')';late.transform=mid.transform;}
        if(tier.name==='large'||tier.name==='rare'){
          // Une deuxième scène douce, avec une palette différente et une durée non uniforme.
          const peak=between(.66,.82);for(let n=1;n<frames.length-1;n++)frames[n].offset*=.66;
          frames.splice(frames.length-1,0,frame(third,'translateY('+(-lift*.55)+'px) scale('+scale+')',halo(third),peak),frame(alternate,'translateY(0)',halo(alternate,glow*.3),.92));
        }
        animations.push(el.animate(frames,{duration,delay,easing}));
      }
      if(logo&&(tier.name==='large'||tier.name==='rare'||random()<.35))animations.push(logo.animate([{filter:'none',transform:'rotate(0deg)'},{filter:'drop-shadow(0 0 '+Math.min(5,tier.glow)+'px '+hsl(hue+offsets[1],80,saturation)+')',transform:'rotate('+pick([-6,0,6])+'deg)'},{filter:'none',transform:'rotate(0deg)'}],{duration:total*between(.65,1),easing:'ease-in-out'}));
      }
      // Le prochain silence commence seulement à la fin de la chorégraphie.
      const complete=()=>{if(generation!==currentGeneration)return;stopBrand();scheduleBrand();};
      // Ne pas dépendre exclusivement de la promesse finished : une animation
      // suspendue par le moteur de rendu ne doit pas bloquer toute la série.
      const endTime=Math.max(0,...animations.map(a=>a.effect.getComputedTiming().endTime));
      completionTimer=setTimeout(complete,Math.ceil(Math.min(12500,Number.isFinite(endTime)?endTime:total)+450));
      Promise.allSettled(animations.map(a=>a.finished)).then(complete);
    }
    function sync(){if(!eligible()){if(timer||animations.length||brandExtras.length)stopBrand();first=true;}else if(!timer&&!animations.length)scheduleBrand();}
    return {stop:stopBrand,schedule:scheduleBrand,sync};
}
function vwbDockLayoutDecision(viewport,left,right,zoomCompact,urlCompact,priorSafety,priorStacked,priorSide,initialized){
 const Z=290,ZC=70,U=350,UC=43,G=10,usable=Math.max(0,viewport-left-right);
 const desiredZoom=zoomCompact?ZC:Z,desiredUrl=urlCompact?UC:U;
 const sideFits=left>=desiredUrl+24+(priorSide?0:8)&&right>=desiredZoom+24+(priorSide?0:8);
 const side=sideFits&&usable<desiredZoom+desiredUrl+G+(priorSide?12:0);
 const safety=!side&&(priorSafety?usable<U+26:usable<U+10);
 const zoomWidth=zoomCompact||safety?ZC:Z,urlWidth=urlCompact||safety?UC:U;
 const stacked=!side&&(safety||usable<zoomWidth+urlWidth+G+(initialized&&priorStacked?12:0));
 return {usable,side,safety,stacked,zoomWidth,urlWidth};
}
function vwbHeaderLayoutMetrics(root,searchControl,searchToggle,externalSource){
 const document=root.ownerDocument,getComputedStyle=document.defaultView.getComputedStyle.bind(document.defaultView);
    const top=root.querySelector('#__vwb_top'),brand=root.querySelector('#__vwb_brand'),actions=root.querySelector('#__vwb_actions'),search=root.querySelector('#__vwb_dom_search'),trail=root.querySelector('#__vwb_breadcrumbs');
    if(!top.clientWidth||!brand.offsetWidth)return null;
    const px=value=>parseFloat(value)||0;
    const c=getComputedStyle(top),available=top.clientWidth-px(c.paddingLeft)-px(c.paddingRight),gap=px(c.columnGap);
    // Use real border-box widths (including subpixels) and only the visible gaps.
    const outer=el=>{const style=getComputedStyle(el);return el.getBoundingClientRect().width+px(style.marginLeft)+px(style.marginRight);};
    const items=Array.from(actions.children).filter(el=>getComputedStyle(el).display!=='none');
    const actionGap=px(getComputedStyle(actions).columnGap);
    const actionWidth=items.reduce((sum,el)=>sum+outer(el===searchControl?searchToggle:el),0)+actionGap*Math.max(0,items.length-1);
    const identity=outer(brand)+gap;
    const familySearch=search.offsetWidth?outer(search)+px(getComputedStyle(search.parentElement).columnGap):0;
    const crumbItems=Array.from(trail.children).filter(el=>getComputedStyle(el).display!=='none');
    const trailStyle=getComputedStyle(trail),trailGap=px(trailStyle.columnGap);
    const trailPadding=px(trailStyle.paddingLeft)+px(trailStyle.paddingRight)+px(trailStyle.borderLeftWidth)+px(trailStyle.borderRightWidth);
    const empty=trail.querySelector('.__vwb_canvas_label');
    const emptyStyle=empty&&getComputedStyle(empty);
    const range=document.createRange();if(empty)range.selectNodeContents(empty);
    const emptyWidth=empty?range.getBoundingClientRect().width+px(emptyStyle.paddingLeft)+px(emptyStyle.paddingRight)+px(emptyStyle.borderLeftWidth)+px(emptyStyle.borderRightWidth):0;
    const trimmed=trail.classList.contains('vwb-family-trimmed');
    const intrinsicCrumb=el=>{
      const style=getComputedStyle(el),pad=px(style.paddingLeft)+px(style.paddingRight)+px(style.borderLeftWidth)+px(style.borderRightWidth)+px(style.marginLeft)+px(style.marginRight);
      const tag=el.querySelector('.__vwb_crumb_tag');
      if(!tag)return outer(el);
      const textRange=document.createRange();textRange.selectNodeContents(tag);
      const textWidth=textRange.getBoundingClientRect().width;
      const marker=el.querySelector('.vwb-family-hidden-reason');
      const markerWidth=marker?14+px(style.columnGap):0;
      return Math.min(el.classList.contains('current')?250:160,textWidth+pad+markerWidth);
    };
    // A clipped trail must not report a smaller minimum when the header is
    // unwrapped; otherwise the next ResizeObserver pass flips it back.
    const trailNatural=crumbItems.reduce((sum,el)=>sum+(trimmed?intrinsicCrumb(el):outer(el)),0)+Math.max(0,crumbItems.length-1)*trailGap+trailPadding;
    // A short selection does not need a fictional 220px minimum. Keep the
    // long-trail cap so deep hierarchies may wrap internally as before.
    // The empty-selection label is ellipsizable, not a reason to add a row.
    // Reserve room for the search control and a short visible text prefix.
    const minTrail=familySearch+(empty?Math.min(emptyWidth+trailPadding,28+trailPadding):trail.dataset.vwbAdaptive==='1'?180:trimmed?Math.min(360,trailNatural):Math.min(600,trailNatural));
    const source=root.querySelector('#__vwb_source');
    const sourceRange=document.createRange();sourceRange.selectNodeContents(source);
    const sourceWidth=!externalSource||getComputedStyle(source).display==='none'?0:Math.min(300,sourceRange.getBoundingClientRect().width)+gap;
    const required=identity+actionWidth+minTrail+sourceWidth+gap+1;
    const wrap=available<required+(root.classList.contains('__vwb_header_wrap')?12:0);
    const stack=wrap&&available<identity+actionWidth+1;
    return {available,actionWidth,identity,minTrail,sourceWidth,wrap,stack,gap};
}

function detachedMirrorHtml(session){
  const nonce=crypto.randomBytes(16).toString('base64');
  // CSS comes only from the installed extension, not from the inspected document.
  const css=JSON.stringify(overlayCss()).replace(/</g,'\\u003c');
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; frame-src about: 'self'; img-src data:"><style>html,body{height:100%;margin:0;overflow:hidden;background:var(--vscode-editor-background,#181e26);color:var(--vscode-editor-foreground,#dce7f3);font:12px system-ui}#dmbar{position:absolute;z-index:2;top:8px;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:5px;width:max-content;max-width:calc(100% - 24px);box-sizing:border-box}#dmstatus{box-sizing:border-box;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:#202936;border:1px solid #536173;border-radius:7px;padding:5px 12px;color:#dce7f3}button{font:inherit;color:inherit;background:#344054;border:1px solid #536173;border-radius:5px;padding:4px 10px;cursor:pointer}#dmactions{display:flex;flex-wrap:wrap;justify-content:center;gap:4px}#dmshow[hidden]{display:none}#stage{position:absolute;inset:76px 0 0;overflow:hidden}#projection{position:absolute;border:0;transform-origin:top left;background:transparent}#projection.waiting{visibility:hidden}</style></head><body><div id="dmbar"><span id="dmstatus" role="status">DM V2 · connexion à l’interface VWB…</span><div id="dmactions"><button id="dmclose">Désactiver le DM · Rattacher</button> <button id="dmreveal">Afficher l’aperçu dans VS Code</button> <button id="dmshow" hidden>Afficher VWB</button></div></div><div id="stage"><iframe id="projection" tabindex="-1" class="waiting" title="Interface originale de Visual Web Builder"></iframe></div><script nonce="${nonce}">(${detachedMirrorClient.toString()})(${css},${vwbBrandHoverPaint.toString()},${vwbGripMarkerMath.toString()},${vwbDockLayoutDecision.toString()},${vwbHeaderLayoutMetrics.toString()},${vwbBrandAnimationEngine.toString()},${JSON.stringify({version:1,entry:session?.entryHtml||"",native:false,layout:{}}).replace(/</g,"\\u003c")});</script></body></html>`;
}
function detachedMirrorClient(css,paintBrand,gripMath,dockDecision,headerMetrics,brandEngineFactory,persisted=null){
  const api=acquireVsCodeApi(),frame=document.getElementById('projection'),stage=document.getElementById('stage'),status=document.getElementById('dmstatus');
  if(persisted)api.setState?.({...api.getState?.(),vwbDm:persisted});
  const tags=new Set('div span section aside header footer main button input select option optgroup label textarea p b strong small em i u s code pre br hr ul ol li dl dt dd h1 h2 h3 h4 h5 h6 fieldset legend output progress meter a svg g path rect circle ellipse line polyline polygon text tspan defs lineargradient radialgradient stop clippath mask pattern title desc filter fegaussianblur feoffset feblend fecolormatrix femerge femergenode use canvas'.split(' '));
  const common=new Set('id class style title role type value name placeholder disabled hidden readonly checked selected multiple min max step maxlength tabindex inert for autocomplete spellcheck contenteditable'.split(' '));
  const svgAttrs=new Set('viewbox d x y x1 y1 x2 y2 cx cy r rx ry width height points fill stroke stroke-width stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset pathlength stroke-opacity fill-opacity opacity transform text-anchor font-size font-weight font-family offset stop-color stop-opacity gradientunits gradienttransform clip-path mask filter id class style role aria-hidden preserveaspectratio'.split(' '));
  let doc,shadow,host,state=null,last=0,applying=false,focusKey=0,records=new Map(),nodeKeys=new WeakMap(),dirty=new WeakMap(),lastMove=0,fitKey='',gesture=null,avatarFrame=0,localFrame=0,queuedUi=null,awaitGesture=0,gestureSerial=0,gestureTimeout=0,localBrand=null,brandFrame=0,brandExit=0,brandX=0,brandLast=-Infinity,gripPoint=null,gripApproach=null,gripFrame=0,lastWidthClick=null;
  const safeNumber=n=>Number.isFinite(n)?n:0;
  function fit(){const top=Math.max(76,document.getElementById('dmbar').offsetHeight+16);if(stage.style.top!==top+'px')stage.style.top=top+'px';const key=[stage.clientWidth,stage.clientHeight].join('|');if(key===fitKey)return;fitKey=key;frame.style.width=stage.clientWidth+'px';frame.style.height=stage.clientHeight+'px';frame.style.left='0px';frame.style.top='0px';frame.style.transform='none';}

  function send(el,event,extra={}){if(!state||applying||(!extra.gestureEnd&&Date.now()-last>2200))return;const target=nodeKeys.get(el);if(!target)return;api.postMessage({type:'ui-event',document:state.document,selection:state.selection,target,event,...extra});}
  // The opacity avatar is an independent opaque layer. Its geometry must be
  // measured in THIS document, not copied from the other Chromium viewport.
  function alignAvatar(){
    avatarFrame=0;if(!shadow)return;
    const a=shadow.getElementById('__vwb_opacity_avatar'),b=shadow.getElementById('__vwb_opacity_toggle');
    if(!a||!b||a.style.display==='none')return;
    const r=b.getBoundingClientRect(),clip=b.closest('#__vwb_actions')?.getBoundingClientRect();if(!r.width||!r.height||!clip)return;
    const set=(k,v)=>{if(a.style.getPropertyValue(k)!==v)a.style.setProperty(k,v);};
    for(const [k,v] of Object.entries({left:r.left,top:r.top,width:r.width,height:r.height}))set(k,Math.round(v*100)/100+'px');
    const cs=doc.defaultView.getComputedStyle(b);set('--vwb-avatar-bg',cs.backgroundColor);set('--vwb-avatar-border',cs.borderColor);set('--vwb-avatar-scale',String(r.width/(b.offsetWidth||r.width)));
    set('clip-path','inset('+[Math.max(0,clip.top-r.top),Math.max(0,r.right-clip.right),Math.max(0,r.bottom-clip.bottom),Math.max(0,clip.left-r.left)].map(v=>v+'px').join(' ')+')');
  }
  function queueAvatar(){if(!avatarFrame)avatarFrame=doc.defaultView.requestAnimationFrame(alignAvatar);}
  const byId=id=>shadow?.getElementById(id);
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const reduced=()=>doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const raf=fn=>doc.defaultView.requestAnimationFrame(fn),caf=id=>doc.defaultView.cancelAnimationFrame(id);
  const brandParts=b=>[b.querySelector('svg'),...b.querySelectorAll('.vwb-brand-letter')].filter(Boolean);
  function brandTick(t){brandFrame=0;const b=localBrand;if(!b||!b.isConnected||b.classList.contains('__vwb_developer_title')){endLocalBrand();return;}if(t-brandLast>=30||reduced()){brandLast=t;paintBrand(brandParts(b),b,brandX,t,reduced());}if(!reduced())brandFrame=raf(brandTick);}
  function beginLocalBrand(b,x){brandX=x;if(localBrand===b)return;endLocalBrand();localEngine?.stop();clearTimeout(brandExit);localBrand=b;brandLast=-Infinity;b.classList.remove('__vwb_brand_hover_exit');b.classList.add('__vwb_brand_hover');brandTick(performance.now());}
  function endLocalBrand(){const b=localBrand;if(!b)return;localBrand=null;if(brandFrame)caf(brandFrame);brandFrame=0;b.classList.remove('__vwb_brand_hover');b.classList.add('__vwb_brand_hover_exit');for(const part of brandParts(b))for(const k of ['color','glow','filter'])part.style.removeProperty('--vwb-brand-hover-'+k);clearTimeout(brandExit);brandExit=setTimeout(()=>{b.classList.remove('__vwb_brand_hover_exit');syncLocalBrand();},reduced()?0:300);}
  function gripTick(){gripFrame=0;const g=byId('__vwb_width_grip');if(!g||!gripPoint)return;const r=g.getBoundingClientRect();if(!r.height)return;const m=gripMath(r,gripPoint.x,gripPoint.y,gesture?.local==='width');let offset=m.target;if(gripApproach){const t=clamp((performance.now()-gripApproach.start)/160,0,1);offset=gripApproach.from+(offset-gripApproach.from)*(1-Math.pow(1-t,3));if(t===1)gripApproach=null;else gripFrame=raf(gripTick);}g.classList.add('tracking');g.style.setProperty('--vwb-grip-proximity',String(m.influence));g.style.setProperty('--vwb-grip-offset',clamp(offset,m.half-r.height/2,r.height/2-m.half)+'px');}
  function resetGrip(){if(!gripPoint&&!gripFrame)return;const g=byId('__vwb_width_grip');if(gripFrame)caf(gripFrame);gripFrame=0;gripPoint=null;gripApproach=null;if(g){g.classList.remove('tracking');g.style.removeProperty('--vwb-grip-offset');g.style.removeProperty('--vwb-grip-proximity');}}
  function trackGrip(x,y){const g=byId('__vwb_width_grip'),r=g?.getBoundingClientRect();if(!r||!r.height||(!gesture?.local&&(x<r.left-52||x>r.right+52||y<r.top||y>r.bottom))){resetGrip();return;}if(!gripPoint&&!reduced()){const m=g.firstElementChild.getBoundingClientRect();gripApproach={from:m.top+m.height/2-r.top-r.height/2,start:performance.now()};}gripPoint={x,y};if(!gripFrame)gripFrame=raf(gripTick);}
  let dockLocal={safety:false,stacked:false,side:false,initialized:false},localEngine=null,engineBrand=null;
  function syncLocalBrand(){const b=byId('__vwb_brand_name');if(b!==engineBrand){localEngine?.stop();localEngine=null;engineBrand=b;if(b?.querySelector('.vwb-brand-letter'))localEngine=brandEngineFactory(b,()=>!gesture?.local&&!localBrand&&!b.classList.contains('__vwb_brand_hover_exit')&&!b.classList.contains('__vwb_developer_title')&&!byId('__vwb_root')?.classList.contains('collapsed')&&byId('__vwb_root')?.style.display!=='none');}localEngine?.sync();}
  const layoutOwned={__vwb_root:['--vwb-panel-width','--vwb-panel-viewport'],__vwb_drawer:['height','max-height'],__vwb_zoom_dock:['top','right'],__vwb_url_dock:['top','left','right','--vwb-url-preferred','--vwb-url-available']};
  const layoutClasses={__vwb_root:['__vwb_width_compact','__vwb_width_small','__vwb_header_wrap','__vwb_header_stack'],__vwb_width_grip:['inside','at-limit'],__vwb_zoom_dock:['compact','__vwb_auto_compact','__vwb_side_dock','__vwb_stacked','__vwb_dock_top','__vwb_layout_snap'],__vwb_url_dock:['compact','__vwb_auto_compact','__vwb_side_dock','__vwb_stacked','__vwb_dock_top','__vwb_layout_snap']};
  function localLayout(resizing=false){
    const root=byId('__vwb_root'),drawer=byId('__vwb_drawer'),zoom=byId('__vwb_zoom_dock'),url=byId('__vwb_url_dock'),grip=byId('__vwb_width_grip');if(!root||!drawer||!zoom||!url)return;
    const viewport=doc.documentElement.clientWidth,height=doc.documentElement.clientHeight,p=state.layout||{};
    const set=(n,k,v,priority='')=>{if(n.style.getPropertyValue(k)!==v||n.style.getPropertyPriority(k)!==priority)n.style.setProperty(k,v,priority);};
    set(root,'--vwb-panel-viewport',Math.max(1,viewport-6)+'px');
    if(!resizing){if(Number.isFinite(p.width))set(root,'--vwb-panel-width',Math.max(560,p.width)+'px');if(Number.isFinite(p.height)&&!root.classList.contains('collapsed')){const chrome=root.classList.contains('__vwb_edit_off')&&!root.classList.contains('__vwb_navigation_chrome')?(parseFloat(root.style.getPropertyValue('--vwb-hidden-chrome-height'))||0):0;set(drawer,'height',Math.max(86,p.height)+chrome+'px');}}
    const w=root.offsetWidth;root.classList.toggle('__vwb_width_compact',w<=900);root.classList.toggle('__vwb_width_small',w<=680);
    const edge=root.getBoundingClientRect().left;grip?.classList.toggle('inside',edge<9);grip?.classList.toggle('at-limit',edge<9);
    if(!resizing||gesture?.local==='width'){
      const m=headerMetrics(root,byId('__vwb_search_control'),byId('__vwb_search_toggle'),!!p.externalSource);if(m){root.classList.toggle('__vwb_header_wrap',m.wrap);root.classList.toggle('__vwb_header_stack',m.stack);}
      const tabs=byId('__vwb_tabs'),indicator=byId('__vwb_tab_selection_indicator');if(tabs&&tabs.clientWidth){const buttons=[...tabs.querySelectorAll('button[data-tab]')],cs=doc.defaultView.getComputedStyle(tabs),gap=parseFloat(cs.columnGap)||parseFloat(cs.gap)||0,pad=(parseFloat(cs.paddingLeft)||0)+(parseFloat(cs.paddingRight)||0),used=buttons.reduce((a,b)=>a+b.getBoundingClientRect().width,0)+Math.max(0,buttons.length-1)*gap+pad;const center=used<=tabs.clientWidth-2,was=tabs.classList.contains('__vwb_tabs_centered');tabs.classList.toggle('__vwb_tabs_centered',center);if(was&&!center)tabs.scrollLeft=0;const selected=tabs.querySelector('button[data-tab].active');if(selected&&indicator){indicator.classList.remove('__vwb_indicator_animated');indicator.classList.add('__vwb_indicator_ready');set(indicator,'transform','translate3d('+selected.offsetLeft+'px,'+selected.offsetTop+'px,0)');set(indicator,'width',selected.offsetWidth+'px');set(indicator,'height',selected.offsetHeight+'px');}}
    }
    // Same dock decision and hysteresis as classic. Respect manual compact and side preferences.
    let rect=root.style.display==='none'?null:root.getBoundingClientRect();const left=rect?Math.max(8,Math.round(rect.left)):12,right=rect?Math.max(8,Math.round(viewport-rect.right)):12;
    const manualZoom=p.zoomCompact??(zoom.classList.contains('compact')&&!zoom.classList.contains('__vwb_auto_compact')),manualUrl=p.urlCompact??(url.classList.contains('compact')&&!url.classList.contains('__vwb_auto_compact'));
    const d=dockDecision(viewport,left,right,manualZoom,manualUrl,dockLocal.safety,dockLocal.stacked,dockLocal.side,dockLocal.initialized);dockLocal={...d,initialized:true};
    if(rect&&!root.classList.contains('collapsed')){const chrome=root.classList.contains('__vwb_edit_off')&&!root.classList.contains('__vwb_navigation_chrome')?(parseFloat(root.style.getPropertyValue('--vwb-hidden-chrome-height'))||0):0;const cap=(viewport<=900?Math.min(height*.54,540):height*.72)+chrome,nonDrawer=Math.max(0,root.offsetHeight-drawer.offsetHeight),reserve=d.side?7:d.stacked?109:59;set(drawer,'max-height',Math.max(86,Math.min(cap,height-10-nonDrawer-reserve))+'px');rect=root.getBoundingClientRect();}

    const zSlot=p.zoomSide==='top'?'top-right':p.zoomSide||'bottom',uSlot=p.urlSide==='top'?'top-left':p.urlSide||'bottom',zt=zSlot!=='bottom',ut=uSlot!=='bottom',topBudget=Math.max(43,Math.floor((viewport-34)/2));
    for(const [n,manual,top] of [[zoom,manualZoom,zt],[url,manualUrl,ut]]){n.classList.toggle('compact',manual||d.safety);n.classList.toggle('__vwb_auto_compact',d.safety);n.classList.add('__vwb_side_dock');n.classList.toggle('__vwb_stacked',n===url?ut?uSlot==='top-right':d.stacked:d.stacked);n.classList.toggle('__vwb_dock_top',top);n.classList.toggle('__vwb_layout_snap',resizing||!!awaitGesture);n.classList.remove('reattaching','detaching','__vwb_safety_enter','__vwb_safety_exit');const g=n.querySelector('.vwb-dock-move-grip');if(g)g.tabIndex=0;}
    const sideBottom=n=>{const h=n.offsetHeight||42,inset=Math.max(7,Math.round(rect?height-rect.bottom:12));return Math.min(Math.max(7,height-h-7),Math.max(7,height-inset-h));};
    const zDefault=d.side?sideBottom(zoom):Math.max(d.stacked?57:7,rect?Math.round(rect.top-(zoom.offsetHeight||42)-10):height-(zoom.offsetHeight||42)-62);
    const zTop=zt?12:zDefault,uTop=ut?12:d.side?sideBottom(url):d.stacked?Math.max(6,zDefault-50):zDefault;
    set(zoom,'left',zSlot==='top-left'?'12px':'auto');set(zoom,'right',zSlot==='top-left'?'auto':(zt||d.side?12:right)+'px');set(zoom,'top',zTop+'px');set(zoom,'--vwb-top-dock-max',zt?topBudget+'px':'100vw');
    set(url,'left',ut?(uSlot==='top-left'?'12px':'auto'):d.side?'12px':d.stacked?'auto':left+'px','important');set(url,'right',ut?(uSlot==='top-right'?'12px':'auto'):d.stacked?right+'px':'auto','important');set(url,'top',uTop+'px');
    const available=ut?topBudget:d.side?Math.max(43,left-24):d.stacked?(manualUrl||d.safety?43:Math.max(350,d.usable)):Math.max(43,d.usable-d.zoomWidth-10);
    set(url,'--vwb-url-available',Math.floor(available)+'px');if(Number.isFinite(p.urlWidth))set(url,'--vwb-url-preferred',(ut?p.urlTopWidth:p.urlWidth)+'px');url.classList.toggle('__vwb_loading_below',uTop<36);
    const dom=byId('__vwb_dom_search_panel'),anchor=byId('__vwb_dom_search');if(dom?.classList.contains('open')&&anchor){const a=anchor.getBoundingClientRect(),q=dom.getBoundingClientRect(),pw=q.width||460,ph=q.height||200;set(dom,'left',Math.round(Math.max(8,Math.min(viewport-pw-8,a.left)))+'px');set(dom,'top',Math.round(a.top>=ph+14?a.top-ph-6:Math.max(8,Math.min(height-ph-8,a.bottom+6)))+'px');}
    const search=byId('__vwb_search_panel'),control=byId('__vwb_search_control');if(search?.classList.contains('open')&&control){const a=control.getBoundingClientRect(),w=Math.min(620,viewport),edge=Math.min(a.top,root.getBoundingClientRect().top,height),available=Math.max(0,edge-8),belowRoom=Math.max(0,height-root.getBoundingClientRect().bottom-8),below=available<180&&belowRoom>available,ph=Math.min(520,height,Math.max(Math.min(180,height),below?belowRoom:available));set(search,'width',w+'px');set(search,'left',Math.max(0,Math.min(viewport-w,a.right-w))+'px');set(search,'bottom','auto');set(search,'top',Math.max(0,Math.min(height-ph,below?root.getBoundingClientRect().bottom+8:edge-ph-8))+'px');set(search,'height',ph+'px');set(search,'max-height',ph+'px');}

  }
  // Tooltip content and delays are authoritative; positions are always local.
  function positionLocalTips(){
    if(!state||!shadow)return;const w=doc.documentElement.clientWidth,h=doc.documentElement.clientHeight;
    for(const [id,key] of Object.entries(state.tipAnchors||{})){
      const tip=byId(id),anchor=records.get(key)?.node;if(!tip||!anchor||!anchor.isConnected||!anchor.getClientRects().length)continue;
      if(id==='__vwb_action_tip'&&gesture?.local==='height')continue;
      if(tip.style.display==='none'||(!tip.classList.contains('show')&&id!=='__vwb_tooltip'))continue;
      const r=anchor.getBoundingClientRect(),tw=tip.offsetWidth,th=tip.offsetHeight;if(!tw||!th)continue;
      const bar=id==='__vwb_action_tip'&&anchor.closest('#__vwb_top'),base=bar?bar.getBoundingClientRect():r;
      let x=r.left+(r.width-tw)/2,y=base.top-th-7;
      if(id==='__vwb_crumb_info'&&anchor.closest('#__vwb_children_panel')){const b=anchor.closest('#__vwb_children_panel').getBoundingClientRect();if(b.top>=th+15)y=b.top-th-7;else if(w-b.right>=tw+15){x=b.right+7;y=r.top;}else if(b.left>=tw+15){x=b.left-tw-7;y=r.top;}else y=b.bottom+7;}
      else if(y<8)y=base.bottom+7;
      tip.style.left=Math.round(clamp(x,8,Math.max(8,w-tw-8)))+'px';tip.style.top=Math.round(clamp(y,8,Math.max(8,h-th-8)))+'px';
    }
  }
  function clampFabLocal(){const fab=byId('__vwb_fab');if(!fab||fab.style.display==='none')return;const w=doc.documentElement.clientWidth,h=doc.documentElement.clientHeight,r=fab.getBoundingClientRect();fab.style.left=clamp(r.left,8,Math.max(8,w-r.width-8))+'px';fab.style.top=clamp(r.top,8,Math.max(8,h-r.height-8))+'px';}
  let localTransition=null,transitionFrame=0;
  function stopLocalTransition(){if(transitionFrame)caf(transitionFrame);transitionFrame=0;if(!localTransition)return;const t=localTransition;localTransition=null;for(const a of t.animations)a.cancel();t.root.classList.toggle('collapsed',t.collapsed);t.root.classList.remove('__vwb_transitioning','__vwb_collapsing','__vwb_panel_elastic','__vwb_elastic_spring');t.root.style.setProperty('--vwb-panel-elastic','0px');}
  function capturePanel(){const r=byId('__vwb_root'),s=byId('__vwb_shell'),t=byId('__vwb_top'),d=byId('__vwb_drawer'),g=byId('__vwb_resize_handle');if(!r||!s||!t||!d||!g||r.style.display==='none')return null;const cs=doc.defaultView.getComputedStyle(t),h=t.getBoundingClientRect().height,px=v=>parseFloat(v)||0;return {collapsed:r.classList.contains('collapsed'),shell:s.getBoundingClientRect().height,top:{height:h,minHeight:h,maxHeight:h,flexBasis:h,marginTop:px(cs.marginTop),paddingTop:px(cs.paddingTop),paddingBottom:px(cs.paddingBottom)},grip:g.getBoundingClientRect().height,drawer:d.getBoundingClientRect().height,elastic:parseFloat(r.style.getPropertyValue('--vwb-panel-elastic'))||0};}
  function animatePanel(before){const after=capturePanel(),r=byId('__vwb_root'),shell=byId('__vwb_shell'),top=byId('__vwb_top'),drawer=byId('__vwb_drawer');if(!before||!after||reduced())return;
    const changed=before.collapsed!==after.collapsed, spring=!changed&&before.elastic>.01;if(!changed&&!spring)return;
    const duration=320,easing=changed?'cubic-bezier(.25,.15,.25,1)':'cubic-bezier(.17,.78,.27,1)',animations=[];
    r.classList.remove('__vwb_panel_elastic','__vwb_elastic_spring');r.style.setProperty('--vwb-panel-elastic','0px');
    if(changed){r.classList.remove('collapsed');r.classList.add('__vwb_transitioning');r.classList.toggle('__vwb_collapsing',after.collapsed);for(const id of ['__vwb_tabs','__vwb_drawer','__vwb_footer']){const el=byId(id);if(el)animations.push(el.animate(after.collapsed?[{opacity:1,transform:'translateY(0px)'},{opacity:0,transform:'translateY(4px)'}]:[{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0px)'}],{duration:after.collapsed?215:205,delay:after.collapsed?45:0,easing:'ease-in-out',fill:'both'}));}const pxGeo=g=>Object.fromEntries(Object.entries(g).map(([k,v])=>[k,v+'px']));animations.push(top.animate([pxGeo(before.top),pxGeo(after.top)],{duration,easing,fill:'both'}));animations.push(byId('__vwb_resize_handle').animate([{height:before.grip+'px'},{height:after.grip+'px'}],{duration,easing,fill:'both'}));}
    animations.push(shell.animate([{height:before.shell+'px',overflow:'hidden'},{height:after.shell+'px',overflow:'hidden'}],{duration,easing,fill:'both'}));
    localTransition={root:r,collapsed:after.collapsed,animations};const tick=()=>{if(!localTransition)return;positionTransitionDocks();positionLocalTips();queueAvatar();transitionFrame=raf(tick);};tick();animations.at(-1).onfinish=()=>{stopLocalTransition();localLayout();positionLocalTips();queueAvatar();const u=queuedUi;queuedUi=null;if(u)render(u);};
  }
  function positionTransitionDocks(){const r=byId('__vwb_root')?.getBoundingClientRect(),z=byId('__vwb_zoom_dock'),u=byId('__vwb_url_dock');if(!r||!z||!u||dockLocal.side)return;const y=Math.max(dockLocal.stacked?57:7,Math.round(r.top-(z.offsetHeight||42)-10));for(const [n,t] of [[z,y],[u,dockLocal.stacked?Math.max(6,y-50):y]]){n.classList.add('__vwb_layout_snap');n.style.top=t+'px';}}
  function startGeometry(el,e){const root=byId('__vwb_root'),drawer=byId('__vwb_drawer'),handle=byId('__vwb_resize_handle'),g=byId('__vwb_width_grip');const kind=el.closest('#__vwb_resize_handle')?'height':g?.firstElementChild?.contains(el)?'width':null;if(!kind||!root||!drawer)return false;
    if(localTransition){stopLocalTransition();localLayout();}
    const r=root.getBoundingClientRect(),h=drawer.getBoundingClientRect().height,cs=doc.defaultView.getComputedStyle(drawer);const chrome=root.classList.contains('__vwb_edit_off')&&!root.classList.contains('__vwb_navigation_chrome')?(parseFloat(root.style.getPropertyValue('--vwb-hidden-chrome-height'))||0):0;
    gesture={id:e.pointerId,el,local:kind,serial:++gestureSerial,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,w:r.width,h:Math.max(86,h-chrome),chrome,collapsed:root.classList.contains('collapsed'),maxH:Math.max(86,(parseFloat(cs.maxHeight)||doc.documentElement.clientHeight*.72)-chrome),rect:r,docks:['__vwb_zoom_dock','__vwb_url_dock'].map(id=>{const n=byId(id);return n?{n,r:n.getBoundingClientRect()}:null;}).filter(Boolean)};
    localEngine?.stop();if(kind==='width'){g.classList.add('dragging');root.classList.add('__vwb_width_dragging');gripApproach=null;trackGrip(e.clientX,e.clientY);}else{host.classList.add('__vwb_menu_grabbing');handle.classList.add('dragging','__vwb_grip_pressed');}
    try{doc.documentElement.setPointerCapture(e.pointerId);}catch(_){try{el.setPointerCapture(e.pointerId);}catch(__){}}return true;
  }
  function paintGeometry(){localFrame=0;const g=gesture;if(!g?.local)return;const root=byId('__vwb_root'),drawer=byId('__vwb_drawer');if(!root||!drawer)return;const dx=g.lastX-g.x,dy=g.y-g.lastY;
    if(Math.hypot(dx,dy)<4&&!g.moved)return;g.moved=true;
    if(g.local==='height'){const raw=g.h+dy,excess=g.collapsed?Math.max(0,dy):Math.max(0,86-raw),elastic=Math.min(16,excess*.4);root.classList.toggle('__vwb_panel_elastic',elastic>.01);root.style.setProperty('--vwb-panel-elastic',elastic+'px');byId('__vwb_resize_handle').classList.toggle('gesture-armed',excess>=40);if(!g.collapsed){const h=clamp(raw,86,g.maxH);root.style.setProperty('--vwb-panel-height',h+'px');drawer.style.height=Math.max(1,h+g.chrome-elastic)+'px';}}
    else{const w=clamp(g.w-2*dx,Math.min(560,doc.documentElement.clientWidth-6),doc.documentElement.clientWidth-6);root.style.setProperty('--vwb-panel-width',w+'px');root.classList.toggle('__vwb_width_compact',w<=900);root.classList.toggle('__vwb_width_small',w<=680);const grip=byId('__vwb_width_grip');grip.classList.toggle('inside',(doc.documentElement.clientWidth-w)/2<9);grip.classList.toggle('at-limit',(doc.documentElement.clientWidth-w)/2<9);trackGrip(g.lastX,g.lastY);}
    localLayout(true);
    const tip=byId('__vwb_action_tip');if(g.local==='height'&&tip){const hr=byId('__vwb_resize_handle').getBoundingClientRect(),excess=g.collapsed?Math.max(0,dy):Math.max(0,86-g.h-dy),armed=excess>=40;tip.classList.add('show');tip.classList.toggle('vwb-gesture-ready',armed);const label=armed?(g.collapsed?'✓ Relâchez pour déployer VWB':'✓ Relâchez pour réduire VWB'):excess>0?(g.collapsed?'Tirez vers le haut pour déployer':'Tirez vers le bas pour réduire')+' · '+Math.round(excess)+'/40 px':g.collapsed?'Glisser vers le haut pour déployer VWB':'Hauteur VWB : '+Math.round(clamp(g.h+dy,86,g.maxH))+' px / '+Math.round(g.maxH)+' px maximum';if(tip.textContent!==label)tip.textContent=label;tip.style.left=Math.max(4,hr.left+hr.width/2-tip.offsetWidth/2)+'px';tip.style.top=Math.max(3,hr.top-tip.offsetHeight-8)+'px';}
    queueAvatar();
  }
  function finishGeometry(e,coords){const g=gesture;if(!g?.local)return;const released=e.type==='pointerup';if(released){g.lastX=e.clientX;g.lastY=e.clientY;paintGeometry();}if(localFrame)caf(localFrame);localFrame=0;gesture=null;host.classList.remove('__vwb_menu_grabbing');byId('__vwb_resize_handle')?.classList.remove('dragging','__vwb_grip_pressed','gesture-armed');byId('__vwb_width_grip')?.classList.remove('dragging');byId('__vwb_root')?.classList.remove('__vwb_width_dragging');awaitGesture=g.serial;clearTimeout(gestureTimeout);
    // Width needs a final move, height's original release also reapplies the final position.
    send(g.el,released?'pointerup':'pointercancel',{...coords,pointerId:g.id,gestureEnd:g.serial,localWidth:g.local==='width',geometryWidth:released&&g.moved&&g.local==='width'?Math.round(byId('__vwb_root').getBoundingClientRect().width):undefined,geometryHeight:released&&g.moved&&g.local==='height'&&!g.collapsed?Math.round(clamp(g.h+g.y-g.lastY,86,g.maxH)):undefined,geometryArmed:g.local==='height'&&(g.collapsed?g.y-g.lastY:86-g.h-g.y+g.lastY)>=40});
    if(g.local==='width'){if(released&&!g.moved){const t=performance.now();if(lastWidthClick&&t-lastWidthClick.t<=500&&Math.hypot(g.x-lastWidthClick.x,g.y-lastWidthClick.y)<=8){send(g.el,'dblclick',{...coords,button:0,detail:2});lastWidthClick=null;}else lastWidthClick={t,x:g.x,y:g.y};}else lastWidthClick=null;}
    gestureTimeout=setTimeout(()=>{awaitGesture=0;for(const rec of records.values())rec.rev=undefined;const u=queuedUi;queuedUi=null;if(u)render(u);api.postMessage({type:'ready'});},1400);
  }
  function init(){
    doc=frame.contentDocument;if(!doc||!doc.body)return false;
    doc.documentElement.style.cssText='margin:0;width:100%;height:100%;overflow:hidden';doc.body.style.cssText='margin:0;width:100%;height:100%;overflow:hidden;background:#181e26';
    host=doc.createElement('vwb-isolated-root');host.style.cssText='display:block;position:fixed;inset:0;pointer-events:none;z-index:2147483647';doc.body.replaceChildren(host);shadow=host.attachShadow({mode:'open'});const style=doc.createElement('style');style.textContent=css+'\n:host(.__vwb_menu_grabbing) #__vwb_zoom_dock,:host(.__vwb_menu_grabbing) #__vwb_url_dock{transition:none!important;animation:none!important}';shadow.append(style);
    function target(e){return e.composedPath().find(n=>nodeKeys.has(n)&&n.nodeType===1);}
    doc.addEventListener('pointermove',e=>{if(!gesture?.local)trackGrip(e.clientX,e.clientY);const b=target(e)?.closest('#__vwb_brand_name');if(b&&!b.classList.contains('__vwb_developer_title')&&!e.buttons)beginLocalBrand(b,e.clientX);else if(!b||e.buttons)endLocalBrand();},{capture:true,passive:true});
    doc.defaultView.addEventListener('blur',()=>{endLocalBrand();localEngine?.stop();});doc.defaultView.addEventListener('focus',syncLocalBrand);doc.addEventListener('visibilitychange',syncLocalBrand);doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>{localEngine?.sync();if(localBrand){endLocalBrand();}});
    doc.documentElement.addEventListener('pointerleave',()=>{if(!gesture?.local)resetGrip();endLocalBrand();});
    const coords=e=>{const hover=/^(pointer|mouse)(over|out|enter|leave|move)$/.test(e.type)&&!e.buttons,t=hover?target(e):null,r=t?.getBoundingClientRect(),hit=hover?shadow.elementFromPoint?.(e.clientX,e.clientY):null;return {hover:hover?(nodeKeys.get(hit)||0):undefined,rx:r?.width?(e.clientX-r.left)/r.width:undefined,ry:r?.height?(e.clientY-r.top)/r.height:undefined,x:e.clientX,y:e.clientY,button:e.button,buttons:e.buttons,detail:e.detail,ctrl:e.ctrlKey,shift:e.shiftKey,alt:e.altKey,meta:e.metaKey,related:nodeKeys.get(e.relatedTarget)||0,pointerId:e.pointerId||1};};
    // Capture on the stable document root, never on a marker moving under the pointer.
    for(const type of ['pointermove','pointerup','pointercancel'])doc.addEventListener(type,e=>{if(!gesture?.local||e.pointerId!==gesture.id)return;if(type==='pointermove'){gesture.lastX=e.clientX;gesture.lastY=e.clientY;if(!localFrame)localFrame=raf(paintGeometry);}else finishGeometry(e,coords(e));e.stopPropagation();},{capture:true});
    doc.documentElement.addEventListener('lostpointercapture',e=>{if(gesture?.local&&e.pointerId===gesture.id)finishGeometry({type:'pointercancel'},coords(e));});
    for(const type of ['click','dblclick','contextmenu','pointerdown','pointerup','pointermove','pointercancel','pointerover','pointerout','pointerenter','pointerleave','mouseover','mouseout','mouseenter','mouseleave','mousedown','mouseup','wheel'])shadow.addEventListener(type,e=>{
      const el=gesture&&e.pointerId===gesture.id&&['pointermove','pointerup','pointercancel'].includes(type)?gesture.el:target(e);if(!el)return;
      if(gesture?.local&&e.pointerId===gesture.id){
        if(type==='pointermove'){gesture.lastX=e.clientX;gesture.lastY=e.clientY;if(!localFrame)localFrame=raf(paintGeometry);return;}
        if(type==='pointerup'||type==='pointercancel'){finishGeometry(e,coords(e));return;}
        if(['pointerover','pointerout','pointerenter','pointerleave','mouseover','mouseout','mouseenter','mouseleave','mousedown','mouseup'].includes(type))return;
      }
      if(type==='pointerdown'&&e.button===0&&startGeometry(el,e)){lastMove=0;send(el,type,{...coords(e),localWidth:gesture.local==='width'});return;}
      if(el.closest('#__vwb_brand_name')&&!e.buttons&&['pointermove','pointerover','pointerout','pointerenter','pointerleave','mouseover','mouseout','mouseenter','mouseleave'].includes(type))return;
      if(type==='pointermove'){const now=performance.now();if(now-lastMove<24)return;lastMove=now;}
      if(type==='contextmenu')e.preventDefault();
      if(type==='pointerdown'&&e.button===0&&el.closest('#__vwb_width_grip,#__vwb_resize_handle,#__vwb_notice_drag,#__vwb_brand_name,#__vwb_fab,#__vwb_statusbar, .vwb-dock-move-grip,.vwb-url-resize,button[data-tab]')){
        gesture={id:e.pointerId,el};lastMove=0;try{el.setPointerCapture(e.pointerId);}catch(_){}
      }
      send(el,type,{...coords(e),dx:e.deltaX,dy:e.deltaY,deltaMode:e.deltaMode});
      if(gesture&&e.pointerId===gesture.id&&['pointerup','pointercancel'].includes(type))gesture=null;
      if(type==='pointerover'||type==='pointerout')queueAvatar();
    },true);
    for(const type of ['input','change'])shadow.addEventListener(type,e=>{const el=target(e);if(!el||!el.matches('input,textarea,select')||['checkbox','radio','file','password'].includes(el.type))return;if(type==='input')dirty.set(el,Date.now());else dirty.delete(el);send(el,type,{value:el.value,checked:el.checked});},true);
    for(const type of ['keydown','keyup'])shadow.addEventListener(type,e=>{if(e.key==='Tab'){if(type==='keydown'&&e.isTrusted&&e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)api.postMessage({type:'editor-tab',reverse:e.shiftKey===true});}return;}const el=target(e)||shadow.getElementById('__vwb_root');if(!el)return;if(e.key==='Enter'&&el.matches('input:not([type=button]):not([type=checkbox]),textarea')&&type==='keydown'&&!el.readOnly&&el.dataset.prop&&dirty.has(el)){dirty.delete(el);send(el,'change',{value:el.value});}send(el,type,{key:e.key,code:e.code,ctrl:e.ctrlKey,shift:e.shiftKey,alt:e.altKey,meta:e.metaKey,repeat:e.repeat});},true);
    for(const type of ['focus','blur'])shadow.addEventListener(type,e=>{const el=target(e);if(el)send(el,type);},true);
    shadow.addEventListener('scroll',e=>{const el=target(e);if(el){const old=records.get(nodeKeys.get(el))?.scroll||[0,0];if(Math.abs(el.scrollLeft-old[0])>1||Math.abs(el.scrollTop-old[1])>1)send(el,'scroll',{sx:el.scrollLeft,sy:el.scrollTop});}},true);
    shadow.addEventListener('lostpointercapture',e=>{if(gesture&&e.pointerId===gesture.id){if(gesture.local)finishGeometry({type:'pointercancel'},coords(e));else{send(gesture.el,'pointercancel',coords(e));gesture=null;}}},true);
    doc.defaultView.addEventListener('blur',()=>{if(gesture){if(gesture.local)finishGeometry({type:'pointercancel'},{pointerId:gesture.id});else{send(gesture.el,'pointercancel',{pointerId:gesture.id});gesture=null;}}endLocalBrand();resetGrip();});
    shadow.addEventListener('scroll',()=>{queueAvatar();positionLocalTips();},true);
    shadow.addEventListener('transitionend',()=>{queueAvatar();positionLocalTips();},true);
    return true;
  }
  function render(u){
    if(!u||!Array.isArray(u.roots)||!Number.isInteger(u.w)||!Number.isInteger(u.h))return;
    fit();if(!shadow&&!init())return;
    last=Date.now();
    if(localTransition&&state?.document===u.document){queuedUi=u;return;}else if(localTransition)stopLocalTransition();
    const beforePanel=capturePanel();
    if(state&&state.document===u.document&&state.selection===u.selection){
      if(gesture?.local){queuedUi=u;return;}
      if(awaitGesture&&u.gestureAck!==awaitGesture){queuedUi=u;return;}
    }
    if(awaitGesture){clearTimeout(gestureTimeout);awaitGesture=0;queuedUi=null;/* Force authoritative reconciliation of local geometry. */for(const rec of records.values())rec.rev=undefined;}
    if(state&&(state.document!==u.document||state.selection!==u.selection)&&gesture?.local){gesture=null;if(localFrame)caf(localFrame);localFrame=0;queuedUi=null;}
    const priorBrand=localBrand,priorGrip=gripPoint;

    if(!state||state.document!==u.document){localEngine?.stop();localEngine=null;engineBrand=null;dockLocal.initialized=false;for(const n of [...shadow.children])if(n.tagName!=='STYLE')n.remove();records.clear();nodeKeys=new WeakMap();focusKey=0;gesture=null;}
    state=u;last=Date.now();applying=true;const old=records,next=new Map();let total=0;
    try{
      host.className=Array.isArray(u.classes)?u.classes.filter(c=>typeof c==='string'&&c.startsWith('__vwb_')&&c!=='__vwb_dm_mirror'&&c!=='__vwb_dm_detached').join(' '):'';
      function make(r){
        if(!r||!Number.isSafeInteger(r.k)||next.has(r.k)||++total>22000)return null;
        let n=old.get(r.k)?.node;
        if(typeof r.text==='string'){if(!n||n.nodeType!==3)n=doc.createTextNode('');if(n.nodeValue!==r.text)n.nodeValue=r.text;next.set(r.k,{node:n});nodeKeys.set(n,r.k);return n;}
        if(typeof r.tag!=='string'||!tags.has(r.tag.toLowerCase()))return null;
        if(!n||n.nodeType!==1||n.localName!==r.tag)n=r.svg?doc.createElementNS('http://www.w3.org/2000/svg',r.tag):doc.createElement(r.tag);
        const previous=old.get(r.k),same=previous?.node===n&&Number.isSafeInteger(r.rev)&&previous.rev===r.rev;
        next.set(r.k,{node:n,scroll:r.scroll,rev:r.rev});nodeKeys.set(n,r.k);if(!same){const attrs=new Map();
        for(const pair of Array.isArray(r.a)?r.a:[]){if(!Array.isArray(pair)||pair.length!==2||typeof pair[0]!=='string'||typeof pair[1]!=='string')continue;const name=pair[0].toLowerCase();if(name.startsWith('on')||!common.has(name)&&!name.startsWith('aria-')&&!name.startsWith('data-')&&!(r.svg&&svgAttrs.has(name)))continue;if(name==='style'&&/url\s*\(|@import/i.test(pair[1]))continue;if(name==='type'&&['file','password','image','submit','reset'].includes(pair[1].toLowerCase()))continue;attrs.set(pair[0],pair[1]);}
        const id=attrs.get('id')||n.id,props=layoutOwned[id]||[],classes=layoutClasses[id]||[];
        if(previous?.node===n&&props.length){const scratch=doc.createElement('span');scratch.style.cssText=attrs.get('style')||'';for(const k of props){const v=n.style.getPropertyValue(k);if(v)scratch.style.setProperty(k,v,n.style.getPropertyPriority(k));else scratch.style.removeProperty(k);}attrs.set('style',scratch.style.cssText);}
        if(previous?.node===n&&classes.length){const cs=new Set((attrs.get('class')||'').split(/\s+/).filter(Boolean));for(const c of classes){if(n.classList.contains(c))cs.add(c);else cs.delete(c);}attrs.set('class',[...cs].join(' '));}
        if(id==='__vwb_brand_name'&&previous?.node===n){for(const k of ['data-vwb-brand-effect','data-vwb-brand-intensity']){if(n.hasAttribute(k))attrs.set(k,n.getAttribute(k));else attrs.delete(k);}}
        for(const a of [...n.attributes])if(!attrs.has(a.name))n.removeAttribute(a.name);for(const [k,v] of attrs)if(n.getAttribute(k)!==v)n.setAttribute(k,v);}
        const kids=(Array.isArray(r.c)?r.c:[]).map(make).filter(Boolean);const extra=n=>n?.nodeType===1&&n.classList.contains('vwb-brand-extra');const nextReal=n=>{while(extra(n))n=n.nextSibling;return n;};let at=nextReal(n.firstChild);for(const c of kids){if(c!==at)n.insertBefore(c,at);at=nextReal(c.nextSibling);}while(at){const gone=at;at=nextReal(at.nextSibling);gone.remove();}
        if(typeof r.v==='string'&&'value' in n){if(n.value===r.v)dirty.delete(n);else if(!dirty.has(n)||Date.now()-dirty.get(n)>1400)n.value=r.v;}
        if(typeof r.checked==='boolean'&&'checked' in n)n.checked=r.checked;
        if(r.scroll||old.get(r.k)?.scroll){const pos=r.scroll||[0,0];if(n.scrollLeft!==pos[0])n.scrollLeft=pos[0];if(n.scrollTop!==pos[1])n.scrollTop=pos[1];}
        return n;
      }
      const roots=u.roots.map(make).filter(Boolean);let at=shadow.firstChild?.nextSibling;for(const n of roots){if(n!==at)shadow.insertBefore(n,at||null);at=n.nextSibling;}while(at){const gone=at;at=at.nextSibling;gone.remove();}records=next;
      if(doc.hasFocus()&&u.focus&&u.focus!==focusKey){const n=records.get(u.focus)?.node;if(n&&n.matches('input,textarea,select'))try{n.focus({preventScroll:true});}catch(_){}}
      focusKey=u.focus||0;document.getElementById('dmshow').hidden=!u.hidden;fit();localLayout();clampFabLocal();positionLocalTips();animatePanel(beforePanel);syncLocalBrand();queueAvatar();frame.classList.remove('waiting');status.textContent='DM V2 · interface détachée · connecté';
      if(priorBrand?.isConnected&&!priorBrand.classList.contains('__vwb_developer_title')){priorBrand.classList.add('__vwb_brand_hover');paintBrand(brandParts(priorBrand),priorBrand,brandX,performance.now(),reduced());}else if(priorBrand)endLocalBrand();
      if(priorGrip){gripPoint=priorGrip;if(!gripFrame)gripFrame=raf(gripTick);}

    }catch(error){status.textContent='DM V2 · erreur de synchronisation';}finally{applying=false;}
  }
  window.addEventListener('message',e=>{const m=e.data;if(m?.type==='ui')render(m.ui);else if(m?.type==='state'){if(m.state?.available===false)status.textContent='DM : aperçu externe non pris en charge';else if(state&&m.state?.document===state.document)last=Date.now();}else if(m?.type==='feedback')status.textContent=String(m.message||'Synchronisation en cours');});
  document.getElementById('dmclose').title='Rattacher · Maj + clic : revenir à l’aperçu associé';document.getElementById('dmclose').onclick=e=>api.postMessage({type:'close',revealPreview:e.shiftKey===true});document.getElementById('dmreveal').onclick=()=>api.postMessage({type:'reveal-preview'});document.getElementById('dmshow').onclick=()=>{const fab=byId('__vwb_fab');if(fab)send(fab,'click');};window.addEventListener('resize',()=>{fit();if(doc&&state){raf(()=>{localLayout(!!gesture?.local);clampFabLocal();positionLocalTips();queueAvatar();});}});setInterval(()=>{if(state&&Date.now()-last>2200)status.textContent='DM V2 · liaison en attente…';},400);api.postMessage({type:'ready'});
}

// DM V3 experimental: instantiate the existing client runtime in a blank local stage.
// This UI never fetches the site, never replays input events, and never receives page HTML.
function detachedNativeHtml(session){
  const nonce=crypto.randomBytes(16).toString('base64');
  const conf={...clientConfiguration(),detachedNative:true,entryFileName:session.entryHtml?path.basename(session.entryHtml):'',detachedIdle:!!session.dmIdle,phpPreview:!!session.phpMode,phpInternalSource:!!session.phpInternalSource,phpDockerOffline:!!session.phpDockerOffline,dmLayout:session.detached?.layout||dmLayoutState(session),globalDrawerHeight:undefined};
  const code=session.dmIdle?'':clientScript(conf).replace(/<\/script/gi,'<\\/script');
  const inner='<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>html,body{height:100%;margin:0;overflow:hidden;background:#181e26}</style><style id="__vwb_overlay_styles">'+overlayCss()+'</style></head><body><script nonce="'+nonce+'">'+code+'</script></body></html>';
  const payload=JSON.stringify(session.dmIdle?'':inner).replace(/</g,'\\u003c');
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; frame-src about: 'self'; img-src data:"><style>html,body{height:100%;margin:0;overflow:hidden;background:var(--vscode-editor-background,#181e26);color:var(--vscode-editor-foreground,#dce7f3);font:12px system-ui}#dmbar{position:absolute;top:8px;left:50%;transform:translateX(-50%);z-index:2;display:flex;flex-direction:column;align-items:center;gap:5px;width:max-content;max-width:calc(100% - 24px)}#dmbar,#dmbar *{-webkit-user-select:none;user-select:none}#dmstatus{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:#202936;border:1px solid #536173;border-radius:7px;padding:5px 12px;color:#dce7f3}button{font:inherit;color:inherit;background:#344054;border:1px solid #536173;border-radius:5px;padding:4px 10px;cursor:pointer}#dmactions{display:flex;flex-wrap:wrap;justify-content:center;gap:4px}#stage{position:absolute;inset:0;overflow:hidden}#projection{width:100%;height:100%;border:0;display:block}#dmchooser,#dmnotice{position:absolute;z-index:4;left:50%;transform:translateX(-50%);width:min(520px,calc(100% - 24px));box-sizing:border-box;background:rgba(18,21,26,.98);border:1px solid #46505d;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border-radius:8px;color:#dce7f3;box-shadow:0 6px 24px #0005}#dmchooser{padding:10px;max-height:calc(100% - 100px);overflow:auto;opacity:0;translate:0 6px;transition:opacity .17s ease,translate .17s cubic-bezier(.16,1,.3,1);user-select:none}#dmchooser.open{opacity:1;translate:0 0}#dmchooser:not(.open){pointer-events:none}#dmchooser.open .item{animation:dmRowIn .16s cubic-bezier(.16,1,.3,1) both;animation-delay:var(--dm-row-delay,0ms)}@keyframes dmRowIn{from{opacity:0;translate:0 5px}to{opacity:1;translate:0 0}}#dmchooser .item:not(.current){cursor:pointer;border-radius:5px;transition:background .12s ease}#dmchooser .item:not(.current):hover,#dmchooser .item:not(.current):focus-within{background:#2b3c51}#dmchooser .row-hit{display:grid;gap:4px;text-align:left;width:100%;background:transparent;border:0;padding:0;white-space:normal;overflow-wrap:anywhere;cursor:pointer}#dmchooser .row-hit:focus-visible{outline:2px solid #79b4ff;outline-offset:3px}#dmchooser .row-action{font-size:11px;color:#a6cfff}#dmchooser .controls button:hover{background:#42536a}@media(prefers-reduced-motion:reduce){#dmchooser{transition:none}#dmchooser.open .item{animation:none}}#dmchooser[hidden],#dmnotice[hidden]{display:none}#dmchooser .heading{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}#dmchooser .item{padding:8px;border-top:1px solid #3c495c;display:grid;gap:4px}#dmchooser .item.current{background:#26364b;border-radius:5px}#dmchooser .detail{font-size:11px;color:#aab8ca;overflow-wrap:anywhere}#dmchooser .controls{display:flex;flex-wrap:wrap;gap:4px}#dmnotice{padding:10px;text-align:center;pointer-events:none;transition:opacity .15s,translate .15s}#dmnotice.fading{opacity:0;translate:0 4px}#dmchooser:not([hidden]){display:flex;flex-direction:column;overflow:hidden}#dmrows{min-height:0;overflow:auto;scrollbar-width:thin;overscroll-behavior:contain}#dmchooser .heading{gap:8px;flex-shrink:0}#dmcount{font-size:11px;color:#aab8ca;margin-left:auto}#dmfilters{display:grid;gap:7px;margin-bottom:8px;flex-shrink:0}#dmsearch{min-width:0;width:100%;box-sizing:border-box;font:inherit;color:#e1e7ef;background:#141c27;border:1px solid #536173;border-radius:5px;padding:7px 9px;user-select:text;-webkit-user-select:text}#dmsearch:focus{outline:1px solid #79b4ff;outline-offset:1px}#dmfilterbuttons{display:flex;gap:4px}#dmfilterbuttons button[aria-pressed=true]{background:#263c57;border-color:#79b4ff;color:#dcecff}#dmchooser .section{font-size:10px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#aab8ca;padding:9px 5px 5px}#dmchooser .row-title{display:flex;gap:7px;align-items:flex-start}#dmchooser .row-title strong{min-width:0;overflow-wrap:anywhere}#dmchooser .file-type{font-size:10px;border-radius:4px;padding:2px 5px;background:#423225;color:#f4c299;flex:none}#dmchooser .file-type.php{background:#382c4b;color:#dac6ff}#dmchooser .empty{color:#aab8ca;padding:12px 5px;text-align:center}#dmbar{box-sizing:border-box;z-index:3;gap:0;pointer-events:none}#dmbarcontent{position:relative;display:flex;flex-direction:column;align-items:center;gap:5px;max-width:100%;box-sizing:border-box;background:#202936;border:1px solid #536173;border-radius:8px;padding:5px;box-shadow:0 6px 24px #0005;pointer-events:auto;opacity:1;translate:0 0;transition:opacity .18s ease,translate .22s cubic-bezier(.22,.8,.25,1)}#dmbar.dm-search-open{visibility:hidden!important;pointer-events:none!important}#dmbar.dm-collapsed{top:3px}#dmbar.dm-collapsed #dmbarcontent{display:none}#dmbar.dm-preparing #dmbarcontent,#dmbar.dm-closing #dmbarcontent{opacity:0;translate:0 -14px;pointer-events:none}#dmbar.dm-preparing #dmbarcontent *,#dmbar.dm-closing #dmbarcontent *{pointer-events:none}#dmtrigger{display:none;box-sizing:border-box;width:44px;height:26px;padding:0;align-items:center;justify-content:center;color:#a6cfff;background:#202936d9;pointer-events:auto;transition:background .15s ease,color .15s ease}#dmtrigger svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}#dmtrigger:hover,#dmtrigger:focus-visible{background:#344054;color:#e1efff}#dmbar.dm-collapsed #dmtrigger{display:flex}#dmbar.dm-preparing #dmtrigger{display:flex;position:absolute;top:-5px;left:50%;transform:translateX(-50%);z-index:1}#dmpin{position:absolute;top:100%;left:50%;transform:translateX(-50%);display:flex;align-items:center;justify-content:center;gap:5px;min-height:20px;padding:2px 8px;border:1px solid #536173;border-radius:0 0 5px 5px;background:#202936;color:#a6cfff;font-size:10px;opacity:0;translate:0 3px;pointer-events:none;transition:opacity .15s ease,translate .15s cubic-bezier(.22,.8,.25,1)}#dmbar.dm-hover:not(.dm-preparing):not(.dm-closing):not(.dm-collapsed) #dmpin,#dmbar:not(.dm-preparing):not(.dm-closing) #dmpin:focus-visible,#dmbar:not(.dm-preparing):not(.dm-closing) #dmbarcontent:has(:focus-visible) #dmpin{opacity:1;translate:0 0;pointer-events:auto}#dmpin:hover{background:#344054}#dmpin svg{width:13px;height:13px;stroke:currentColor;fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}#dmpin[aria-pressed=false] svg{transform:rotate(45deg)}@media(prefers-reduced-motion:reduce){#dmbarcontent,#dmpin{transition:none}}#dmchooser .item{position:relative}#dmchooser .item.closable{padding-right:39px}#dmchooser .row-close{position:absolute;right:7px;top:7px;width:25px;height:25px;display:grid;place-items:center;padding:0;background:#29384b;border-color:#536173}#dmchooser .row-close:hover{color:#ffb1b1;border-color:#bd7575}#dmchooser .row-close svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round}#dmrowtip{position:fixed;z-index:6;pointer-events:none;max-width:calc(100vw - 16px);padding:9px 11px;border-radius:9px;border:1px solid #526d90;background:linear-gradient(155deg,rgba(31,43,60,.985),rgba(15,22,33,.985));color:#ebf5ff;box-shadow:0 13px 38px #0008,inset 0 1px 0 #ffffff12;font:500 11px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;opacity:0;visibility:hidden;transform:translateY(5px) scale(.98);transition:opacity .17s ease,transform .17s ease,visibility .17s;backdrop-filter:blur(14px)}#dmrowtip.show{opacity:1;visibility:visible;transform:translateY(0) scale(1)}@media(prefers-reduced-motion:reduce){#dmrowtip{transition:none}}#dmactions>button{display:inline-flex;align-items:center;justify-content:center;gap:6px;max-width:100%;transition:background .16s ease,border-color .16s ease,color .16s ease}#dmactions>button svg{width:16px;height:16px;flex:none;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;overflow:visible}#dmactions>button .dm-icon-motion{transform-box:fill-box;transform-origin:center;transition:transform .22s cubic-bezier(.22,.8,.25,1)}#dmactions>button:not(:disabled):is(:hover,:focus-visible){background:#42536a;border-color:#789ac0;color:#e5f1ff}#dmclose:not(:disabled):is(:hover,:focus-visible) .dm-icon-motion{transform:translate(-1.8px,1.8px)}#dmreveal:not(:disabled):is(:hover,:focus-visible) .dm-icon-motion{transform:translateX(2px)}#dmswitch:not(:disabled):is(:hover,:focus-visible) .dm-icon-motion{transform:scale(1.3)}#dmswitch[aria-expanded=true]{background:#263c57;border-color:#79b4ff;color:#dcecff}@media(prefers-reduced-motion:reduce){#dmactions>button,#dmactions>button .dm-icon-motion{transition:none}#dmactions>button .dm-icon-motion{transform:none!important}}button:disabled{opacity:.45;cursor:default}body.dm-idle #stage,body.dm-idle #dmclose,body.dm-idle #dmreveal,body.dm-idle #dmpin,body.dm-idle #dmtrigger{display:none!important}body.dm-idle #dmactions{justify-content:center}</style></head><body${session.dmIdle?' class="dm-idle"':''}><div id="dmbar" data-vscode-context='{"preventDefaultContextMenuItems":true}'><button id="dmtrigger" type="button" aria-label="Afficher le bandeau DM" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5l8 7 8-7M4 11l8 7 8-7"/></svg></button><div id="dmbarcontent"><span id="dmstatus" role="status">DM V3 · moteur original · expérimental</span><div id="dmactions"><button id="dmclose" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-8"/><path class="dm-icon-motion" d="M21 3l-9 9M12 6v6h6"/></svg><span>Rattacher</span></button><button id="dmreveal" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/><path class="dm-icon-motion" d="M9 10.5h6M12.5 8l2.5 2.5-2.5 2.5"/></svg><span>Afficher l’aperçu dans VS Code</span></button><button id="dmswitch" type="button" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h8l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM15 3v5h4M3 7v12"/><path class="dm-icon-motion" d="m10 11-2 2 2 2m4-4 2 2-2 2"/></svg><span>Fichiers web</span></button></div><button id="dmpin" type="button" aria-pressed="true" title="Épingler ou masquer automatiquement le bandeau DM"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 3H8l1 7-3 3v2h12v-2l-3-3 1-7M12 15v6"/></svg><span>Épinglé</span></button></div></div><div id="dmchooser" data-vscode-context='{"preventDefaultContextMenuItems":true}' hidden inert><div class="heading"><strong>Fichiers web ouverts</strong><span id="dmcount" aria-live="polite"></span><button id="dmchooserclose" aria-label="Fermer">×</button></div><div id="dmfilters"><input id="dmsearch" data-vscode-context='{"preventDefaultContextMenuItems":false}' type="search" placeholder="Rechercher un titre, un fichier…" aria-label="Rechercher un fichier web" autocomplete="off" spellcheck="false"><div id="dmfilterbuttons" role="group" aria-label="Type de fichier"><button data-kind="all" aria-pressed="true">Tous</button><button data-kind="HTML" aria-pressed="false">HTML</button><button data-kind="PHP" aria-pressed="false">PHP</button></div></div><div id="dmrows"></div></div><div id="dmnotice" role="status" aria-live="polite" hidden></div><div id="stage"><iframe id="projection" tabindex="-1" title="Moteur original VWB"></iframe></div><script nonce="${nonce}">(${detachedNativeShell.toString()})(${payload},${!!session.dmIdle},${JSON.stringify({version:1,entry:session.dmIdle?"":session.entryHtml||"",layout:session.detached?.layout||{}}).replace(/</g,"\\u003c")},(${require(path.join(__dirname,'..','src/extension/update-popup.js')).mountUpdatePopup.toString()}),(${require(path.join(__dirname,'..','src/extension/settings-center.js')).mountSettingsCenter.toString()}));</script></body></html>`;
}
function detachedNativeShell(html,idle=false,persisted=null,mountUpdatePopup=null,mountSettingsCenter=null){
  const api=acquireVsCodeApi(),frame=document.getElementById('projection'),bar=document.getElementById('dmbar'),stage=document.getElementById('stage'),status=document.getElementById('dmstatus');
  let updatePopup=null;
  let updatePopupOpen=false;
  let settingsPopup=null;
  let latest=null,ready=false,connected=false;
  const stored=persisted||api.getState?.()?.vwbDm||null;
  function saveDmState(){if(stored)api.setState?.({...api.getState?.(),vwbDm:stored});}
  saveDmState();
  const send=m=>api.postMessage(m);
  function caption(){if(idle){status.textContent='DM V3 · Aucun aperçu associé';return;}const name=latest?.pageName||latest?.address?.split('/').pop()||'aperçu';status.textContent='DM V3 · '+(connected?(latest?.available?'connecté':'aperçu indisponible'):'connexion / reconnexion…')+' · '+name;}
  const chooser=document.getElementById('dmchooser'),notice=document.getElementById('dmnotice'),rowsHost=document.getElementById('dmrows'),switchButton=document.getElementById('dmswitch');
  let noticeTimer=0,noticeHide=0,chooserTimer=0,chooserOpen=false,chooserFrame=0,chooserPending=false,rowsCache=[],kindFilter="all";
  const search=document.getElementById("dmsearch"),filterButtons=[...document.querySelectorAll("#dmfilterbuttons button")],count=document.getElementById("dmcount");
  const closeTip=document.createElement('div');closeTip.id='dmrowtip';closeTip.setAttribute('role','tooltip');document.body.append(closeTip);
  function hideCloseTip(){closeTip.classList.remove('show');}
  function showCloseTip(b){closeTip.textContent='Fermer l’aperçu';const r=b.getBoundingClientRect(),w=closeTip.offsetWidth,h=closeTip.offsetHeight;closeTip.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+(r.width-w)/2))+'px';closeTip.style.top=(r.top>=h+12?r.top-h-7:r.bottom+7)+'px';closeTip.classList.add('show');}
  rowsHost.addEventListener('scroll',hideCloseTip);window.addEventListener('resize',hideCloseTip);
  function closeChooser(after){hideCloseTip();if(!chooserOpen&&!chooserPending)return;chooserPending=false;send({type:'chooser-closed'});if(!chooserOpen)return;chooserOpen=false;clearTimeout(chooserTimer);cancelAnimationFrame(chooserFrame);chooser.classList.remove('open');chooser.inert=true;switchButton.setAttribute('aria-expanded','false');chooserTimer=setTimeout(()=>{if(!chooserOpen){chooser.hidden=true;hideBarSoon();if(typeof after==='function')after();}},matchMedia('(prefers-reduced-motion: reduce)').matches?0:180);}
  function showChooser(){clearTimeout(chooserTimer);cancelAnimationFrame(chooserFrame);chooserOpen=true;chooser.hidden=false;chooser.inert=false;chooser.classList.remove('open');void chooser.offsetHeight;chooserFrame=requestAnimationFrame(()=>{if(chooserOpen)chooser.classList.add('open');});switchButton.setAttribute('aria-expanded','true');}
  function showNotice(message){clearTimeout(noticeTimer);clearTimeout(noticeHide);notice.textContent=String(message||'').slice(0,240);notice.hidden=false;notice.classList.remove('fading');noticeTimer=setTimeout(()=>{notice.classList.add('fading');noticeHide=setTimeout(()=>{notice.hidden=true;},160);},3000);}
  function renderRows(rows,initial=false){
    if(!chooserOpen&&!chooserPending)return;
    rowsCache=rows;chooserPending=false;
    if(initial){search.value='';kindFilter='all';filterButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind==='all')));}
    drawRows(initial);if(!chooserOpen)showChooser();
  }
  function drawRows(animate=false){
    const previousScroll=rowsHost.scrollTop,focused=document.activeElement?.closest?.('.item')?.dataset.id,focusedClose=document.activeElement?.classList.contains('row-close');
    hideCloseTip();rowsHost.replaceChildren();let index=0;
    const query=search.value.trim().toLocaleLowerCase(),kindOf=row=>row.kind||(/\.php$/i.test(row.name)?'PHP':'HTML');
    const matches=row=>(kindFilter==='all'||kindOf(row)===kindFilter)&&(!query||[row.title,row.name,row.path].join(' ').toLocaleLowerCase().includes(query));
    const filtered=rowsCache.filter(matches);count.textContent=filtered.length===rowsCache.length?rowsCache.length+' fichier(s)':filtered.length+' / '+rowsCache.length;
    const groups=[['Aperçu actuel',rowsCache.filter(r=>r.current)],['Aperçus déjà ouverts',filtered.filter(r=>!r.current&&!r.unopened)],['Fichiers sans aperçu',filtered.filter(r=>!r.current&&r.unopened)]];
    for(const [heading,rows] of groups){
      if(!rows.length)continue;
      const section=document.createElement('div');section.className='section';section.textContent=heading;rowsHost.append(section);
      for(const row of rows){
        const item=document.createElement('div');item.className='item'+(row.current?' current':'');item.dataset.id=row.id;item.style.setProperty('--dm-row-delay',Math.min(index++,8)*22+'ms');if(!animate)item.style.animation='none';
        const select=mode=>{if(!chooserOpen)return;closeChooser(()=>send({type:'switch-target',id:row.id,mode}));};
        const title=document.createElement('div');title.className='row-title';const type=document.createElement('span');type.className='file-type'+(kindOf(row)==='PHP'?' php':'');type.textContent=kindOf(row);const name=document.createElement('strong');name.textContent=row.title===row.name?row.name:row.title+' · '+row.name;title.append(type,name);
        const detail=document.createElement('div');detail.className='detail';detail.textContent=(row.current?'Contrôlé ici':row.unopened?'Sans aperçu':row.detached?'Autre DM ouvert':'Aperçu classique')+' — '+row.path;
        if(row.current){item.append(title,detail);item.setAttribute('aria-current','true');}
        else{
          const mode=row.unopened?'open':row.detached?'merge':'reuse',label=row.unopened?'Ouvrir l’aperçu et contrôler ici':row.detached?'Regrouper ici (ferme son DM)':'Contrôler ici';
          const hit=document.createElement('button');hit.type='button';hit.className='row-hit';hit.setAttribute('aria-label',label+' : '+name.textContent);hit.append(title,detail);const action=document.createElement('span');action.className='row-action';action.textContent=label;hit.append(action);hit.onclick=e=>{e.stopPropagation();select(mode);};item.append(hit);item.onclick=()=>select(mode);
          if(row.detached){const controls=document.createElement('div');controls.className='controls';const b=document.createElement('button');b.type='button';b.textContent='Ouvrir son DM';b.onclick=e=>{e.stopPropagation();select('focus');};controls.append(b);item.append(controls);}
        }
        if(!row.unopened){const b=document.createElement('button');b.type='button';b.className='row-close';b.setAttribute('aria-label','Fermer l’aperçu : '+name.textContent);b.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>';b.addEventListener('pointerenter',()=>showCloseTip(b));b.addEventListener('pointerleave',hideCloseTip);b.addEventListener('focus',()=>showCloseTip(b));b.addEventListener('blur',hideCloseTip);b.onclick=e=>{e.stopPropagation();hideCloseTip();if(chooserOpen){b.disabled=true;send({type:'close-preview',id:row.id});setTimeout(()=>{if(b.isConnected)b.disabled=false;},1000);}};item.append(b);item.classList.add('closable');}
        rowsHost.append(item);if(focused===row.id)(item.querySelector(focusedClose?'.row-close':'button')||item.querySelector('button'))?.focus({preventScroll:true});
      }
    }
    if(!filtered.some(r=>!r.current)){const empty=document.createElement('div');empty.className='empty';empty.textContent=rowsCache.length?'Aucun autre fichier correspondant.':'Aucun fichier web ouvert.';rowsHost.append(empty);}
    rowsHost.scrollTop=animate?0:previousScroll;
  }
  // Suppress native context menus only on the DM chrome, never on text inputs.
  for(const area of [bar,chooser])area.addEventListener('contextmenu',e=>{if(e.target.closest?.('input,textarea,[contenteditable=true]'))return;e.preventDefault();e.stopPropagation();},{capture:true});
  search.addEventListener('input',()=>drawRows());filterButtons.forEach(b=>b.onclick=()=>{kindFilter=b.dataset.kind;filterButtons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));drawRows();});
  switchButton.onclick=()=>{if(chooserOpen||chooserPending)closeChooser();else{clearTimeout(chooserTimer);chooser.hidden=true;chooserPending=true;send({type:'switch-preview'});}};
  document.getElementById('dmchooserclose').onclick=closeChooser;
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(chooserOpen||chooserPending)){closeChooser();switchButton.focus();}});
  document.addEventListener('pointerdown',e=>{if((chooserOpen||chooserPending)&&!chooser.contains(e.target)&&!switchButton.contains(e.target))closeChooser();});
  frame.addEventListener('load',()=>{try{frame.contentDocument.addEventListener('pointerdown',closeChooser,{capture:true});}catch(_){}});
  const pin=document.getElementById('dmpin'),trigger=document.getElementById('dmtrigger'),barContent=document.getElementById('dmbarcontent');
  let pinned=idle||(stored?.layout?.__vwb_dm_pinned!==undefined?stored.layout.__vwb_dm_pinned!=='0':api.getState?.()?.dmPinned!==false),barOpen=pinned,barTimer=0,motionTimer=0,zoneKey='',barPhase=pinned?'open':'collapsed',pointer=null;
  // Use the unanimated layout rectangle, not the moving content hitbox. The
  // small corridor connects the trigger, header and pin without capturing clicks.
  function inside(r,x,y,pad=0){return x>=r.left-pad&&x<=r.right+pad&&y>=r.top-pad&&y<=r.bottom+pad;}
  function inBarZone(){if(!pointer)return false;const {x,y}=pointer;const r=bar.getBoundingClientRect();if(barPhase==='collapsed')return inside(trigger.getBoundingClientRect(),x,y);const center=(r.left+r.right)/2;return inside(r,x,y,5)||(Math.abs(x-center)<=Math.max(28,pin.offsetWidth/2+3)&&y>=r.bottom-2&&y<=r.bottom+pin.offsetHeight+6);}
  function updateHover(inZone=inBarZone()){const over=!idle&&barPhase==='open'&&inZone;bar.classList.toggle('dm-hover',over);return over;}
  function clearBarTimer(){clearTimeout(barTimer);barTimer=0;}
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function fit(force=false){
    const r=bar.getBoundingClientRect(),saved=barContent.style.cssText;
    let openWidth=barContent.offsetWidth,openHeight=barContent.offsetHeight,pinHeight=pin.offsetHeight;
    if(barPhase==='collapsed'){barContent.style.cssText+=';display:flex!important;position:absolute!important;visibility:hidden!important;width:max-content!important;max-width:calc(100vw - 24px)!important;';openWidth=barContent.offsetWidth;openHeight=barContent.offsetHeight;pinHeight=pin.offsetHeight;barContent.style.cssText=saved;}
    const pinSpace=Math.max(22,pinHeight+6),bottom=Math.ceil(r.bottom)+(idle||barPhase==='collapsed'?0:pinSpace),top=bottom+8+'px';
    chooser.style.top=top;chooser.style.maxHeight='max(0px, calc(100% - '+top+' - 12px))';
    notice.style.transition=pinned||reduced()?'opacity .17s ease,translate .17s ease':'top .32s cubic-bezier(.22,.8,.25,1),opacity .17s ease,translate .17s ease';notice.style.top=top;
    const zone={left:Math.floor(r.left),right:Math.ceil(r.right),bottom,panelLeft:Math.floor((innerWidth-openWidth)/2),panelRight:Math.ceil((innerWidth+openWidth)/2),panelBottom:8+openHeight+pinSpace};const key=JSON.stringify(zone);if(force||zoneKey!==key){zoneKey=key;if(!idle)frame.contentWindow?.postMessage({__vwbDmHeaderZone:true,zone},'*');}}
  function renderBar(){bar.classList.toggle('dm-collapsed',barPhase==='collapsed');bar.classList.toggle('dm-preparing',barPhase==='preparing');bar.classList.toggle('dm-closing',barPhase==='closing');barContent.inert=barPhase!=='open';trigger.setAttribute('aria-expanded',String(barOpen));pin.setAttribute('aria-pressed',String(pinned));pin.querySelector('span').textContent=pinned?'Épinglé':'Épingler';updateHover();fit();}
  // Reserve the final geometry before the header becomes visible. Only wait
  // for width motion if a dock currently intersects that reserved area.
  function needsDockClearance(){try{const r=bar.getBoundingClientRect(),s=frame.contentDocument.querySelector('vwb-isolated-root')?.shadowRoot;if(!s)return true;return ['__vwb_url_dock','__vwb_zoom_dock','__vwb_root'].some(id=>{const el=s.getElementById(id);if(!el||getComputedStyle(el).display==='none'||getComputedStyle(el).visibility==='hidden')return false;const b=el.getBoundingClientRect();return b.left<r.right+4&&b.right>r.left-4&&b.top<r.bottom+22&&b.bottom>r.top;});}catch(_){return true;}}
  function showBar(){clearBarTimer();if(barPhase==='open'||barPhase==='preparing')return;clearTimeout(motionTimer);barOpen=true;if(barPhase==='closing'){barPhase='open';renderBar();return;}const keyboard=trigger.matches(':focus-visible');barPhase='preparing';renderBar();const wait=!reduced()&&needsDockClearance()?300:0;
    motionTimer=setTimeout(()=>{if(barPhase!=='preparing')return;barPhase='open';renderBar();if(keyboard)pin.focus({preventScroll:true});if(!inBarZone())hideBarSoon();},wait);}
  function hideBarSoon(){if(pinned||!barOpen||barTimer||chooserOpen||chooserPending)return;barTimer=setTimeout(()=>{barTimer=0;if(pinned||chooserOpen||chooserPending||inBarZone()||bar.querySelector(':focus-visible'))return;clearTimeout(motionTimer);barOpen=false;barPhase='closing';renderBar();motionTimer=setTimeout(()=>{if(barPhase!=='closing')return;barPhase='collapsed';renderBar();},reduced()?0:230);},170);}
  function trackPointer(e,offsetX=0,offsetY=0){pointer={x:e.clientX+offsetX,y:e.clientY+offsetY};const over=inBarZone();updateHover(over);if(over){clearBarTimer();if(!e.buttons&&(barPhase==='closing'||barPhase==='collapsed'&&inside(trigger.getBoundingClientRect(),pointer.x,pointer.y)))showBar();}else hideBarSoon();}
  function leaveWindow(e){if(e.relatedTarget)return;if(e.clientX<=0||e.clientY<=0||e.clientX>=innerWidth-1||e.clientY>=innerHeight-1){pointer=null;updateHover();hideBarSoon();}}
  pin.onclick=()=>{if(idle)return;pinned=!pinned;if(stored){stored.layout.__vwb_dm_pinned=pinned?'1':'0';saveDmState();}else api.setState?.({...api.getState?.(),dmPinned:pinned});send({type:'pin-save',pinned});if(pinned)showBar();else {if(!pin.matches(':focus-visible'))pin.blur();hideBarSoon();}renderBar();};
  trigger.addEventListener('pointerenter',e=>{trackPointer(e);if(!e.buttons)showBar();});trigger.addEventListener('focusin',showBar);trigger.onclick=showBar;
  document.addEventListener('pointermove',trackPointerOuter,{passive:true,capture:true});
  function trackPointerOuter(e){trackPointer(e);}
  document.documentElement.addEventListener('pointerleave',leaveWindow,{passive:true});
  bar.addEventListener('focusin',showBar);bar.addEventListener('focusout',hideBarSoon);
  chooser.addEventListener('pointerleave',hideBarSoon);chooser.addEventListener('focusout',hideBarSoon);
  frame.addEventListener('load',()=>{bar.classList.remove('dm-search-open');fit(true);try{const doc=frame.contentDocument;doc.addEventListener('pointermove',e=>{const r=frame.getBoundingClientRect();trackPointer(e,r.left,r.top);},{passive:true,capture:true});doc.documentElement.addEventListener('pointerleave',leaveWindow,{passive:true});}catch(_){}});
  renderBar();new ResizeObserver(()=>fit()).observe(bar);window.addEventListener('resize',()=>fit(true));
  function deliver(){if(ready&&latest)frame.contentWindow.postMessage({__vwbNativeState:true,state:connected?latest:{...latest,available:false}},'*');}
  window.addEventListener('message',e=>{
    const d=e.data;if(!d||typeof d!=='object')return;
    if(e.source===frame.contentWindow){
      if(d.__vwbNativeVersionDiscovery===true){if(typeof d.id==='string'&&/^[a-z0-9-]{1,80}$/.test(d.id))api.postMessage({type:'version-discovery',id:d.id});return;}
      if(d.__vwbNativeOpenRepository===true){api.postMessage({type:'open-vwb-repository'});return;}
      if(d.__vwbNativeEditorTab===true&&typeof d.reverse==='boolean'){api.postMessage({type:'editor-tab',reverse:d.reverse});return;}
      if(d.__vwbNativeViewport===true&&typeof d.narrow==='boolean'){send({type:'viewport-narrow',narrow:d.narrow});return;}
      if(d.__vwbNativeSearchOpen===true&&typeof d.open==='boolean'){bar.classList.toggle('dm-search-open',d.open);return;}
      if(d.__vwbNativeReady===true){ready=true;fit(true);deliver();api.postMessage({type:'ready'});api.postMessage({type:'vwb-update-watch'});return;}
      if(d.__vwbDmGlobalUi===true){send({type:'global-ui-save',patch:d.patch});return;}
      if(d.__vwbDmLayout===true){if(stored){stored.layout={...d.layout,__vwb_dm_pinned:pinned?'1':'0'};saveDmState();}send({type:'layout-save',layout:d.layout});return;}
      if(d.__vwbNativeSettings===true){const a=d.anchor,r=frame.getBoundingClientRect();const anchor=a&&['left','top','right','bottom','panelTop','panelBottom'].every(k=>Number.isFinite(a[k]))?{left:a.left+r.left,right:a.right+r.left,top:a.top+r.top,bottom:a.bottom+r.top,panelTop:a.panelTop+r.top,panelBottom:a.panelBottom+r.top}:null;api.postMessage({type:'vwb-settings-request',anchor});return;}
      if(d.__vwbNativeSettingsDismiss===true){settingsPopup?.dismiss();return;}
      if(d.__vwbNativeUpdate===true){const a=d.anchor,r=frame.getBoundingClientRect();const anchor=a&&['left','top','right','bottom','panelTop','panelBottom'].every(k=>Number.isFinite(a[k]))?{left:a.left+r.left,right:a.right+r.left,top:a.top+r.top,bottom:a.bottom+r.top,panelTop:a.panelTop+r.top,panelBottom:a.panelBottom+r.top}:null;api.postMessage({type:'vwb-update-request',anchor});return;}
      if(d.__vwbNativeUpdateDismiss===true){updatePopup?.dismiss();return;}
      if(d.__vwbNativeClose===true){api.postMessage({type:'close',revealPreview:d.revealPreview===true});return;}
      if(d.__vwbNativeFocusEntry===true){send({type:'focus-entry-file'});return;}
       if(d.__vwbNativeReveal===true){send({type:'reveal-preview'});return;}
      if(d.__vwbNativeAction===true){const {action,document,selection,property,value,priority,target,additive,intermediate,direction,steps,operation,name,confirmed}=d;api.postMessage({type:'action',action,document,selection,property,value,priority,target,additive,intermediate,direction,steps,operation,name,confirmed});return;}
      return;
    }
    if(d.type==='version-discovery-result'){if(e.source!==window&&e.origin===window.origin)try{frame.contentWindow.postMessage({__vwbVersionDiscoveryResult:true,id:d.id,ok:d.ok,count:d.count},'*');}catch(_){}return;}
    if(d.command==='vwb-settings-appearance'){if(e.source!==window&&e.origin===window.origin)try{frame.contentWindow.postMessage({__vwbSettingsAppearance:true,accent:d.accent,radius:d.radius},'*');}catch(_){}return;}
    if(d.command==='vwb-settings-popup'){if(e.source!==window&&e.origin===window.origin){if(d.open===true){updatePopup?.dismiss();if(!settingsPopup&&mountSettingsCenter)settingsPopup=mountSettingsCenter((action,instance,payload)=>api.postMessage({type:'vwb-settings-action',action,instance,payload}));}settingsPopup?.receive(d);try{frame.contentWindow.postMessage({__vwbSettingsPopupOpen:true,open:d.open===true},'*');}catch(_){}}return;}
    if(d.type==='vwb-update-popup'){if(e.source!==window&&e.origin===window.origin){if(d.open===true)settingsPopup?.dismiss();if(d.open===true&&!updatePopup&&mountUpdatePopup)updatePopup=mountUpdatePopup((action,instance)=>api.postMessage({type:'vwb-update-popup-action',action,instance}));updatePopup?.receive(d);updatePopupOpen=d.open===true;try{frame.contentWindow.postMessage({__vwbUpdatePopupOpen:true,open:updatePopupOpen},'*');}catch(_){}}return;}
    if(d.type==='vwb-update-status'&&typeof d.available==='boolean'){if(e.source!==window&&e.origin===window.origin)try{frame.contentWindow.postMessage({__vwbUpdateStatus:true,available:d.available,stage:['none','download','install','reload'].includes(d.stage)?d.stage:d.available?'download':'none'},'*');}catch(_){}return;}
    if(d.type==='local-notice'){closeChooser();showNotice(d.message);return;}
    if(d.type==='preview-list'&&Array.isArray(d.rows)){renderRows(d.rows,!d.refresh);return;}
    if(d.type==='state'){latest=d.state;connected=true;caption();deliver();}
    if(d.type==='health'){const was=connected;connected=d.connected===true;caption();if(was!==connected)deliver();}
    if(d.type==='feedback')status.textContent='DM V3 · '+String(d.message||'Action refusée').slice(0,100);
  });
  const closeButton=document.getElementById('dmclose');
  const closeLabel=closeButton.querySelector('span');
  let shiftClose=false;
  function showCloseMode(shift){shiftClose=!!shift;closeButton.title=shiftClose?'Rattacher et revenir à l’aperçu VWB associé':'Rattacher · Maj + clic : revenir à l’aperçu associé';closeButton.setAttribute('aria-label',closeButton.title);if(closeLabel)closeLabel.textContent=shiftClose?'Rattacher et revenir':'Rattacher';}
  closeButton.addEventListener('pointerenter',e=>showCloseMode(e.shiftKey));
  window.addEventListener('keydown',e=>{if(e.key==='Shift')showCloseMode(true);},true);
  window.addEventListener('keyup',e=>{if(e.key==='Shift')showCloseMode(false);},true);
  window.addEventListener('blur',()=>showCloseMode(false));
  showCloseMode(false);
  closeButton.onclick=e=>api.postMessage({type:'close',revealPreview:e.shiftKey===true});
  document.getElementById('dmreveal').onclick=()=>api.postMessage({type:'reveal-preview'});
  if(idle){caption();document.getElementById('dmclose').disabled=true;document.getElementById('dmreveal').disabled=true;document.getElementById('dmpin').disabled=true;trigger.disabled=true;ready=true;api.postMessage({type:'ready'});}else frame.srcdoc=html;
}
