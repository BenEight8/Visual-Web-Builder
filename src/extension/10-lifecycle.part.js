let extensionShuttingDown=false;
// DEV.48: VS Code owns window/group placement. Rehydrate its original panels,
// never move them or reconstruct their native windows from column numbers.
function restoreWebviewsOnReload(){return vscode.workspace.getConfiguration('visualWebBuilderDev').get('restoreWebviewsOnReload',true)===true;}

 // Store file paths only, never native window ids, ports, request tokens,
 // navigation history, or DM attachment. New sessions use normal openPreviewForUri.
const FRESH_PREVIEW_KEY='visualWebBuilderDev.freshPreviewFiles.v1';
let freshPreviewRestore=null;
function freshPreviewEnabled(){return !restoreWebviewsOnReload()&&vscode.workspace.getConfiguration('visualWebBuilderDev').get('restoreFreshPreviewsOnReload',true)!==false;}
function freshPreviewPaths(raw){
  const out=[],seen=new Set();
  for(const file of Array.isArray(raw)?raw:[]){
    if(typeof file!=='string'||file.length>4096||!path.isAbsolute(file)||!/\.(?:html?|php)$/i.test(file))continue;
    const key=previewFileKey(file);if(seen.has(key))continue;seen.add(key);out.push(file);if(out.length>=40)break;
  }return out;
}
function persistOpenPreviewFiles(shutdown=false){
  if(typeof extensionContext==='undefined'||!extensionContext?.workspaceState||!freshPreviewEnabled()||!vscode.workspace.isTrusted)return;
  if(!shutdown&&(extensionShuttingDown||freshPreviewRestore))return;
  const live=[...previewSessions.values()].filter(s=>!s.disposed&&s.panel&&s.serverPort).map(s=>s.entryHtml);
  const pending=shutdown&&freshPreviewRestore?freshPreviewRestore.files.filter(f=>!freshPreviewRestore.cancelled.has(previewFileKey(f))):[];
  try{return Promise.resolve(extensionContext.workspaceState.update(FRESH_PREVIEW_KEY,freshPreviewPaths([...live,...pending]))).catch(()=>{});}catch(_){}
}
function forgetFreshPreview(file){
  if(!extensionShuttingDown&&freshPreviewRestore)freshPreviewRestore.cancelled.add(previewFileKey(file));
}
function freshVwbTab(tab){
  return ['visualWebBuilderDev.preview','visualWebBuilderDev.detached'].includes(tab?.input?.viewType);
}
function freshPreviewGroup(groups,active){
  // A group containing a real file editor is preferred. Never target a
  // group containing an old VWB tab, including an auxiliary DM window.
  const safe=groups.filter(g=>Number.isInteger(g.viewColumn)&&g.viewColumn>0&&!g.tabs?.some(freshVwbTab));
  const sources=safe.filter(g=>g.tabs?.some(t=>t.input?.uri?.scheme==='file'));
  return sources.find(g=>g===active)||sources[0]||(safe.length===1&&groups.length===1?safe[0]:null);
}
function beginFreshPreviewRestore(context){
  if(!freshPreviewEnabled()||!vscode.workspace.isTrusted||!context?.workspaceState)return;
  const files=freshPreviewPaths(context.workspaceState.get(FRESH_PREVIEW_KEY,[]));if(!files.length)return;
  const state={files,cancelled:new Set(),initialTabs:new Set((vscode.window.tabGroups?.all||[]).flatMap(g=>(g.tabs||[]).filter(freshVwbTab)))};
  freshPreviewRestore=state;
  // Initial activation may be on a serializer rather than startupFinished.
  // Yield first, then let VS Code close its old tabs before creating anything.
  const timer=setTimeout(()=>{void restoreFreshPreviewFiles(state).catch(()=>{});},750);
  context.subscriptions.push({dispose(){clearTimeout(timer);}});
}
async function restoreFreshPreviewFiles(state){
  if(freshPreviewRestore!==state)return;
  const alive=()=>freshPreviewRestore===state&&!extensionShuttingDown&&freshPreviewEnabled()&&vscode.workspace.isTrusted;
  const api=vscode.window.tabGroups;
  let restored=0,skipped=0;
  try{
    if(!alive()||!api)return;
    const deadline=Date.now()+5000;
    let stable=0;
    while(alive()&&Date.now()<deadline){
      const tabs=(api.all||[]).flatMap(g=>g.tabs||[]);
      const stale=tabs.filter(t=>state.initialTabs.has(t)&&freshVwbTab(t));
      if(stale.length&&typeof api.close==='function'){
        // These are only tab objects captured BEFORE any new session opened.
        try{await api.close(stale,true);}catch(_){}
        stable=0;
      }else if(!tabs.some(freshVwbTab)||[...previewSessions.values()].some(s=>!s.disposed&&s.panel)){
        if(++stable>=2)break;
      }else stable=0;
      await new Promise(resolve=>setTimeout(resolve,150));
    }
    if(!alive())return;
    if(stable<2){skipped=state.files.length;return;}
    // Fix the target once: newly created previews will not change the
    // target group or steal focus from the source editor.
    const group=freshPreviewGroup(api.all||[],api.activeTabGroup);
    if(!group){skipped=state.files.length;return;}
    const column=group.viewColumn;
    for(const file of state.files){
      if(!alive())break;
      if(state.cancelled.has(previewFileKey(file)))continue;
      try{
        if(!fs.statSync(file).isFile()){skipped++;continue;}
        // If a user closed/rearranged the source group, don't open into a
        // possibly reused column. Existing sessions remain intact.
        const target=(api.all||[]).find(g=>g===group);
        if(!target||target.viewColumn!==column||target.tabs?.some(t=>t.input?.viewType==='visualWebBuilderDev.detached')){skipped++;continue;}
        const uri=vscode.Uri.file(file);
        await openPreviewForUri(uri, {viewColumn:column,preserveFocus:true});
        restored++;
      }catch(_){skipped++;}
    }
  }finally{
    if(freshPreviewRestore===state&&!extensionShuttingDown){
      freshPreviewRestore=null;
      await persistOpenPreviewFiles();
      if(restored||skipped)vscode.window.setStatusBarMessage('VWB · '+restored+' aperçu(s) recréé(s)'+(skipped?' · '+skipped+' non restauré(s)':''),4000);
    }
  }
}

// Native restore inventory: file identity, not an old port or Webview handle.
// Dormant VS Code tabs may not invoke their serializer until selected.
const NATIVE_PREVIEW_KEY='visualWebBuilderDev.nativePreviewInventory.v1';
const nativePreviewInventory=new Map();
let nativePreviewBatch=null,nativePreviewBatchTimer=null;
const nativeRestoreCancelled=new Set();
function saveNativePreviewInventory(){
  if(!restoreWebviewsOnReload()||!vscode.workspace.isTrusted||!extensionContext?.workspaceState)return;
  try{return Promise.resolve(extensionContext.workspaceState.update(NATIVE_PREVIEW_KEY,[...nativePreviewInventory.values()].slice(-80))).catch(()=>{});}catch(_){}
}
function rememberNativePreview(session){
  if(extensionShuttingDown||!restoreWebviewsOnReload()||!vscode.workspace.isTrusted||!session?.panel||session.disposed)return;
  const entry=restorableEntry(session.entryHtml);if(!entry)return;
  const key=previewFileKey(entry);
  nativePreviewInventory.set(key,{entry,title:String(session.panel.title||path.basename(entry)).slice(0,240)});
  void saveNativePreviewInventory();
}
function forgetNativePreview(session){
  if(extensionShuttingDown||!session?.entryHtml)return;
  const key=previewFileKey(session.entryHtml);nativeRestoreCancelled.add(key);
  if(nativePreviewInventory.delete(key))void saveNativePreviewInventory();
}
function nativePreviewFiles(){
  if(!restoreWebviewsOnReload()||!vscode.workspace.isTrusted)return [];
  return [...nativePreviewInventory.values()].filter(row=>!nativeRestoreCancelled.has(previewFileKey(row.entry))&&restorableFile(row.entry));
}
function beginNativePreviewInventory(context){
  if(!restoreWebviewsOnReload()||!vscode.workspace.isTrusted||!context?.workspaceState)return;
  const raw=context.workspaceState.get(NATIVE_PREVIEW_KEY,[]);
  for(const row of (Array.isArray(raw)?raw:[]).slice(-80)){
    const entry=restorableEntry(row?.entry);if(entry&&typeof row.title==='string'&&row.title.length<=240)nativePreviewInventory.set(previewFileKey(entry),{entry,title:row.title});
  }
  const api=vscode.window.tabGroups;
  const subscription=api?.onDidChangeTabs?.(event=>{
    if(extensionShuttingDown)return;
    const closed=(event.closed||[]).filter(t=>t.input?.viewType==='visualWebBuilderDev.preview');
    if(!closed.length)return;
    const labels=new Set((api.all||[]).flatMap(g=>(g.tabs||[]).filter(t=>t.input?.viewType==='visualWebBuilderDev.preview').map(t=>t.label)));
    let changed=false;
    for(const tab of closed)if(!labels.has(tab.label)){
      const matches=[...nativePreviewInventory].filter(([,row])=>row.title===tab.label);
      for(const [key] of matches)if(![...previewSessions.values()].some(s=>!s.disposed&&s.panel&&previewFileKey(s.entryHtml)===key)){nativePreviewInventory.delete(key);nativeRestoreCancelled.add(key);changed=true;}
    }
    if(changed)void saveNativePreviewInventory();
  });
  if(subscription)context.subscriptions.push(subscription);
}
// Restore the entire inventory before reconnecting detached controllers.
// Native serializers keep their original panels whenever available. Dormant
// panels are recovered by exact path using the same deduplication map.
function restoreNativePreviewBatch(){
  if(nativePreviewBatch)return nativePreviewBatch;
  if(!restoreWebviewsOnReload()||!vscode.workspace.isTrusted||extensionShuttingDown)return Promise.resolve();
  const work=(async()=>{
    const rows=new Map(nativePreviewFiles().map(row=>[previewFileKey(row.entry),row]));
    for(const record of pendingDmRestores.values())if(restorableFile(record.entry))rows.set(previewFileKey(record.entry),{entry:record.entry});
    for(const [key,row] of rows){
      if(extensionShuttingDown||!restoreWebviewsOnReload()||!vscode.workspace.isTrusted)break;
      if(nativeRestoreCancelled.has(key))continue;
      try{
        const pending=previewOpeningByFile.get(key);if(pending)await pending;
        if(nativeRestoreCancelled.has(key)||extensionShuttingDown)continue;
        if([...previewSessions.values()].some(s=>!s.disposed&&s.panel&&s.serverPort&&s.previewShell&&previewFileKey(s.entryHtml)===key))continue;
        const column=preferredPreviewColumn(null,null,true)??vscode.window.tabGroups?.activeTabGroup?.viewColumn??vscode.ViewColumn.Active;
        await openPreviewForUri(vscode.Uri.file(row.entry),{viewColumn:column,preserveFocus:true},true);
      }catch(error){console.warn('VWB · restauration de '+row.entry+' : '+String(error?.message||error));}
    }
  })();
  nativePreviewBatch=work;
  void work.finally(()=>{if(nativePreviewBatch===work)nativePreviewBatch=null;for(const [panel,record] of pendingDmRestores)if(!extensionShuttingDown)void resumePendingDmRestore(panel,record);});
  return work;
}
function scheduleNativePreviewBatch(context){
  if(!restoreWebviewsOnReload()||!vscode.workspace.isTrusted)return;
  nativePreviewBatchTimer=setTimeout(()=>{nativePreviewBatchTimer=null;void restoreNativePreviewBatch();},800);
  context.subscriptions.push({dispose(){if(nativePreviewBatchTimer!=null)clearTimeout(nativePreviewBatchTimer);nativePreviewBatchTimer=null;}});
}
function activate(context) {
  extensionContext = context;
  beginNativePreviewInventory(context);
  require(path.join(__dirname,'..','src/extension/settings-center.js')).register(vscode,context,keys=>{
    if(keys.includes('highlightSourceChanges')&&!getVwbConfiguration().highlightSourceChanges){decorationByFile.clear();refreshDecorations();}
    const c=getVwbConfiguration();
    for(const s of previewSessions.values())if(!s.disposed){
      const appearance={command:'vwb-settings-appearance',accent:c.appearanceAccent,radius:c.appearanceRadius};
      try{void s.panel?.webview.postMessage(appearance);}catch(_){}
      try{void s.detached?.panel?.webview.postMessage(appearance);}catch(_){}
    }
    if(keys.some(k=>!['appearanceAccent','appearanceRadius','phpExecutable','phpDocumentRoot','phpExistingServerUrl','phpAutoDocker','port','openPreviewBeside','restoreFreshPreviewsOnReload','restoreWebviewsOnReload','macNativeHoverExit'].includes(k)))bumpAllPreviewVersions(false);
  });
  decorationType = vscode.window.createTextEditorDecorationType({
    isWholeLine: true,
    borderWidth: '0 0 0 2px',
    borderStyle: 'solid',
    borderColor: new vscode.ThemeColor('editorInfo.foreground'),
    overviewRulerColor: new vscode.ThemeColor('editorInfo.foreground'),
    overviewRulerLane: vscode.OverviewRulerLane.Right,
    backgroundColor: new vscode.ThemeColor('diffEditor.insertedLineBackground')
  });

  context.subscriptions.push(
    decorationType,
    vscode.commands.registerCommand('visualWebBuilderDev.openPreview', openPreview),
    vscode.commands.registerCommand('visualWebBuilderDev.sourceSync', sourceSyncFromEditor),
    vscode.commands.registerCommand('visualWebBuilderDev.stopPreview', stopPreview),
    vscode.commands.registerCommand('visualWebBuilderDev.detach', () => openDetachedController(undefined,true)),
    vscode.commands.registerCommand('visualWebBuilderDev.detachLegacy', () => openDetachedController()),
    vscode.commands.registerCommand('visualWebBuilderDev.reattach', () => {const s=previewSessions.get(activeSessionId);if(s)closeDetachedController(s);}),
    vscode.commands.registerCommand('visualWebBuilderDev.reloadPreview', reloadPreviewSafely),
    vscode.commands.registerCommand('visualWebBuilderDev.undo', async () => withActivePreviewSession(() => undoBuilderChange(true))),
    vscode.commands.registerCommand('visualWebBuilderDev.redo', async () => withActivePreviewSession(() => redoBuilderChange(true))),
    vscode.commands.registerCommand('visualWebBuilderDev.showLastChange', async () => withActivePreviewSession(() => revealLastChange())),
    vscode.commands.registerCommand('visualWebBuilderDev.openSettings', () => {
      const session=[...previewSessions.values()].find(s=>!s.disposed&&(s.panel?.active||s.detached?.native&&s.detached.panel?.active));
      const target=session?.detached?.native&&session.detached.panel.active?session.detached.panel:session?.panel;
      return vscode.commands.executeCommand('visualWebBuilderDev.settingsCenterOpen',target,target===session?.detached?.panel?'dm':'classic',null,session?.entryHtml?vscode.Uri.file(session.entryHtml):vscode.window.activeTextEditor?.document.uri);
    }),
    // Les DevTools natifs de VS Code inspectent le moteur de la Webview VWB.
    vscode.commands.registerCommand('visualWebBuilderDev.openDevTools', openNativeDevTools),
    vscode.commands.registerCommand('visualWebBuilderDev.openNativeDevTools', openNativeDevTools),
    vscode.window.registerWebviewPanelSerializer('visualWebBuilderDev.detached', {deserializeWebviewPanel: restoreDetachedPanel}),
    // Restauration native de l'onglet VWB après Developer: Reload Window,
    // Cmd+R dans les DevTools et redémarrage de VS Code.
    vscode.window.registerWebviewPanelSerializer('visualWebBuilderDev.preview', {
      deserializeWebviewPanel: restorePreviewPanel
    }),
  );

  disposables.push(
    vscode.workspace.onDidChangeTextDocument(event => {
      if (!isOwnWorkspaceEvent(event.document)) {
        queueWorkspaceDocumentChange(event.document.uri.fsPath, true, false);
      }
    }),
    vscode.workspace.onDidSaveTextDocument(document => {
      if (!isOwnWorkspaceEvent(document)) {
        // Le Ctrl+Z natif ou un changement de source utilisateur doit aussi
        // rafraîchir la Webview même dans les 1,4 s suivant une édition VWB.
        const ext = path.extname(document.uri.fsPath).toLowerCase();
        const isScript=['.js','.mjs','.cjs','.ts','.tsx','.jsx'].includes(ext);
        if(isScript)queueWorkspaceDocumentChange(document.uri.fsPath,false,true);
        else if([...previewSessions.values()].some(s=>s.phpMode&&!s.disposed))queueWorkspaceDocumentChange(document.uri.fsPath,false,true,true);
      }
    }),
    vscode.window.onDidChangeVisibleTextEditors(() => refreshDecorations()),
    vscode.window.onDidChangeWindowState(state=>{if(!state.focused)for(const session of previewSessions.values())if(session.panel&&!session.disposed)void session.panel.webview.postMessage({command:'clear-page-hover'});}),
    vscode.workspace.onDidChangeConfiguration(event => {
      if(!event.affectsConfiguration('visualWebBuilderDev.clearDevToolsConsoleOnReload'))return;
      const enabled=vscode.workspace.getConfiguration('visualWebBuilderDev').get('clearDevToolsConsoleOnReload',true)!==false;
      for(const session of previewSessions.values())if(session.panel&&!session.disposed){
        try{void session.panel.webview.postMessage({command:'preview-settings',clearOnReload:enabled});}catch(_){}
      }
    })
  );

  context.subscriptions.push(...disposables);
  beginFreshPreviewRestore(context);
  scheduleNativePreviewBatch(context);
}

async function reloadPreviewSafely(){
  const session=activeSessionId?previewSessions.get(activeSessionId):null;
  if(!session||session.disposed||!session.panel){
    vscode.window.setStatusBarMessage('VWB · aucun aperçu actif à recharger',2500);return;
  }
  try{
    const accepted=await session.panel.webview.postMessage({command:'safePreviewReload'});
    if(!accepted)vscode.window.setStatusBarMessage('VWB · réactive l’onglet d’aperçu avant de recharger',3000);
  }catch(error){vscode.window.showWarningMessage('VWB : actualisation impossible : '+String(error?.message||error));}
}

async function openNativeDevTools() {
  // DEV.45 : rétablir la commande qui ouvrait réellement les DevTools dans
  // DEV.43 et précédentes sur macOS. La commande Webview interne tentée en
  // DEV.44 pouvait être présente sans ouvrir de fenêtre exploitable.
  // Ne pas basculer deux fois : toggleDevTools est une bascule, pas un open.
  try {
    await vscode.commands.executeCommand('workbench.action.toggleDevTools');
  } catch (error) {
    vscode.window.showErrorMessage('VWB : impossible d’ouvrir les DevTools Chromium : '+String(error?.message||error));
  }
}

function deactivate() {
  // Save the current inventory before disposing the panels. Closing a panel
  // during shutdown must not be interpreted as a voluntary close.
  extensionShuttingDown=true;
  const saved=persistOpenPreviewFiles(true);
  const nativeSaved=typeof saveNativePreviewInventory==='function'&&typeof extensionContext!=='undefined'&&extensionContext?.workspaceState?saveNativePreviewInventory():null;
  const stopped=stopAllPreviews(!restoreWebviewsOnReload());
  return saved||nativeSaved?Promise.all([saved,nativeSaved,stopped]).then(()=>undefined):stopped;
}

