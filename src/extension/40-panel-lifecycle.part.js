function restorableEntry(file){
  return typeof file==='string'&&file.length<=4096&&path.isAbsolute(file)&&/\.(?:html?|php|css)$/i.test(file)?path.resolve(file):'';
}
function restorableFile(file){try{return !!file&&fs.statSync(file).isFile();}catch(_){return false;}}
// Even the temporary/error view retains the source identity across another reload.
// This is the outer trusted Webview only; never persist a port or request token.
function restoreStatusHtml(state,message,action=false){
  const nonce=crypto.randomBytes(16).toString('base64');
  const safeState=JSON.stringify(state).replace(/</g,'\\u003c');
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'"><style>body{padding:24px;font:14px system-ui;color:var(--vscode-editor-foreground);background:var(--vscode-editor-background)}button{padding:7px 12px;color:var(--vscode-button-foreground);background:var(--vscode-button-background);border:0;border-radius:4px;cursor:pointer}</style></head><body><p role="status">${escapeHtml(message)}</p>${action?'<button id="idle">Utiliser DM sans aperçu</button>':''}<script nonce="${nonce}">const api=acquireVsCodeApi();api.setState({...api.getState(),...${safeState}});document.getElementById('idle')?.addEventListener('click',()=>api.postMessage({type:'restore-idle'}));</script></body></html>`;
}
async function restorePreviewPanel(panel,state){
  if(extensionShuttingDown||!restoreWebviewsOnReload()){try{panel.dispose();}catch(_){}return;}
  const entry=state?.vwbPanel?.version===1?restorableEntry(state.vwbPanel.entryHtml):'';
  if(!entry||!restorableFile(entry)){try{panel.dispose();}catch(_){}return;}
  if(!vscode.workspace.isTrusted){
    panel.webview.options={...panel.webview.options,enableScripts:true,localResourceRoots:[]};
    panel.webview.html=restoreStatusHtml({vwbPanel:{version:1,entryHtml:entry}},'VWB · espace de travail non approuvé. Approuvez-le puis rechargez VS Code.');return;
  }
  const key=previewFileKey(entry),pending=previewOpeningByFile.get(key);
  if(pending){try{const existing=await pending;if(existing?.panel&&existing.panel!==panel){panel.dispose();return;}}catch(_){}}
  const existing=[...previewSessions.values()].find(s=>!s.disposed&&s.panel&&s.panel!==panel&&previewFileKey(s.entryHtml)===key);
  if(existing){panel.dispose();return;}
  const opening=restorePreviewPanelImpl(panel,state);previewOpeningByFile.set(key,opening);
  try{return await opening;}finally{if(previewOpeningByFile.get(key)===opening)previewOpeningByFile.delete(key);}
}
async function restorePreviewPanelImpl(panel, state) {
  const entryPath=restorableEntry(state?.vwbPanel?.entryHtml);
  if(!restorableFile(entryPath)||extensionShuttingDown){try{panel.dispose();}catch(_){}return;}
  const folder=vscode.workspace.getWorkspaceFolder(vscode.Uri.file(entryPath));
  // Re-evaluate the root against the current workspace, not a stale saved path.
  const workspaceRoot=folder?.uri.fsPath||path.dirname(entryPath);
  const persisted={vwbPanel:{version:1,entryHtml:entryPath,rootDir:workspaceRoot,detachedNative:state?.vwbPanel?.detachedNative===true}};
  panel.webview.options={...panel.webview.options,enableScripts:true,localResourceRoots:[]};
  const session = createPreviewSession(entryPath, workspaceRoot);
  previewSessions.set(session.id, session);
  session.panel = panel;session.restoredFromSerializer=true;session.restoreDmIntent=state?.vwbPanel?.detachedNative===true;
  if(panel.active||!activeSessionId)activeSessionId=session.id;
  attachPreviewPanelDispose(session, panel);

  try {
    panel.webview.html=restoreStatusHtml(persisted,'VWB · restauration de l’aperçu…');
    // Nouveau port sur chaque activation : ne jamais réutiliser celui de l'ancienne session.
    await startPreviewServer(session);
    if (session.disposed||extensionShuttingDown) { // Onglet fermé pendant la création du serveur.
      stopPhpPreview(session);
      if (session.server) {
        const abandoned = session.server;
        session.server = null;
        try { abandoned.close(); } catch (_) {}
      }
      return;
    }
    const previewUrl = `http://127.0.0.1:${session.serverPort}${previewEntryUrlPath(session)}`;
    createPreviewPanel(session, previewUrl, panel);
    restorePendingDmForPreview(session);
    vscode.window.setStatusBarMessage(`Visual Web Builder · aperçu restauré · ${path.basename(entryPath)}`, 3000);
    return session;
  } catch (error) {
    if(session.disposed||extensionShuttingDown)return;
    await closePreviewSession(session,false);
    try{panel.webview.html=restoreStatusHtml(persisted,'VWB · restauration interrompue : '+String(error?.message||error)+' — Vérifiez le serveur ou le fichier, puis rechargez VS Code.');}catch(_){}
    for(const [dmPanel,record] of pendingDmRestores)if(record.entry&&previewFileKey(record.entry)===previewFileKey(entryPath))finishDmRestore(dmPanel,record,null);
    vscode.window.showWarningMessage('VWB : impossible de restaurer l’aperçu « ' + path.basename(entryPath) + ' » : ' + String(error?.message || error));
  }
}

function attachPreviewPanelDispose(session, panel) {
  if (session._disposeListenerAttached) return;
  session._disposeListenerAttached = true;
  panel.onDidDispose(() => { void closePreviewSession(session, false, true); });
}

// Explicit URI entry point: DMMP does not change the active text editor to open a file.
const previewOpeningByFile=new Map();
function previewFileKey(file){const resolved=path.resolve(file);return process.platform==='win32'?resolved.toLowerCase():resolved;}
// Resolve the actual editor-title command resource before consulting transient focus.
let lastPreviewCommandUri=null;
const previewCommandByFile=new Map();
const previewReopenNotices=new WeakMap();
function revealExistingPreview(session,notify=true){
  if(!session?.panel||session.disposed)return session;
  const panel=session.panel;activeSessionId=session.id;
  // Keep the original native group/window: visible does not mean focused.
  try{panel.reveal(undefined,false);}catch(_){}
  if(!notify)return session;
  const now=Date.now(),last=previewReopenNotices.get(panel);
  if(last!==undefined&&now-last<1500)return session;
  previewReopenNotices.set(panel,now);
  const message=`Visual Web Builder : ${path.basename(session.entryHtml)} est déjà ouvert dans un aperçu VWB.`;
  try{
    const result=vscode.window.showInformationMessage?.(message,'Afficher l’aperçu');
    if(result)void Promise.resolve(result).then(choice=>{
      if(choice==='Afficher l’aperçu'&&!session.disposed&&session.panel===panel&&previewSessions.get(session.id)===session)revealExistingPreview(session,false);
    }).catch(()=>{});
  }catch(_){}
  return session;
}
function isPreviewCommandUri(uri){return uri?.scheme==='file'&&typeof uri.fsPath==='string'&&/\.(?:html?|php|css)$/i.test(uri.fsPath);}
function previewCommandOpenUris(){
  const uris=[...(vscode.window.visibleTextEditors||[]).map(e=>e.document?.uri)];
  for(const g of vscode.window.tabGroups?.all||[])for(const tab of g.tabs||[])uris.push(tab.input?.uri);
  return uris.filter(isPreviewCommandUri);
}
function resolvePreviewCommandUri(explicit){
  if(explicit?.scheme)return isPreviewCommandUri(explicit)?explicit:null;
  const group=vscode.window.tabGroups?.activeTabGroup, input=group?.activeTab?.input;
  if(input?.uri)return isPreviewCommandUri(input.uri)?input.uri:null;
  if(input?.viewType==='visualWebBuilderDev.preview'){
    const sessions=[...previewSessions.values()].filter(s=>!s.disposed&&s.panel&&s.panel.viewColumn===group.viewColumn);
    const active=sessions.find(s=>s.panel.active)||sessions.find(s=>s.panel.visible&&s.id===activeSessionId)||(sessions.filter(s=>s.panel.visible).length===1?sessions.find(s=>s.panel.visible):null);
    if(active)return vscode.Uri.file(active.entryHtml);
    return null;
  }
  if(input?.viewType)return null;
  const editor=vscode.window.activeTextEditor;
  if(editor)return isPreviewCommandUri(editor.document?.uri)?editor.document.uri:null;
  // A toolbar click, terminal focus, or application switch can temporarily clear
  // activeTextEditor. Only reuse a known target that is still open or starting.
  const uris=previewCommandOpenUris();
  const last=lastPreviewCommandUri;
  if(isPreviewCommandUri(last)){
    const key=previewFileKey(last.fsPath);
    if(previewCommandByFile.has(key)||previewOpeningByFile.has(key)||uris.some(u=>previewFileKey(u.fsPath)===key)||
       [...previewSessions.values()].some(s=>!s.disposed&&s.panel&&previewFileKey(s.entryHtml)===key))return last;
  }
  const inGroup=(vscode.window.visibleTextEditors||[]).filter(e=>e.viewColumn===group?.viewColumn).map(e=>e.document?.uri).filter(isPreviewCommandUri);
  const candidates=new Map((inGroup.length?inGroup:uris).map(u=>[previewFileKey(u.fsPath),u]));
  if(candidates.size===1)return candidates.values().next().value;
  return null;
}
async function focusPreviewEntry(session){
  if(!session||session.disposed||!session.entryHtml||!isPreviewCommandUri(vscode.Uri.file(session.entryHtml)))return;
  const uri=vscode.Uri.file(session.entryHtml),key=previewFileKey(uri.fsPath);
  const same=u=>u?.scheme==='file'&&previewFileKey(u.fsPath)===key;
  try{
    const visible=(vscode.window.visibleTextEditors||[]).find(e=>same(e.document?.uri));
    const groups=vscode.window.tabGroups?.all||[];
    const group=groups.find(g=>g.viewColumn===session.sourceViewColumn&&g.tabs.some(t=>same(t.input?.uri)))||groups.find(g=>g.tabs.some(t=>same(t.input?.uri)));
    const document=visible?.document||await vscode.workspace.openTextDocument(uri);
    const column=visible?.viewColumn||group?.viewColumn||session.sourceViewColumn||vscode.window.activeTextEditor?.viewColumn||vscode.ViewColumn.One;
    await vscode.window.showTextDocument(document,{viewColumn:column,preserveFocus:false,preview:false});
  }catch(error){vscode.window.showWarningMessage('VWB · Impossible de retrouver le fichier associé : '+String(error?.message||error).slice(0,180));}
}
async function focusActivePreviewEntry(){
  const session=[...previewSessions.values()].find(s=>!s.disposed&&(s.panel?.active||s.detached?.panel?.active));
  if(session)return focusPreviewEntry(session);
  const group=vscode.window.tabGroups?.activeTabGroup,input=group?.activeTab?.input;
  if(!['visualWebBuilderDev.preview','visualWebBuilderDev.detached'].includes(input?.viewType))return;
  const candidates=[...previewSessions.values()].filter(s=>!s.disposed&&(s.panel?.viewColumn===group.viewColumn&&s.panel.visible||s.detached?.panel?.viewColumn===group.viewColumn&&s.detached.panel.visible));
  if(candidates.length===1)return focusPreviewEntry(candidates[0]);
}
async function openPreview(explicit) {
  const uri=resolvePreviewCommandUri(explicit);
  if(!uri){
    // No false error while VS Code is inactive, or another valid tab exists.
    if(vscode.window.state?.focused===false)return;
    if(previewCommandOpenUris().length||previewCommandByFile.size||[...previewSessions.values()].some(s=>!s.disposed&&s.panel)){
      vscode.window.setStatusBarMessage('VWB · sélectionne le fichier HTML, PHP ou CSS à prévisualiser.',2500);return;
    }
    vscode.window.showErrorMessage('Ouvrez d’abord un fichier HTML, PHP ou CSS.');return;
  }
  lastPreviewCommandUri=uri;
  const key=previewFileKey(uri.fsPath),pending=previewCommandByFile.get(key);
  if(pending)return pending;
  const existing=[...previewSessions.values()].find(s=>!s.disposed&&s.panel&&previewFileKey(s.entryHtml)===key);
  if(existing){
    if(vscode.window.state?.focused===false&&!isPreviewCommandUri(explicit))return existing;
    return revealExistingPreview(existing);
  }
  const opening=(async()=>{
    try{return await openPreviewForUri(uri);}
    catch(error){vscode.window.showErrorMessage(`Visual Web Builder : impossible d’ouvrir l’aperçu (${error?.message || error}).`);}
  })();
  previewCommandByFile.set(key,opening);
  try{return await opening;}finally{if(previewCommandByFile.get(key)===opening)previewCommandByFile.delete(key);}
}
async function openPreviewForUri(uri,placement=null){
  if(!uri||uri.scheme!=='file'||!/\.(?:html?|php|css)$/i.test(uri.fsPath))throw new Error('Fichier HTML/PHP/CSS local requis.');
  const entryPath=uri.fsPath,key=previewFileKey(entryPath);
  const sourceViewColumn=vscode.window.activeTextEditor?.document?.uri?.fsPath===entryPath?vscode.window.activeTextEditor.viewColumn:(vscode.window.tabGroups?.all||[]).find(g=>g.tabs.some(t=>t.input?.uri?.fsPath===entryPath))?.viewColumn;
  const openingInProgress=previewOpeningByFile.get(key);
  if(openingInProgress){const restored=await openingInProgress;if(restored&&!restored.disposed){if(!placement)revealExistingPreview(restored);return restored;}}
  const existingSession=[...previewSessions.values()].find(item=>!item.disposed&&previewFileKey(item.entryHtml)===key&&item.panel);
  if(existingSession){
    if(!placement)revealExistingPreview(existingSession);
    return existingSession;
  }
  if(previewOpeningByFile.has(key))return previewOpeningByFile.get(key);
  if(placement&&(!fs.existsSync(entryPath)||!fs.statSync(entryPath).isFile()))throw new Error("Le fichier local n’existe plus ou n’est pas enregistré.");
  const opening=(async()=>{
    const workspaceRoot=vscode.workspace.getWorkspaceFolder(uri)?.uri.fsPath??path.dirname(entryPath);
    const session=createPreviewSession(entryPath,workspaceRoot);session.sourceViewColumn=sourceViewColumn;previewSessions.set(session.id,session);
    try{
      if(!session.phpMode&&!session.cssPreview&&vscode.workspace.isTrusted===true)await runInPreviewSession(session,async()=>{await migrateLegacyGeneratedCss();});
      await startPreviewServer(session);
      if(session.disposed)throw new Error('Aperçu fermé pendant son ouverture.');
      const previewUrl=`http://127.0.0.1:${session.serverPort}${previewEntryUrlPath(session)}`;
      createPreviewPanel(session,previewUrl,null,placement);
      void persistOpenPreviewFiles();
      if(!placement)vscode.window.setStatusBarMessage(`Visual Web Builder · ${path.basename(entryPath)} · port ${session.serverPort}`,5000);
      return session;
    }catch(error){
      if(session.panel)try{session.panel.dispose();}catch(_){}
      previewSessions.delete(session.id);session.disposed=true;stopPhpPreview(session);
      if(session.server)try{session.server.close();}catch(_){}
      if(activeSessionId===session.id)activeSessionId=[...previewSessions.keys()].at(-1)||null;
      throw error;
    }
  })();
  previewOpeningByFile.set(key,opening);
  try{return await opening;}finally{if(previewOpeningByFile.get(key)===opening)previewOpeningByFile.delete(key);}
}

// A single SSE connection replaces the repeated /__vwb/version fetch calls.
// The stream always reads the specific preview session: global state is unsafe
// here because multiple previews can coexist in one VS Code extension host.
function handlePreviewEventStream(req, res, session) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no'
  });
  if (typeof res.flushHeaders === 'function') res.flushHeaders();
  let lastVersion = null;
  let closed = false;
  // Garder une référence directe pour prévenir les flux actifs même lorsque
  // la Webview ne reçoit plus de postMessage pendant un redémarrage.
  const client = {
    shutdown() {
      if(closed)return;
      try { res.write('event: vwb-shutdown\ndata: {"reason":"extension-restarting"}\n\n'); } catch (_) {}
      // Laisser Chromium recevoir l'événement avant la fermeture de la socket.
      setTimeout(close, 65);
    }
  };
  session.sseStreams?.add(client);
  const emit = () => {
    if (closed || session.disposed || res.destroyed || res.writableEnded) return;
    const version = session.changeVersion;
    if (version === lastVersion) return;
    lastVersion = version;
    const entries = session.history || [];
    const pos = Number.isInteger(session.historyIndex) ? session.historyIndex : -1;
    const payload = {
      version,
      liveChange: session.lastWorkspaceChange || null,
      phpPageRevision: session.phpPageRevision || 0,
      canUndo: pos >= 0,
      canRedo: pos + 1 < entries.length,
      undoLabel: pos >= 0 ? entries[pos].label : '',
      redoLabel: pos + 1 < entries.length ? entries[pos + 1].label : ''
    };
    try { res.write('event: vwb-state\ndata: ' + JSON.stringify(payload) + '\n\n'); }
    catch (_) { close(); }
  };
  const heartbeat = () => { if (!closed && !res.destroyed) { try { res.write(': heartbeat\n\n'); } catch (_) { close(); } } };
  const watcher = setInterval(() => {
    if (session.disposed) { close(); return; }
    emit();
  }, 350);
  const keepalive = setInterval(heartbeat, 20000);
  function close() {
    if (closed) return;
    closed = true;
    session.sseStreams?.delete(client);
    clearInterval(watcher);
    clearInterval(keepalive);
    try { res.end(); } catch (_) {}
  }
  req.once('close', close);
  res.once('close', close);
  emit();
}

// Dialog text comes from the inspected application, never from VS Code itself.
// One outstanding dialog globally; fail closed if the preview is hidden or gone.
let activePreviewDialog = false;
async function handlePreviewJavascriptDialog(req, res, session) {
  const finish = (status, data) => { if (!res.destroyed && !res.writableEnded) sendJson(res, status, data); };
  const expectedOrigin = `http://127.0.0.1:${session.serverPort}`;
  if (req.headers.origin !== expectedOrigin || session.disposed || !session.panel?.visible || activePreviewDialog) {
    return finish(403, { ok: false });
  }
  let input;
  try { input = await readJsonBody(req); } catch (_) { return finish(400, { ok: false }); }
  if (!input || !['alert', 'confirm', 'prompt'].includes(input.kind) || typeof input.message !== 'string' || input.message.length > 4000 || typeof input.value !== 'string' || input.value.length > 4000) return finish(400, { ok: false });
  if (activePreviewDialog || session.disposed || !session.panel?.visible) return finish(403, { ok: false });
  activePreviewDialog = true;
  const title = 'VWB · Dialogue JavaScript de la page';
  // The page's synchronous XHR deliberately pauses its heartbeat until the user answers.
  // Only the extension host, after authorization, can suspend automatic recovery.
  session.javascriptDialogOpen = true;
  session.javascriptDialogRevision = (session.javascriptDialogRevision || 0) + 1;
  const dialogPanel = session.panel;
  const notifyDialogState = open => {
    try { Promise.resolve(dialogPanel.webview.postMessage({command:'javascript-dialog-state',open,revision:session.javascriptDialogRevision})).catch(()=>{}); } catch (_) {}
  };
  notifyDialogState(true);
  try {
    let value;
    if (input.kind === 'prompt') {
      const result = await vscode.window.showInputBox({ title, prompt: input.message, value: input.value, ignoreFocusOut: true });
      value = typeof result === 'string' ? result : null;
    } else {
      const result = await vscode.window.showInformationMessage(title, { modal: true, detail: input.message }, 'OK');
      value = input.kind === 'confirm' ? result === 'OK' : null;
    }
    if (session.disposed || !session.panel?.visible) return finish(403, { ok: false });
    finish(200, { ok: true, value });
  } catch (_) { finish(503, { ok: false }); }
  finally {
    session.javascriptDialogOpen = false;
    session.javascriptDialogRevision++;
    activePreviewDialog = false;
    notifyDialogState(false);
  }
}

async function startPreviewServer(session) {
  if(session.phpMode)await startPhpPreview(session);
  if(session.disposed||extensionShuttingDown){stopPhpPreview(session);throw new Error('Aperçu fermé pendant le démarrage.');}
  const configuredPort = vscode.workspace.getConfiguration('visualWebBuilderDev').get('port', 0) ?? 0;
  const tryListen = port => new Promise((resolve, reject) => {
    const httpServer = http.createServer((req, res) => {
      if (!authorizePreviewRequest(req, res, session)) return;
      // A synchronous page dialog must not hold the serialized mutation queue.
      if (req.method === 'POST' && req.url === '/__vwb/javascript-dialog') {
        void handlePreviewJavascriptDialog(req, res, session); return;
      }
      // Read-only live events do not enter the serialized mutation queue.
      if (req.method === 'GET' && String(req.url || '').split('?')[0] === '/__vwb/events') {
        handlePreviewEventStream(req, res, session);
        return;
      }
      runInPreviewSession(session, () => handleRequest(req, res, session)).catch(error => {
        console.error('VWB session request error', error);
        if (!res.headersSent) send(res, 500, 'text/plain; charset=utf-8', 'Visual Web Builder internal error');
        else { try { res.end(); } catch {} }
      });
    });
    httpServer.once('error', error => {
      try { httpServer.close(); } catch {}
      reject(error);
    });
    httpServer.listen(port, '127.0.0.1', () => resolve(httpServer));
  });

  let httpServer;
  try {
    httpServer = await tryListen(configuredPort);
  } catch (error) {
    // Un port fixe ne peut naturellement pas accueillir plusieurs serveurs VWB.
    // Pour le deuxième aperçu et les suivants, on bascule automatiquement sur un port libre.
    if (configuredPort && error?.code === 'EADDRINUSE') httpServer = await tryListen(0);
    else throw error;
  }

  session.server = httpServer;
  const addr = httpServer.address();
  if (!addr || typeof addr === 'string') throw new Error('Impossible de déterminer le port du serveur local.');
  session.serverPort = addr.port;
}

// Nom natif de la page, à la manière d'un navigateur. La Webview reçoit
// ensuite document.title du frame pour suivre les mises à jour en direct.
const dmTitleCache=new WeakMap();
function entryPreviewTitle(entryPath,openOnly=false) {
  const fallback=path.basename(entryPath);
  try {
    const openDocument=vscode.workspace.textDocuments.find(doc=>doc.uri.fsPath===entryPath);
    if(openOnly&&!openDocument)return fallback;
    const cached=openOnly&&openDocument?dmTitleCache.get(openDocument):null;
    if(cached&&cached.version===openDocument.version)return cached.title;
    const finish=title=>{if(openOnly&&openDocument&&Number.isInteger(openDocument.version))dmTitleCache.set(openDocument,{version:openDocument.version,title});return title;};
    const source=openDocument?openDocument.getText():fs.readFileSync(entryPath,'utf8');
    const match=source.match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i);
    if(!match||(openOnly&&/<\?(?:php|=)?|<%/i.test(match[1])))return finish(fallback);
    const decoded=match[1].replace(/&(#(?:x[0-9a-f]+|[0-9]+)|amp|lt|gt|quot|apos|nbsp);/gi,(entity,key)=>{
      const code=key.toLowerCase();
      if(code[0]==='#'){
        const hex=code[1]==='x',num=parseInt(code.slice(hex?2:1),hex?16:10);
        return Number.isInteger(num)&&num>0&&num<=0x10ffff&&(num<0xd800||num>0xdfff)?String.fromCodePoint(num):entity;
      }
      return {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:'\u00a0'}[code]||entity;
    }).replace(/\s+/g,' ').trim();
    return finish(decoded.slice(0,240)||fallback);
  }catch(_){return fallback;}
}

// DEV.6: supplementary desktop cursor check. Do not infer departure from inactivity.
// NSEvent returns screen points in AppKit coordinates; flip Y around the primary
// screen's top to use Chromium's desktop coordinate convention, including negative origins.
function createMacHoverExitTracker(onExit) {
  let current=null, calibrated=false, outside=0;
  return {
    update(m){
      const {x,y,left,top,width,height,id}=m||{};
      if(![x,y,left,top,width,height].every(Number.isFinite)||!Number.isSafeInteger(id)||id<1||width<1||height<1||width>30000||height>30000||Math.abs(left)>100000||Math.abs(top)>100000||x<left-1||x>left+width+1||y<top-1||y>top+height+1)return false;
      const same=current&&Math.abs(current.left-left)<=1&&Math.abs(current.top-top)<=1&&Math.abs(current.width-width)<=1&&Math.abs(current.height-height)<=1;
      if(!same)calibrated=false;
      outside=0;current={x,y,left,top,width,height,id};return true;
    },
    reset(){current=null;calibrated=false;outside=0;},
    sample(x,y){
      if(!current||!Number.isFinite(x)||!Number.isFinite(y))return;
      const c=current;
      if(Math.abs(x-c.x)<=5&&Math.abs(y-c.y)<=5)calibrated=true;
      if(!calibrated)return; // fail open if Electron/OS coordinates disagree (e.g. unusual scaling)
      const isOutside=x<c.left-1||x>=c.left+c.width+1||y<c.top-1||y>=c.top+c.height+1;
      if(!isOutside){outside=0;return;}
      if(++outside<2)return;
      this.reset();onExit(c.id);
    }
  };
}
function createMacHoverMonitor(panel, enabled) {
  let proc=null, failed=false, idle=null, buffer='';
  const tracker=createMacHoverExitTracker(id=>{void panel.webview.postMessage({command:'native-hover-exit',id});stopWatch();});
  // Fixed, bundled code; no project-controlled shell arguments, no event capture,
  // no accessibility/automation commands, no recording or transmission of coordinates.
  const script="ObjC.import('AppKit');var out=$.NSFileHandle.fileHandleWithStandardOutput;while(true){var p=$.NSEvent.mouseLocation;var s=$.NSScreen.screens.objectAtIndex(0).frame;var line=String(p.x)+' '+String(s.origin.y+s.size.height-p.y)+String.fromCharCode(10);out.writeData($(line).dataUsingEncoding($.NSUTF8StringEncoding));$.NSThread.sleepForTimeInterval(0.10);}";
  function start(){
    if(!enabled||failed||proc)return;
    try{
      const child=require('child_process').spawn('/usr/bin/osascript',['-l','JavaScript','-e',script],{stdio:['ignore','pipe','ignore'],shell:false});
      proc=child;buffer='';
      child.stdout.setEncoding('utf8');child.stdout.on('data',chunk=>{if(proc!==child)return;buffer+=chunk;if(buffer.length>8192){buffer='';return;}const lines=buffer.split('\n');buffer=lines.pop();for(const line of lines){const v=line.trim().split(/\s+/).map(Number);if(v.length===2)tracker.sample(v[0],v[1]);}});
      child.on('error',()=>{if(proc===child){console.warn('VWB: détection native du survol macOS indisponible.');failed=true;dispose();}});
      child.on('exit',()=>{if(proc===child){console.warn('VWB: détection native du survol macOS interrompue.');proc=null;failed=true;tracker.reset();}});
    }catch(_){failed=true;dispose();}
  }
  function stopWatch(){tracker.reset();if(idle)clearTimeout(idle);idle=proc?setTimeout(dispose,2000):null;}
  function dispose(){tracker.reset();if(idle)clearTimeout(idle);idle=null;const child=proc;proc=null;if(child)try{child.kill();}catch(_){}}
  return {update(m){if(!enabled||failed||!tracker.update(m))return;if(idle)clearTimeout(idle);idle=null;start();},stopWatch,dispose};
}

function createPreviewPanel(session, previewUrl, restoredPanel = null, placement = null) {
  const config = vscode.workspace.getConfiguration('visualWebBuilderDev');
  const openBeside = config.get('openPreviewBeside', false);
  // Ordinary opens may reuse live previews, never stale tab inventory from a previous host.
  const preferred=restoredPanel?undefined:preferredPreviewColumn(null,null,false);
  const showOptions=restoredPanel?undefined:typeof placement==='function'?placement():placement??(preferred!==undefined?{viewColumn:preferred,preserveFocus:false}:(openBeside?vscode.ViewColumn.Beside:vscode.ViewColumn.Active));
  const panel = restoredPanel || vscode.window.createWebviewPanel(
    'visualWebBuilderDev.preview',
    entryPreviewTitle(session.entryHtml),
    showOptions,
    {
      enableScripts: true,
      retainContextWhenHidden: true,
      enableFindWidget: false,
      localResourceRoots: []
    }
  );
  // Une Webview restaurée par VS Code est déjà placée dans son groupe précédent.
  // Ne pas la recréer ou la révéler : rebrancher simplement scripts + événements.
  if (restoredPanel) {
    panel.title = entryPreviewTitle(session.entryHtml);
    panel.webview.options = { ...panel.webview.options, enableScripts: true, localResourceRoots: [] };
  }
  session.panel = panel;
  if(typeof rememberNativePreview==='function')rememberNativePreview(session);
  if(!placement&&(!restoredPanel||panel.active||!activeSessionId))activeSessionId = session.id;
  const nativeHoverMonitor=createMacHoverMonitor(panel,process.platform==='darwin'&&!vscode.env?.remoteName&&config.get('macNativeHoverExit',true)!==false);
  panel.onDidDispose(()=>nativeHoverMonitor.dispose());
  const clearDevtoolsConsoleOnReload = config.get('clearDevToolsConsoleOnReload', true) !== false;
  const safeUrl = escapeHtml(previewUrl);
  const nonce = crypto.randomBytes(16).toString('base64');
  session.previewShell = `<!DOCTYPE html>
<html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; frame-src http://127.0.0.1:*; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';">
<style>
html,body{position:fixed!important;inset:0!important;width:100%!important;height:100%!important;margin:0!important;padding:0!important;overflow:hidden!important;background:var(--vscode-editor-background,#111);line-height:normal}
body{display:block!important;min-width:0!important;max-width:none!important}
#vwb-frame{position:fixed;inset:0;display:block;width:100%;height:100%;margin:0!important;padding:0!important;border:0!important;background:#fff;max-width:none!important;max-height:none!important}
#vwb-frame-next{position:fixed;inset:0;display:block;width:100%;height:100%;margin:0!important;padding:0!important;border:0!important;background:#fff;max-width:none!important;max-height:none!important;opacity:.001;pointer-events:none;z-index:1;transition:none;will-change:opacity}
#vwb-frame-next.vwb-frame-show{opacity:1}
@media (prefers-reduced-motion:reduce){#vwb-frame-next{transition:none}}
#vwb-navigation-docks{position:fixed;inset:0;pointer-events:none;z-index:2147483619;overflow:hidden}
#vwb-navigation-docks[hidden]{display:none!important}
#vwb-refresh-track{position:fixed;top:0;left:0;width:100%;height:2px;z-index:2147483620;pointer-events:none;opacity:0;transition:opacity 180ms ease}
#vwb-refresh-track::after{content:'';display:block;height:100%;width:0;background:#7aaeff;opacity:.75;transition:width 160ms ease}
#vwb-refresh-track.active{opacity:1}#vwb-refresh-track.active::after{width:65%}#vwb-refresh-track.ready::after{width:100%}

#vwb-recovery{position:fixed!important;right:13px!important;top:14px!important;z-index:2147483647!important;display:none;box-sizing:border-box;width:min(365px,calc(100vw - 26px));padding:14px 15px;border:1px solid #5b789c;border-radius:13px;background:#141a24;color:#eaf1fa;font:12px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;box-shadow:0 12px 46px #0009;line-height:1.5}
#vwb-recovery.visible{display:block!important}
#vwb-recovery strong{font-size:13px;color:#fff}
#vwb-recovery .sub{margin:5px 0 10px;color:#c1cede;overflow-wrap:anywhere}
#vwb-recovery .actions{display:flex;gap:6px;flex-wrap:wrap}
#vwb-recovery button,#vwb-recovery-toggle{cursor:pointer;color:#eaf1fa;border:1px solid #4a617e;background:#222d3c;border-radius:8px;padding:7px 9px;font:600 11px/1.3 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
#vwb-recovery button:hover,#vwb-recovery-toggle:hover{background:#344963}
#vwb-recovery button.primary{border-color:#5da7ff;color:#cfe7ff}
#vwb-recovery-toggle{position:fixed!important;right:10px!important;bottom:10px!important;z-index:2147483647!important;display:none;box-shadow:0 3px 16px #0007;background:#19283c}
#vwb-recovery-toggle.visible{display:block!important}
#vwb-error-toast{position:fixed!important;right:12px!important;bottom:12px!important;top:auto!important;z-index:2147483646!important;display:none;max-width:min(360px,calc(100vw - 24px));border:1px solid #885a4a;border-radius:9px;background:#292026;color:#ffdbd3;padding:9px 12px;box-shadow:0 4px 18px #0005;font:12px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;pointer-events:auto;cursor:pointer}
#vwb-error-toast.visible{display:block!important}
#vwb-connection-status{position:fixed!important;z-index:2147483645!important;right:12px!important;top:12px!important;max-width:320px!important;display:none!important;border:1px solid #b58d56!important;border-radius:9px!important;padding:9px 11px!important;background:#29231c!important;color:#ffdeab!important;font:12px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif!important;box-shadow:0 5px 25px #0006!important;pointer-events:none!important}
#vwb-connection-status.visible{display:block!important}
</style></head><body>
<iframe id="vwb-frame" tabindex="-1" src="${safeUrl}" name="__vwb_preview_frame" title="Visual Web Builder · ${escapeHtml(path.basename(session.entryHtml))}" allow="clipboard-read; clipboard-write"></iframe>
<div id="vwb-navigation-docks" aria-hidden="true" inert hidden></div>
<div id="vwb-refresh-track" aria-hidden="true"></div>
<div id="vwb-recovery" role="alert" aria-live="polite"><strong>⚠ Visual Web Builder · récupération</strong><div class="sub" id="vwb-recovery-reason">L’interface n’a pas pu démarrer dans cette page.</div><div class="actions"><button class="primary" id="vwb-retry">↻ Réessayer</button><button id="vwb-safe">Mode sécurisé</button><button id="vwb-source">Ouvrir le HTML</button><button id="vwb-dismiss">Masquer</button></div></div>
<button id="vwb-recovery-toggle" title="Afficher les outils de récupération de VWB">⚠ VWB · Réparer</button>
<button id="vwb-error-toast" title="Cliquer pour ouvrir les DevTools Chromium"></button>
<div id="vwb-connection-status" role="status" aria-live="polite">VWB · extension déconnectée. Si l’aperçu ne revient pas, recharge la fenêtre VS Code.</div>
<script nonce="${nonce}">(()=>{
  let f=document.getElementById('vwb-frame');
  let previewHostVisible=!document.hidden;
  function relayPreviewVisibility(frame,visible){try{frame?.contentWindow.postMessage({__vwbHostCommand:'preview-visibility',visible:!!visible},'*');}catch(_){}}
  let pendingFrame=null,pendingLoaded=false,pendingReady=false,pendingTimer=null,swapTimer=null,pendingScroll=null,pendingTitle=null,pendingPageUrl=null;
  // Le focus d'une iframe détruite ne suit pas automatiquement son remplacement.
  let pendingKeyboardFocus=false,keyboardReloadFromHost=false,pendingAddressNavigation=false;
  // Coalescence : une pression pendant le chargement sera exécutée après
  // l'échange des iframes, sans jamais lancer deux swaps simultanément.
  let queuedKeyboardReload=false,queuedKeyboardFocus=false;
  let retiredFrameSource=null,retiredFrameUntil=0;
  const refreshTrack=document.getElementById('vwb-refresh-track');
  const panel=document.getElementById('vwb-recovery');
  const reason=document.getElementById('vwb-recovery-reason');
  const toggle=document.getElementById('vwb-recovery-toggle');
  const toast=document.getElementById('vwb-error-toast');
  const connectionStatus=document.getElementById('vwb-connection-status');
  let clearOnReload=${JSON.stringify(clearDevtoolsConsoleOnReload)};
  function clearPreviewConsole(){
    // Effacer les anciens messages AVANT de charger la nouvelle iframe.
    // Ne jamais effacer sur ready/load/apres swap : cela supprime les logs neufs.
    // Aucun anti-spam temporel : chaque nouveau reload nettoie la console.
    // Le réglage Preserve log reste contrôlé par Chromium.
    if(!clearOnReload)return;
    try{console.clear();}catch(_){}
  }
  // L'Extension Host peut redémarrer pendant une mise à jour, sans que la
  // Webview ni la fenêtre DevTools native soient fermées par VS Code.
  let hostPingSerial=0,hostLastPongSerial=0,hostWasOffline=false;
  let hostAwaitSince=null,hostLastCheck=Date.now(),hostStatusTimer=0;
  // VS Code's bootstrap masks window.parent/window.top with window, but
  // its same-origin outer shell still sends the actual MessageEvent. Comparing
  // source to window.parent therefore rejects genuine host messages.
  // The inspected localhost frames are cross-origin; never trust them as host.
  function isTrustedHostMessage(event){
    const origin=window.origin;
    return typeof origin==='string'&&origin!=='null'&&origin!==''&&
      event.origin===origin&&!!event.source&&event.source!==window&&
      event.source!==f.contentWindow&&
      (!pendingFrame||event.source!==pendingFrame.contentWindow)&&
      event.source!==retiredFrameSource;
  }
  function resetHostConnectionProbe(){hostAwaitSince=null;hostLastCheck=Date.now();}
  function checkExtensionConnection(){
    const now=Date.now(),gap=now-hostLastCheck;hostLastCheck=now;
    if(document.visibilityState==='hidden'){hostAwaitSince=null;return;}
    // Native dialogs, sleep and renderer stalls can suspend this timer. A
    // wall-clock jump alone is not evidence that the Extension Host died.
    if(gap>7000||gap<0||javascriptDialogOpen)hostAwaitSince=null;
    if(!javascriptDialogOpen){
      if(hostAwaitSince===null)hostAwaitSince=now;
      if(now-hostAwaitSince>11000){
        clearTimeout(hostStatusTimer);hostStatusTimer=0;
        connectionStatus.textContent='VWB · extension déconnectée. Si l’aperçu ne revient pas, recharge la fenêtre VS Code.';
        connectionStatus.classList.add('visible');hostWasOffline=true;
      }
    }
    try{vscode.postMessage({command:'hostPing',id:++hostPingSerial});}catch(_){}
  }
  addEventListener('message',function(event){
    if(event.data?.command==='preview-settings' && typeof event.data.clearOnReload==='boolean'){if(isTrustedHostMessage(event))clearOnReload=event.data.clearOnReload;return;}
    if(event.data?.command==='extension-restarting'){
      if(!isTrustedHostMessage(event))return;
      clearTimeout(hostStatusTimer);hostStatusTimer=0;
      connectionStatus.textContent='VWB · extension en cours de redémarrage. Si l’aperçu ne revient pas, recharge la fenêtre VS Code.';
      connectionStatus.classList.add('visible');
      hostWasOffline=true;
      try{f.contentWindow.postMessage({__vwbHostCommand:'extension-restarting'},'*');}catch(_){}
      return;
    }
    if(event.data?.command!=='hostPong')return;
    if(!isTrustedHostMessage(event))return;
    const id=event.data.id;
    if(!Number.isSafeInteger(id)||id<=hostLastPongSerial||id>hostPingSerial)return;
    hostLastPongSerial=id;hostAwaitSince=null;
    if(typeof event.data.dialogOpen==='boolean')applyJavascriptDialogState(event.data.dialogOpen,event.data.revision);
    if(hostWasOffline){hostWasOffline=false;connectionStatus.textContent='VWB · connexion rétablie';
      clearTimeout(hostStatusTimer);
      hostStatusTimer=setTimeout(function(){hostStatusTimer=0;if(!hostWasOffline)connectionStatus.classList.remove('visible');},1700);
    }else if(!hostStatusTimer)connectionStatus.classList.remove('visible');
  });
  setInterval(checkExtensionConnection,3500);
  document.addEventListener('visibilitychange',function(){resetHostConnectionProbe();});
  // Rechargement sûr depuis la console Chromium lorsque le contexte de la
  // Webview VWB est sélectionné. Contrairement au bouton Reload du DevTools
  // natif, cela ne recharge pas le renderer de VS Code lui-même.
  window.vwbReloadPreview=function(){queueKeyboardReload(false);return 'VWB : actualisation de l’aperçu demandée';};
  // Le serializer natif garde le fichier HTML pour restaurer l'onglet après
  // un rechargement de la fenêtre VS Code depuis les DevTools.
  addEventListener('pagehide',persistPreviewPanelState);
  function persistPreviewPanelState(){try{vscode.setState({...vscode.getState(),vwbPanel:{version:1,detachedNative:dmRestoreWanted,entryHtml:${JSON.stringify(session.entryHtml).replace(/</g, '\\u003c')},rootDir:${JSON.stringify(session.rootDir).replace(/</g, '\\u003c')}}});}catch(_){}}
  const vscode=acquireVsCodeApi();
  const mountUpdatePopup=(${require(path.join(__dirname,'..','src/extension/update-popup.js')).mountUpdatePopup.toString()});
  let updatePopup=null;
  let updatePopupOpen=false;
  const mountSettingsCenter=(${require(path.join(__dirname,'..','src/extension/settings-center.js')).mountSettingsCenter.toString()});
  let settingsPopup=null,settingsPopupOpen=false;
  window.__vwbHostApi={
    getState:()=>vscode.getState()||{},
    setState:(patch)=>vscode.setState({...vscode.getState(),...patch}),
    postMessage:(message)=>vscode.postMessage(message)
  };
  const initialUrl=${JSON.stringify(previewUrl)};
  const phpPreview=${session.phpMode ? "true" : "false"};
  const phpLogsEnabled=${session.phpMode&&!session.phpInternalSource ? "true" : "false"};
  let phpLogsTool=null;
  if(phpLogsEnabled){const mountPhpLogs=(${require(path.join(__dirname,'..','src/extension/php-logs-popup.js')).mountPhpLogs.toString()});phpLogsTool=mountPhpLogs(vscode,isTrustedHostMessage);}
  let updateAvailable=null,updateStage='none',updateStatusRequested=false;
  let currentPageUrl=initialUrl;
  function validPageUrl(raw){if(typeof raw!=='string'||!raw)return null;try{const u=new URL(raw,initialUrl);return u.origin===new URL(initialUrl).origin?u.href:null;}catch(_){return null;}}
  function reloadTarget(){return currentPageUrl||f.src;}
  // État persistant minimal. Un port localhost ancien ne peut jamais être restauré.
  let dmRestoreWanted=${JSON.stringify(!!session.detached?.native||session.restoreDmIntent===true)};
  persistPreviewPanelState();
  let raf=0, readyAt=0, navigatingAt=Date.now(), dismissed=false;
  let javascriptDialogOpen=false, javascriptDialogRevision=0, recoveryProbe=0, recoveryProbePending=0;
  function applyJavascriptDialogState(open,revision){
    if(!Number.isSafeInteger(revision)||revision<javascriptDialogRevision)return;
    if(javascriptDialogOpen===open&&revision===javascriptDialogRevision)return;
    javascriptDialogRevision=revision;
    javascriptDialogOpen=open;
    resetHostConnectionProbe();
    recoveryProbePending=0;
    if(open){hideRecovery();}
    else{
      // Give a resumed document a full heartbeat window; a modal is not a crash.
      navigatingAt=Date.now();if(readyAt)readyAt=navigatingAt;
      if(pendingFrame){armPendingTimeout(pendingFrame);finishSeamlessReload();}
    }
  }
  let currentSafe=false, errorCount=0, toastTimeout=0;
  const responsiveTool=(${require(path.join(__dirname,'..','src/extension/viewport-tools.js')).mountViewportTools.toString()})(()=>fit());
  function fit(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;
    const vv=window.visualViewport;
    const w=Math.max(1,Math.ceil(vv&&vv.width?vv.width:document.documentElement.clientWidth||innerWidth));
    const h=Math.max(1,Math.ceil(vv&&vv.height?vv.height:document.documentElement.clientHeight||innerHeight));
    const viewport=responsiveTool?responsiveTool.fit(w,h):{width:w,height:h};
    for(const frame of [f,pendingFrame])if(frame){const w=viewport.width+'px',h=viewport.height+'px';if(frame.style.width!==w)frame.style.width=w;if(frame.style.height!==h)frame.style.height=h;if(frame.style.minWidth!==w)frame.style.minWidth=w;if(frame.style.minHeight!==h)frame.style.minHeight=h;}
    window.__vwbDevtoolsFit?.();
  });}
  // Direct native navigation: keep an inert visual copy of both docks above
  // the replacing document, until its own VWB controls are ready. No POST
  // interception, cookie changes, replay, or privileged HTML from the site.
  const navigationDocks=document.getElementById('vwb-navigation-docks');
  let currentDockToken=null,currentDockOrigin=null,pendingDockToken=null,pendingDockOrigin=null,pendingSourceSyncToken=null,currentSourceSyncToken=null;
  function syncSourceToken(token){const next=typeof token==='string'&&token.length===32?token:null;if(next===currentSourceSyncToken)return;currentSourceSyncToken=next;vscode.postMessage({command:'source-sync-ready',token:next});}
  function validDockToken(token){return typeof token==='string'&&/^[0-9a-f]{32}$/.test(token);}
  function clearNavigationDocks(){
    if(!navigationDocks)return;
    navigationDocks.hidden=true;
    if(navigationDocks.replaceChildren)navigationDocks.replaceChildren();
  }
  function showNavigationDocks(data){
    if(dmChannel||!navigationDocks||!Array.isArray(data)||data.length!==2)return;
    const props=['backgroundColor','color','border','borderRadius','boxShadow','fontFamily','fontSize','fontWeight','lineHeight','textAlign','opacity','padding'];
    function build(item,root=false){
      if(!item||![item.x,item.y,item.w,item.h].every(v=>Number.isFinite(v)&&Math.abs(v)<20000)||item.w<=0||item.h<=0)return null;
      const allowed=root?['dock']:['input','button','range'];if(!allowed.includes(item.kind))return null;
      const el=document.createElement(item.kind==='range'?'input':'div');
      const st=el.style;st.position='absolute';st.boxSizing='border-box';st.left=item.x+'px';st.top=item.y+'px';st.width=item.w+'px';st.height=item.h+'px';
      for(const key of props){const value=item.styles?.[key];if(typeof value==='string'&&value.length<=512)st[key]=value;}
      if(root){st.overflow='hidden';for(const child of (Array.isArray(item.children)?item.children.slice(0,8):[])){const node=build(child);if(node)el.appendChild(node);}}
      else if(item.kind==='range'){
        el.type='range';el.min='20';el.max='400';el.step='5';el.value=String(20+380*Math.max(0,Math.min(1,Number(item.progress)||0)));el.tabIndex=-1;
        st.margin='0';st.padding='0';st.border='0';st.background='transparent';st.accentColor='#70aaff';st.pointerEvents='none';
      }else{
        st.display='flex';st.alignItems='center';st.justifyContent=item.kind==='input'?'flex-start':'center';st.whiteSpace='nowrap';st.overflow='hidden';
        const label=document.createElement('span');label.style.cssText='min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;';label.textContent=String(typeof item.text==='string'?item.text:'').slice(0,2048);el.appendChild(label);
      }
      return el;
    }
    const copies=data.map(item=>build(item,true));if(copies.some(el=>!el))return;
    navigationDocks.replaceChildren(...copies);navigationDocks.hidden=false;
  }
  function showRecovery(text){
    clearNavigationDocks();
    reason.textContent=text||'Le panneau VWB n’a pas démarré ou a disparu. La page est toujours accessible.';
    toggle.classList.add('visible');
    if(!dismissed){panel.classList.add('visible');toast.classList.remove('visible');}
  }
  function hideRecovery(){panel.classList.remove('visible');toggle.classList.remove('visible');}
  function childCommand(name){try{f.contentWindow.postMessage({__vwbHostCommand:name},'*');}catch(_){}}
  // The host also sees exits to the editor chrome or another application.
  let hoverWatchId=0,hoverWatchActive=false,actionHoverPoint=null,opacityHoverPoint=null;
  function stopHoverWatch(){if(!hoverWatchActive)return;hoverWatchActive=false;vscode.postMessage({command:'hover-watch-stop'});}
  const clearChildHover=()=>{actionHoverPoint=null;opacityHoverPoint=null;stopHoverWatch();childCommand('clear-page-hover');};
  addEventListener('blur',()=>{setTimeout(()=>{if(!document.hasFocus())clearChildHover();},0);});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearChildHover();});
  document.documentElement.addEventListener('mouseleave',clearChildHover);
  window.addEventListener('mouseleave',clearChildHover);
  window.addEventListener('pointerleave',clearChildHover);
  window.addEventListener('pagehide',clearChildHover);
  document.addEventListener('pointerout',e=>{if(!e.relatedTarget)clearChildHover();},true);
  let pointerOutsideFrame=false;
  const trackHostPointer=e=>{const outside=e.target!==f&&!f.contains(e.target);if(outside&&!pointerOutsideFrame)clearChildHover();pointerOutsideFrame=outside;};
  for(const name of ['pointermove','mousemove'])document.addEventListener(name,trackHostPointer,true);
  function bindHoverExit(frame){for(const name of ['mouseleave','pointerleave'])frame.addEventListener(name,()=>{if(frame===f)clearChildHover();});for(const name of ['mouseenter','pointerenter'])frame.addEventListener(name,()=>{if(frame===f)pointerOutsideFrame=false;});}
  bindHoverExit(f);
  document.addEventListener('pointerout',e=>{if(e.target===f&&e.relatedTarget)clearChildHover();},true);
  function reportPreviewTitle(title){vscode.postMessage({command:'previewTitle',title:typeof title==='string'?title.slice(0,240):''});}
  // V0.8.12 : précharger la nouvelle page sans retirer la page visible (Édition OFF).
  function cancelSeamlessReload(notifyOld){
    if(pendingTimer){clearTimeout(pendingTimer);pendingTimer=null;}
    if(swapTimer){clearTimeout(swapTimer);swapTimer=null;}
    if(pendingFrame){pendingFrame.remove();pendingFrame=null;}
    pendingLoaded=false;pendingReady=false;pendingScroll=null;pendingTitle=null;pendingPageUrl=null;pendingAddressNavigation=false;pendingDockToken=null;pendingDockOrigin=null;pendingSourceSyncToken=null;
    pendingKeyboardFocus=false;keyboardReloadFromHost=false;
    queuedKeyboardReload=false;queuedKeyboardFocus=false;
    refreshTrack.classList.remove('active','ready');
    if(notifyOld==='cancelled')childCommand('seamless-reload-cancelled');
    else if(notifyOld)childCommand('seamless-reload-failed');
  }
  function queueKeyboardReload(restoreFocus){
    // Une file de taille 1 suffit : 20 appuis pendant le même chargement ne
    // doivent pas créer 20 iframes/20 requêtes, mais le dernier appui compte.
    if(pendingFrame){
      queuedKeyboardReload=true;
      queuedKeyboardFocus=queuedKeyboardFocus||!!restoreFocus;
      pendingKeyboardFocus=pendingKeyboardFocus||
        (!!restoreFocus&&document.hasFocus());
      return;
    }
    startSeamlessReload(reloadTarget(),null,!!restoreFocus);
  }
  function finishSeamlessReload(){
    if(javascriptDialogOpen||!pendingFrame||!pendingLoaded||!pendingReady||swapTimer)return;
    if(pendingTimer){clearTimeout(pendingTimer);pendingTimer=null;}
    const next=pendingFrame, previous=f;
    if(dmChannel){try{next.contentWindow.postMessage({__vwbHostCommand:'dm-control',enabled:true,channel:dmChannel,mirror:dmMirrorMode,native:dmNativeMode,viewportNarrow:dmViewportNarrow,refresh:true},new URL(initialUrl).origin);}catch(_){}}
    // Masquer le pourcentage initial : en mode lecture le nouvel aperçu charge en coulisses.
    try{next.contentWindow.postMessage({__vwbHostCommand:'quiet-complete'},'*');}catch(_){}
    // Restaurer la position de lecture avant de révéler le document prêt.
    if(pendingScroll){try{next.contentWindow.postMessage({__vwbHostCommand:'restore-scroll',x:pendingScroll.x,y:pendingScroll.y},'*');}catch(_){}}
    // Préparer aussi l’opacité de l’interface avant l’échange des iframes.
    if(opacityHoverPoint){try{next.contentWindow.postMessage({__vwbHostCommand:'restore-opacity-hover',point:opacityHoverPoint},'*');}catch(_){}}
    refreshTrack.classList.add('ready');
    // Le nouvel aperçu est prêt : échange atomique, sans superposition/fondu
    // de deux jeux de docks Zoom/URL durant les 155 ms précédents.
    swapTimer=setTimeout(()=>{
      swapTimer=null;
      if(pendingFrame!==next||javascriptDialogOpen)return;
      // Ne restaurer le focus que si l'utilisateur est resté dans la Webview.
      // Un save dans l'éditeur, un clic sur les outils de récupération ou le
      // focus des DevTools ne doivent pas être détournés par un reload différé.
      const previousStillFocused=document.activeElement===previous;
      const hostSurfaceFocused=document.activeElement===document.body||document.activeElement===document.documentElement;
      const restoreKeyboard=pendingKeyboardFocus&&document.hasFocus()&&
        (previousStillFocused||hostSurfaceFocused);
      const handoffActionPoint=actionHoverPoint,handoffOpacityPoint=opacityHoverPoint;actionHoverPoint=null;
      stopHoverWatch();const retiredWindow=previous.contentWindow;
      next.style.transition='none';next.style.opacity='1';next.style.pointerEvents='auto';
      // La prise de focus AVANT la suppression de l'ancienne iframe évite
      // une fenêtre où les touches repartent vers le workbench VS Code.
      if(restoreKeyboard){
        try{next.focus({preventScroll:true});}catch(_){try{next.focus();}catch(__){}}
        try{next.contentWindow.focus();}catch(_){}
      }
      try{previous.remove();}catch(_){}
      retiredFrameSource=retiredWindow;retiredFrameUntil=Date.now()+1200;
      next.id='vwb-frame';next.style.zIndex='0';
      f=next;pendingFrame=null;pendingLoaded=false;pendingReady=false;pendingScroll=null;pendingAddressNavigation=false;
      relayPreviewVisibility(f,previewHostVisible&&!document.hidden);
      if(dmChannel){try{next.contentWindow.postMessage({__vwbHostCommand:'dm-control',enabled:true,channel:dmChannel,mirror:dmMirrorMode,native:dmNativeMode,viewportNarrow:dmViewportNarrow,refresh:true},new URL(initialUrl).origin);}catch(_){}}
      opacityHoverPoint=handoffOpacityPoint;
      if(handoffOpacityPoint){try{next.contentWindow.postMessage({__vwbHostCommand:'restore-opacity-hover',point:handoffOpacityPoint},'*');}catch(_){}}
      if(handoffActionPoint){try{next.contentWindow.postMessage({__vwbHostCommand:'restore-action-hover',point:handoffActionPoint},'*');}catch(_){}}
      currentDockToken=pendingDockToken;currentDockOrigin=pendingDockOrigin;pendingDockToken=null;pendingDockOrigin=null;syncSourceToken(pendingSourceSyncToken);pendingSourceSyncToken=null;clearNavigationDocks();
      pendingKeyboardFocus=false;keyboardReloadFromHost=false;
      if(pendingPageUrl)currentPageUrl=pendingPageUrl;else currentPageUrl=validPageUrl(next.src)||currentPageUrl;
      pendingPageUrl=null;
      if(pendingTitle!==null)reportPreviewTitle(pendingTitle);
      pendingTitle=null;
      // NE PAS vider ici : les nouveaux scripts ont déjà émis leurs logs.
      readyAt=Date.now();navigatingAt=readyAt;hideRecovery();
      refreshTrack.classList.remove('active','ready');
      // La requête enregistrée durant le préchargement devient effective
      // APRES le swap. L'ancienne iframe ne peut plus la perdre en disparaissant.
      if(queuedKeyboardReload){
        const wantFocus=queuedKeyboardFocus;
        queuedKeyboardReload=false;queuedKeyboardFocus=false;
        startSeamlessReload(reloadTarget(),null,wantFocus&&document.hasFocus());
      }
    },0);
  }
  function armPendingTimeout(next){
    if(pendingTimer)clearTimeout(pendingTimer);
    pendingTimer=setTimeout(()=>{
      pendingTimer=null;
      if(pendingFrame!==next)return;
      if(javascriptDialogOpen){armPendingTimeout(next);return;}
      cancelSeamlessReload(true);
      toast.textContent='Actualisation différée : la page précédente reste affichée.';
      toast.classList.add('visible');clearTimeout(toastTimeout);
      toastTimeout=setTimeout(()=>toast.classList.remove('visible'),3300);
    },15000);
  }
  function startSeamlessReload(url,scroll,restoreKeyboardFocus,addressNavigation=false){
    if(javascriptDialogOpen||pendingFrame)return;
    // Le raccourci peut provenir de l'iframe ou de la Webview parent. Un
    // rechargement lancé en arrière-plan ne doit jamais voler le focus.
    pendingKeyboardFocus=!!restoreKeyboardFocus&&document.hasFocus();
    clearPreviewConsole(); // Début de transaction, avant next.src / l'exécution des scripts.
    try{
      const target=new URL(url||f.src,initialUrl),current=new URL(f.src,initialUrl);
      if(target.origin!==current.origin)throw Error('Origine différente');
      const next=document.createElement('iframe');
      next.id='vwb-frame-next';next.tabIndex=-1;next.name='__vwb_preview_frame';next.title=f.title;bindHoverExit(next);
      next.setAttribute('allow',f.getAttribute('allow')||'clipboard-read; clipboard-write');
      next.addEventListener('load',()=>{if(pendingFrame===next){pendingLoaded=true;childCommand('quiet-loading-dom');finishSeamlessReload();}else if(f===next){navigatingAt=Date.now();readyAt=0;fit();}});
      pendingFrame=next;pendingLoaded=false;pendingReady=false;pendingTitle=null;pendingPageUrl=null;pendingAddressNavigation=addressNavigation;
      pendingScroll=scroll&&typeof scroll==='object'?{x:Number(scroll.x)||0,y:Number(scroll.y)||0}:null;
      childCommand('quiet-loading-start');
      // Le badge VWB garde l'animation historique ; aucune barre parallèle.
      refreshTrack.classList.remove('active','ready');
      next.src=target.href;f.after(next);fit();
      armPendingTimeout(next);
    }catch(_){cancelSeamlessReload(true);}
  }
  // Si la frame initialement focalisée disparaît lors du swap, Chromium peut
  // laisser le focus dans ce document parent. Sans relais, le deuxième Cmd+R
  // est perdu car le gestionnaire de la page vit dans l'iframe remplacée.
  document.addEventListener('keydown',event=>{
    if((event.metaKey||event.ctrlKey)&&!event.altKey&&!event.shiftKey&&String(event.key).toLowerCase()==='l'){event.preventDefault();event.stopImmediatePropagation();childCommand('focus-address');return;}
    if(event.isTrusted&&event.key==='Tab'&&event.ctrlKey&&!event.altKey&&!event.metaKey){event.preventDefault();event.stopImmediatePropagation();if(!event.repeat)vscode.postMessage({command:'editor-tab',reverse:event.shiftKey===true});return;}
    const reloadKey=(event.metaKey||event.ctrlKey)&&!event.altKey&&!event.shiftKey&&
      String(event.key||'').toLowerCase()==='r';
    if(!reloadKey||event.defaultPrevented||event.isComposing)return;
    const el=event.target;
    if(el&&el.nodeType===1&&(
      el.matches('input,textarea,select,[contenteditable],[role="textbox"]')||
      el.closest('[contenteditable],[role="textbox"]')||
      panel.contains(el)||toggle.contains(el)))return;
    event.preventDefault();event.stopImmediatePropagation();
    if(pendingFrame){queueKeyboardReload(true);return;}
    keyboardReloadFromHost=true;
    // Ce raccourci appartient désormais à la Webview parente. En cas de
    // perte du focus de l'iframe, pas de message asynchrone susceptible de
    // viser une iframe déjà supprimée.
    startSeamlessReload(reloadTarget(),null,true);
  },true);
  function loadPreview(url){
    stopHoverWatch();clearPreviewConsole();clearNavigationDocks();currentDockToken=null;currentDockOrigin=null;
    cancelSeamlessReload(false);
    readyAt=0;navigatingAt=Date.now();dismissed=false;hideRecovery();toast.classList.remove('visible');
    currentPageUrl=validPageUrl(url)||currentPageUrl;
    f.src=url;
  }
  let dmChannel=${JSON.stringify(session.detached?.channel||null)},dmMirrorMode=${JSON.stringify(!!session.detached&&!session.detached.native)},dmNativeMode=${JSON.stringify(!!session.detached?.native)},dmViewportNarrow=false;
  function syncPreviewDmBoot(frame,dockToken){
    const message=dmChannel?{__vwbHostCommand:'dm-control',enabled:true,channel:dmChannel,mirror:dmMirrorMode,native:dmNativeMode,viewportNarrow:dmViewportNarrow,refresh:true}:{__vwbHostCommand:'dm-boot-attached',dockToken};
    try{frame.contentWindow.postMessage(message,new URL(initialUrl).origin);}catch(_){}
  }
  addEventListener('message',e=>{
    if(e.data?.command==='version-discovery-result'){if(!isTrustedHostMessage(e)||pendingFrame)return;try{f.contentWindow.postMessage({__vwbVersionDiscoveryResult:true,id:e.data.id,ok:e.data.ok,count:e.data.count},new URL(initialUrl).origin);}catch(_){}return;}
    if(e.data?.command==='source-sync-refresh'){
      if(!isTrustedHostMessage(e))return;
      if(pendingFrame)return;
      const target=e.data.entry===true?initialUrl:reloadTarget();
      syncSourceToken(null);startSeamlessReload(target,null,false);return;
    }
    if(e.data?.command==='source-sync-select'){
      if(!isTrustedHostMessage(e))return;const d=e.data;
      if(pendingFrame||d.token!==currentSourceSyncToken){vscode.postMessage({command:'source-sync-result',id:d.id,token:d.token,count:0,reason:'Aperçu en cours de navigation ou de rechargement.'});return;}
      try{f.contentWindow.postMessage({__vwbHostCommand:'source-sync-select',id:d.id,token:d.token,ids:d.ids,missing:d.missing},new URL(initialUrl).origin);}catch(_){}return;
    }
    if(e.data?.command==='vwb-settings-appearance'){
      if(!isTrustedHostMessage(e))return;
      for(const frame of [f,pendingFrame])if(frame)try{frame.contentWindow.postMessage({__vwbSettingsAppearance:true,accent:e.data.accent,radius:e.data.radius},new URL(initialUrl).origin);}catch(_){}return;
    }
    if(e.data?.command==='vwb-settings-popup'){
      if(!isTrustedHostMessage(e))return;
      if(e.data.open===true){updatePopup?.dismiss();if(!settingsPopup)settingsPopup=mountSettingsCenter((action,instance,payload)=>vscode.postMessage({command:'vwb-settings-action',action,instance,payload}));}
      settingsPopup?.receive(e.data);settingsPopupOpen=e.data.open===true;
      try{f.contentWindow.postMessage({__vwbSettingsPopupOpen:true,open:settingsPopupOpen},new URL(initialUrl).origin);}catch(_){}return;
    }
    if(e.data?.command==='vwb-update-popup'){
      if(!isTrustedHostMessage(e))return;
      if(e.data.open===true)settingsPopup?.dismiss();
      if(e.data.open===true&&!updatePopup)updatePopup=mountUpdatePopup((action,instance)=>vscode.postMessage({command:'vwb-update-popup-action',action,instance}));
      updatePopup?.receive(e.data);updatePopupOpen=e.data.open===true;
      try{f.contentWindow.postMessage({__vwbUpdatePopupOpen:true,open:updatePopupOpen},new URL(initialUrl).origin);}catch(_){}return;
    }
    if(e.data?.command==='vwb-update-status'){
      if(!isTrustedHostMessage(e)||typeof e.data.available!=='boolean')return;
      updateAvailable=e.data.available;updateStage=['none','download','install','reload'].includes(e.data.stage)?e.data.stage:updateAvailable?'download':'none';
      try{f.contentWindow.postMessage({__vwbUpdateStatus:true,available:updateAvailable,stage:updateStage},new URL(initialUrl).origin);if(pendingFrame)pendingFrame.contentWindow.postMessage({__vwbUpdateStatus:true,available:updateAvailable,stage:updateStage},new URL(initialUrl).origin);}catch(_){}return;
    }
    if(e.data?.command==='dm-control'||e.data?.command==='dm-action'){
      if(!isTrustedHostMessage(e))return;const d=e.data;
      if(d.command==='dm-control'){if(d.enabled===true){dmChannel=d.channel;dmMirrorMode=d.mirror===true;dmNativeMode=d.native===true;dmViewportNarrow=d.viewportNarrow===true;clearNavigationDocks();}else if(dmChannel===d.channel){dmChannel=null;dmViewportNarrow=false;}else return;const wanted=!!dmChannel&&dmNativeMode;if(wanted!==dmRestoreWanted){dmRestoreWanted=wanted;persistPreviewPanelState();}}
      else if(d.channel!==dmChannel||(pendingFrame&&!(dmNativeMode&&d.action?.action==='cancel-loading')))return;
      const relay={__vwbHostCommand:d.command,channel:d.channel,enabled:d.enabled,mirror:d.mirror,native:d.native,viewportNarrow:d.viewportNarrow===true,refresh:d.refresh,action:d.action};
      try{f.contentWindow.postMessage(relay,new URL(initialUrl).origin);}catch(_){}
      if(d.command==='dm-control'&&pendingFrame){try{pendingFrame.contentWindow.postMessage(relay,new URL(initialUrl).origin);}catch(_){}}
      return;
    }
    if(e.data?.command==='javascript-dialog-state'||e.data?.command==='recovery-probe-result'){
      // Do not accept suspension or recovery authorization from either page iframe.
      if(!isTrustedHostMessage(e))return;
      const d=e.data;
      if(d.command==='javascript-dialog-state'){
        if(typeof d.open==='boolean')applyJavascriptDialogState(d.open,d.revision);
      }else if(d.id===recoveryProbePending&&typeof d.dialogOpen==='boolean'){
        recoveryProbePending=0;applyJavascriptDialogState(d.dialogOpen,d.revision);
        if(!javascriptDialogOpen)recoverIfUnresponsive();
      }
      return;
    }
    if(e.data?.command==='native-hover-exit'){if(hoverWatchActive&&e.data.id===hoverWatchId)clearChildHover();return;}
    if(e.data?.command==='preview-visibility'){if(!isTrustedHostMessage(e)||typeof e.data.visible!=='boolean')return;previewHostVisible=e.data.visible;relayPreviewVisibility(f,previewHostVisible&&!document.hidden);if(pendingFrame)relayPreviewVisibility(pendingFrame,false);return;}
    if(e.data?.command==='clear-page-hover'){clearChildHover();return;}
    if(e.data?.command==='safePreviewReload'){
      queueKeyboardReload(false);return;
    }
    if(e.data?.command==='clipboard-result'||e.data?.command==='clipboard-paste-result'){
      try{f.contentWindow.postMessage(e.data.result,'*');}catch(_){}
      return;
    }
    if(!e.data||typeof e.data!=='object')return;
    const fromCurrent=e.source===f.contentWindow;
    const fromPending=!!pendingFrame&&e.source===pendingFrame.contentWindow;
    const d=e.data;
    // Les événements postMessage sont asynchrones. Un dernier Cmd+R de
    // l'iframe qui vient d'être retirée peut arriver APRES son remplacement.
    if(d.__vwbHost==='manual-reload-pending'){
      const fromJustRetired=e.source===retiredFrameSource&&Date.now()<retiredFrameUntil;
      if(fromCurrent||fromJustRetired)queueKeyboardReload(d.restoreKeyboardFocus===true);
      return;
    }
    // A native navigation may retire the source WindowProxy before the
    // pagehide message is delivered. Accept ONLY this inert visual handoff
    // with the last ready document's unpredictable token and exact origin.
    if(d.__vwbHost==='preview-reloading'&&!pendingFrame&&validDockToken(d.dockToken)&&d.dockToken===currentDockToken&&e.origin===currentDockOrigin){
      currentDockToken=null;currentDockOrigin=null;
      clearPreviewConsole();showNavigationDocks(d.docks);return;
    }
    if(!fromCurrent&&!fromPending)return;
    // Reply before any chrome is revealed, including preloaded replacement frames.
    if((d.__vwbHost==='dm-boot-request'||d.__vwbHost==='ready'&&d.dmBootPending===true)&&e.origin===new URL(initialUrl).origin&&validDockToken(d.dockToken)){syncPreviewDmBoot(fromPending?pendingFrame:f,d.dockToken);if(d.__vwbHost==='dm-boot-request')return;}
    if(d.__vwbHost==='opacity-boot-request'&&validDockToken(d.dockToken)){
      const frame=fromPending?pendingFrame:f;
      relayPreviewVisibility(frame,!fromPending&&previewHostVisible&&!document.hidden);
      try{frame.contentWindow.postMessage({__vwbHostCommand:'opacity-boot-state',dockToken:d.dockToken,point:pointerOutsideFrame?null:opacityHoverPoint},'*');}catch(_){}return;
    }
    if(fromPending){
      if(d.__vwbHost==='page-title'&&typeof d.title==='string'){if(pendingAddressNavigation&&Number(d.httpStatus)>=400){const status=Number(d.httpStatus);cancelSeamlessReload(false);try{f.contentWindow.postMessage({__vwbHostCommand:'address-http-error',status},'*');}catch(_){}return;}pendingTitle=d.title;pendingPageUrl=validPageUrl(d.url);return;}
      if(d.__vwbHost==='ready'){relayPreviewVisibility(pendingFrame,false);pendingReady=true;pendingSourceSyncToken=e.origin===new URL(initialUrl).origin?d.sourceSyncToken:null;if(validDockToken(d.dockToken)){pendingDockToken=d.dockToken;pendingDockOrigin=e.origin;}childCommand('quiet-loading-ready');finishSeamlessReload();}
      return; // Ne pas afficher les diagnostics du document encore invisible.
    }
    if(d.__vwbHost==='version-discovery'){if(fromCurrent&&e.origin===new URL(initialUrl).origin&&!pendingFrame&&typeof d.id==='string'&&/^[a-z0-9-]{1,80}$/.test(d.id))vscode.postMessage({command:'version-discovery',id:d.id});return;}
    if(d.__vwbHost==='open-vwb-repository'){if(fromCurrent&&e.origin===new URL(initialUrl).origin&&!pendingFrame)vscode.postMessage({command:'open-vwb-repository'});return;}
    if(d.__vwbHost==='editor-tab'){if(e.origin===new URL(initialUrl).origin&&!pendingFrame&&typeof d.reverse==='boolean')vscode.postMessage({command:'editor-tab',reverse:d.reverse});return;}
    if(d.__vwbHost==='source-sync-token'){if(e.origin===new URL(initialUrl).origin&&!pendingFrame)syncSourceToken(d.token);return;}
    if(d.__vwbHost==='source-sync-result'){if(e.origin===new URL(initialUrl).origin&&!pendingFrame)vscode.postMessage({command:'source-sync-result',id:d.id,token:d.token,count:d.count,reason:d.reason});return;}
    if(d.__vwbHost==='dm-ui'){if(dmChannel&&d.channel===dmChannel&&e.origin===new URL(initialUrl).origin&&!pendingFrame)vscode.postMessage({command:'dm-ui',channel:d.channel,ui:d.ui});return;}
    if(d.__vwbHost==='dm-state'){if(dmChannel&&d.channel===dmChannel&&e.origin===new URL(initialUrl).origin&&(!pendingFrame||dmNativeMode))vscode.postMessage({command:'dm-state',channel:d.channel,snapshot:d.snapshot});return;}
    if(d.__vwbHost==='opacity-hover-point'){
      const p=d.point;opacityHoverPoint=p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.y>=0&&p.x<innerWidth&&p.y<innerHeight?{x:p.x,y:p.y}:null;return;
    }
    if(d.__vwbHost==='action-hover-point'){
      const p=d.point;actionHoverPoint=p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.y>=0&&p.x<innerWidth&&p.y<innerHeight&&typeof p.key==='string'&&p.key.length<=80&&/^(?:__vwb_|url:|zoom:)/.test(p.key)?{x:p.x,y:p.y,key:p.key}:null;
      return;
    }
    if(d.__vwbHost==='hover-watch-stop'){stopHoverWatch();return;}
    if(d.__vwbHost==='hover-watch'){
      if(document.hidden)return;pointerOutsideFrame=false;
      const {x,y,left,top,width,height}=d;
      if(![x,y,left,top,width,height].every(Number.isFinite)||width<=0||height<=0)return;
      hoverWatchActive=true;vscode.postMessage({command:'hover-watch',id:++hoverWatchId,x,y,left,top,width,height});return;
    }
    if(d.__vwbHost==='page-title'){
      if(typeof d.url==='string')currentPageUrl=validPageUrl(d.url)||currentPageUrl;
      if(typeof d.title==='string')reportPreviewTitle(d.title);
      return;
    }
    if(d.__vwbHost==='address-navigate'){
      const target=validPageUrl(d.url);let allowed=false;
      try{const u=new URL(target),decoded=decodeURIComponent(u.pathname);allowed=!!target&&!u.username&&!u.password&&!decoded.startsWith('//')&&!decoded.split('/').some(x=>x.startsWith('.')||x.startsWith('__vwb')||x.includes(String.fromCharCode(92))||x.includes(String.fromCharCode(0)))&&(phpPreview||/\\.html?$/i.test(decoded)||decoded==='/');}catch(_){}
      if(!allowed||pendingFrame){childCommand('seamless-reload-failed');return;}
      startSeamlessReload(target,null,d.restoreKeyboardFocus===true,true);return;
    }
    if(d.__vwbHost==='seamless-reload'){
      startSeamlessReload(d.url,d.scroll,
        d.restoreKeyboardFocus===true||keyboardReloadFromHost);return;
    }
    if(d.__vwbHost==='server-shutdown'){
      clearTimeout(hostStatusTimer);hostStatusTimer=0;
      hostWasOffline=true;
      connectionStatus.textContent='VWB · extension arrêtée ou mise à jour. Rechargez la fenêtre VS Code pour reconnecter l’aperçu.';
      connectionStatus.classList.add('visible');
      return;
    }
    if(d.__vwbHost==='preview-reloading'){
      // Pagehide/reload interne : Chromium ne considère pas forcément cela
      // comme une navigation de sa Webview parente.
      if(!pendingFrame)clearPreviewConsole();
      return;
    }
    if(d.__vwbHost==='seamless-cancel'){
      if(pendingFrame){cancelSeamlessReload('cancelled');}
      return;
    }
    if(d.__vwbHost==='clipboard-paste'){
      // Le contenu de la page est potentiellement non fiable. Aucun script de
      // l'iframe ne peut lire silencieusement le presse-papiers de l'OS.
      const id=Number.isSafeInteger(d.id)?d.id:0;
      if(id>0)vscode.postMessage({command:'pasteClipboard',id:id});
      return;
    }
    if(d.__vwbHost==='clipboard-copy'){
      const value=typeof d.value==='string'?d.value:'';
      const id=Number.isSafeInteger(d.id)?d.id:0;
      if(value.length<=500000&&value.length>0){vscode.postMessage({command:'copyClipboard',value:value,id:id});}
      else{try{f.contentWindow.postMessage({__vwbHostCommand:'clipboard-result',id:id,ok:false,error:'Texte vide ou trop volumineux'},'*');}catch(_){}}
      return;
    }
    if(d.__vwbHost==='preview-tool-open'){if(e.origin===new URL(initialUrl).origin&&!pendingFrame&&Number.isFinite(d.x)&&Number.isFinite(d.y)){const r=f.getBoundingClientRect(),x=Math.max(8,Math.min(innerWidth-8,r.left+d.x)),y=Math.max(8,Math.min(innerHeight-8,r.top+d.y));if(d.tool==='responsive')responsiveTool?.open(x,y);else if(d.tool==='php-logs'&&phpLogsEnabled)phpLogsTool?.open(x,y);}return;}
    if(d.__vwbHost==='focus-entry-file'){if(e.source===f.contentWindow&&e.origin===new URL(initialUrl).origin&&!pendingFrame)vscode.postMessage({command:'focus-entry-file'});return;}
    if(d.__vwbHost==='settings-request'){if(e.origin===new URL(initialUrl).origin){const a=d.anchor,r=f.getBoundingClientRect();const anchor=a&&['left','top','right','bottom','panelTop','panelBottom'].every(k=>Number.isFinite(a[k]))?{left:a.left+r.left,right:a.right+r.left,top:a.top+r.top,bottom:a.bottom+r.top,panelTop:a.panelTop+r.top,panelBottom:a.panelBottom+r.top}:null;vscode.postMessage({command:'vwb-settings-request',anchor});}return;}
    if(d.__vwbHost==='settings-dismiss'){if(e.origin===new URL(initialUrl).origin)settingsPopup?.dismiss();return;}
    if(d.__vwbHost==='update-request'){if(e.origin===new URL(initialUrl).origin)vscode.postMessage({command:'vwb-update-request',anchor:d.anchor});return;}
    if(d.__vwbHost==='update-dismiss'){if(e.origin===new URL(initialUrl).origin)updatePopup?.dismiss();return;}
    if(d.__vwbHost==='dm-open-request'){if(e.origin===new URL(initialUrl).origin)vscode.postMessage({command:'dm-open-request'});return;}
    if(d.__vwbHost==='native-devtools'){
      vscode.postMessage({command:'openNativeDevTools'});
    }
    if(d.__vwbHost==='css-preview-source'&&e.origin===new URL(initialUrl).origin){if(Number.isSafeInteger(d.line)&&d.line>0&&d.line<=1000000&&(d.fileId===undefined||typeof d.fileId==='string'&&d.fileId.length<=64))vscode.postMessage({command:'css-preview-source',line:d.line,fileId:d.fileId});return;}
    if(d.__vwbHost==='ready'){
      syncSourceToken(e.origin===new URL(initialUrl).origin?d.sourceSyncToken:null);
      if(e.origin===new URL(initialUrl).origin){if(!updateStatusRequested){updateStatusRequested=true;vscode.postMessage({command:'vwb-update-watch'});}if(updatePopupOpen)try{f.contentWindow.postMessage({__vwbUpdatePopupOpen:true,open:true},e.origin);}catch(_){}if(updateAvailable!==null)try{f.contentWindow.postMessage({__vwbUpdateStatus:true,available:updateAvailable,stage:updateStage},e.origin);}catch(_){}}
      // Signal de bon fonctionnement, jamais un point de nettoyage console.
      if(validDockToken(d.dockToken)){const changed=currentDockToken!==d.dockToken;currentDockToken=d.dockToken;currentDockOrigin=e.origin;if(changed&&opacityHoverPoint){try{f.contentWindow.postMessage({__vwbHostCommand:'restore-opacity-hover',point:opacityHoverPoint},'*');}catch(_){}}}
      readyAt=Date.now();hideRecovery();clearNavigationDocks();
    }else if(d.__vwbHost==='error'){
      const message=String(d.message||'Erreur détectée sur la page').slice(0,180);
      // V0.8.7 : les erreurs de ressource 404 / fichier introuvable restent visibles
      // dans les DevTools Chromium natifs, mais n’encombrent plus l’overlay VWB.
      if(/^Ressource introuvable\s*:/i.test(message)) return;
      errorCount++;
      toast.textContent='⚠ '+errorCount+' erreur'+(errorCount>1?'s':'')+' · '+message;
      if(!panel.classList.contains('visible'))toast.classList.add('visible');
      clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>toast.classList.remove('visible'),4200);
    }
  });
  // Watchdog indépendant du HTML utilisateur : récupération unique en cas
  // de reload Chromium de l'iframe qui laisse le runtime d'inspection absent.
  let autoRecoveryAttempts=0;
  function recoveryNeeded(){
    if(javascriptDialogOpen||document.hidden||!previewHostVisible)return false;
    const now=Date.now();
    return readyAt?now-navigatingAt>=3200&&now-readyAt>5300:now-navigatingAt>=15000;
  }
  function recoverIfUnresponsive(){
    if(!recoveryNeeded())return;
    if(!pendingFrame&&autoRecoveryAttempts<1&&Date.now()-navigatingAt>(readyAt?5500:15000)){
      autoRecoveryAttempts++;
      const retry=new URL(reloadTarget()||initialUrl,initialUrl);
      retry.searchParams.set('__vwb_retry',String(Date.now()));
      loadPreview(retry.href);
      return;
    }
    showRecovery('L’interface VWB ne répond plus après le rechargement Chromium. Une récupération automatique a été tentée. Utilisez Réessayer ou Mode sécurisé.');
  }
  setInterval(()=>{
    if(!recoveryNeeded())return;
    // Ask the authoritative host before destroying a possibly modal-blocked frame.
    // A missing host response must not trigger a destructive reload.
    if(!recoveryProbePending){
      const id=++recoveryProbe;recoveryProbePending=id;
      try{vscode.postMessage({command:'recovery-probe',id});}catch(_){}
      setTimeout(()=>{if(recoveryProbePending===id)recoveryProbePending=0;},3000);
    }
  },1250);
  document.getElementById('vwb-retry').onclick=()=>{
    const url=new URL(currentPageUrl||initialUrl);
    url.searchParams.set('__vwb_retry',String(Date.now()));
    loadPreview(url.href);
  };
  document.getElementById('vwb-safe').onclick=()=>{
    currentSafe=true;const url=new URL(currentPageUrl||initialUrl);url.searchParams.set('__vwb_safe','1');
    url.searchParams.set('__vwb_retry',String(Date.now()));loadPreview(url.href);
  };
  document.getElementById('vwb-source').onclick=()=>vscode.postMessage({command:'openSource'});
  document.getElementById('vwb-dismiss').onclick=()=>{dismissed=true;panel.classList.remove('visible');};
  toggle.onclick=()=>{dismissed=false;panel.classList.add('visible');toast.classList.remove('visible');};
  toast.onclick=()=>{toast.classList.remove('visible');vscode.postMessage({command:'openNativeDevTools'});};
  fit();addEventListener('resize',fit,{passive:true});
  if(window.visualViewport)visualViewport.addEventListener('resize',fit,{passive:true});
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(fit).observe(document.documentElement);
  // load arrive après les scripts initiaux de l'iframe : effacer ici serait trop tard.
  f.addEventListener('load',()=>{navigatingAt=Date.now();readyAt=0;fit();});
  try{vscode.postMessage({command:'preview-shell-ready'});}catch(_){}
})();</script></body></html>`;
  // VS Code can deliver a real Webview click before the active-view event.
  // Keep one short-lived request for this panel; never open from a hidden view.
  const dmLaunch=createDmLaunchGate(session,panel);
  const watchRestoredShell=!!restoredPanel&&process.platform==='win32';
  let restoredShellReady=false,restoredShellRetry=false,restoredShellTimer=null;
  function cancelRestoredShellWatch(){if(restoredShellTimer!==null){clearTimeout(restoredShellTimer);restoredShellTimer=null;}}
  function confirmRestoredShell(){restoredShellReady=true;cancelRestoredShellWatch();}
  function watchRestoredShellStartup(){
    if(!watchRestoredShell||restoredShellReady||restoredShellRetry||restoredShellTimer!==null||session.disposed||extensionShuttingDown||session.panel!==panel||!panel.visible)return;
    restoredShellTimer=setTimeout(()=>{
      restoredShellTimer=null;
      if(restoredShellReady||restoredShellRetry||session.disposed||extensionShuttingDown||session.panel!==panel||!panel.visible)return;
      restoredShellRetry=true;
      // Preserve the VS Code tab/group, session, server and all other previews.
      try{panel.webview.html=session.previewShell;vscode.window.setStatusBarMessage('VWB · récupération de l’aperçu restauré dans son onglet',4000);}catch(_){}
    },8000);
  }
  panel.onDidDispose(cancelRestoredShellWatch);
  panel.webview.onDidReceiveMessage(async message => {
    if (!message || typeof message !== 'object') return;
    if(message.command==='preview-shell-ready'){if(!session.disposed&&session.panel===panel)confirmRestoredShell();return;}
    if(message.command==='focus-entry-file'){if(session.panel===panel&&!session.disposed&&panel.visible)await focusPreviewEntry(session);return;}
    if(message.command==='version-discovery'){
      const {recordVersionDiscovery,validDiscoveryId}=require(path.join(__dirname,'..','src/extension/version-discoveries.js'));
      if(session.panel!==panel||session.disposed||!panel.visible||!vscode.workspace.isTrusted||!validDiscoveryId(message.id))return;
      let count,ok=false;try{count=await recordVersionDiscovery(extensionContext?.globalState);ok=true;}catch(_){}
      if(session.panel===panel&&!session.disposed)try{await panel.webview.postMessage({command:'version-discovery-result',id:message.id,ok,count});}catch(_){}return;
    }
    if(message.command==='open-vwb-repository'){if(session.panel===panel&&!session.disposed&&panel.visible&&vscode.workspace.isTrusted===true)try{await vscode.env.openExternal(vscode.Uri.parse('https://github.com/BenEight8/Visual-Web-Builder'));}catch(_){}return;}
    if(message.command==='editor-tab'){if(session.panel===panel&&!session.disposed&&panel.active&&vscode.workspace.isTrusted===true&&typeof message.reverse==='boolean'){try{await vscode.commands.executeCommand(message.reverse?'workbench.action.quickOpenLeastRecentlyUsedEditor':'workbench.action.quickOpenPreviousRecentlyUsedEditor');}catch(_){}}return;}
    if(message.command==='vwb-php-logs-read'){
      if(session.disposed||session.panel!==panel||!panel.visible||!session.phpMode||session.phpInternalSource||vscode.workspace.isTrusted!==true||!Number.isSafeInteger(message.id)||message.id<1)return;
      if(session.phpLogReadPending)return;
      const now=Date.now();if(now-(session.phpLogReadAt||0)<1000)return;
      session.phpLogReadAt=now;session.phpLogReadPending=true;
      try{
        const {readPhpLogSnapshot}=require(path.join(__dirname,'..','src/extension/php-logs-popup.js'));
        const snapshot=await readPhpLogSnapshot(session,phpChildProcess.execFile,process.platform,fs.existsSync);
        if(!session.disposed&&session.panel===panel&&panel.visible&&vscode.workspace.isTrusted===true)await panel.webview.postMessage({command:'vwb-php-logs-result',id:message.id,...snapshot});
      }catch(_){if(!session.disposed&&session.panel===panel&&panel.visible&&vscode.workspace.isTrusted===true)try{await panel.webview.postMessage({command:'vwb-php-logs-result',id:message.id,source:'PHP',text:'Lecture des logs impossible.'});}catch(__){}}
      finally{session.phpLogReadPending=false;}
      return;
    }
    if(message.command==='source-sync-ready'){if(session.panel===panel&&!session.disposed)session.sourceSyncActive=session.sourceSyncRenders?.has(message.token)?message.token:null;return;}
    if(message.command==='source-sync-result'){
      const request=session.sourceSyncRequest;
      if(session.panel!==panel||!request||request.id!==message.id||request.token!==message.token||Date.now()-request.at>10000)return;
      session.sourceSyncRequest=null;
      const count=Number.isInteger(message.count)?Math.max(0,Math.min(120,message.count)):0;
      const reason=typeof message.reason==='string'?message.reason.slice(0,200):'';
      if(count)vscode.window.setStatusBarMessage('VWB Source Sync · '+count+' élément(s) localisé(s)'+(reason?' · '+reason:''),5000);
      else vscode.window.showWarningMessage('VWB Source Sync · '+(reason||'Aucune occurrence visible.'));
      return;
    }
    if(message.command==='dm-ui'){if(session.panel===panel)acceptDetachedUi(session,message);return;}
    if(message.command==='dm-state'){if(session.panel===panel)acceptDetachedSnapshot(session,message);return;}
    if(message.command==='vwb-settings-request'){if(session.panel===panel&&!session.disposed&&panel.visible)await vscode.commands.executeCommand('visualWebBuilderDev.settingsCenterOpen',panel,'classic',message.anchor,vscode.Uri.file(session.entryHtml));return;}
    if(message.command==='vwb-settings-action'){if(session.panel===panel&&!session.disposed)await vscode.commands.executeCommand('visualWebBuilderDev.settingsCenterAction',panel,message.instance,message.action,message.payload);return;}
    if(message.command==='vwb-update-watch'){if(session.panel===panel&&!session.disposed)try{await vscode.commands.executeCommand('visualWebBuilderDev.watchUpdateStatus',panel,'classic');}catch(_){}return;}
    if(message.command==='vwb-update-request'){if(session.panel===panel&&!session.disposed&&panel.visible){await vscode.commands.executeCommand('visualWebBuilderDev.watchUpdateStatus',panel,'classic');await vscode.commands.executeCommand('visualWebBuilderDev.checkUpdates',panel,message.anchor);}return;}
    if(message.command==='vwb-update-popup-action'){if(session.panel===panel&&!session.disposed)await vscode.commands.executeCommand('visualWebBuilderDev.updatePopupAction',panel,message.instance,message.action);return;}
    if(message.command==='dm-open-request'){
      await dmLaunch.request();return;
    }
    if(message.command==='hover-watch'){if(!session.disposed&&session.panel===panel&&panel.visible)nativeHoverMonitor.update(message);return;}
    if(message.command==='hover-watch-stop'){nativeHoverMonitor.stopWatch();return;}
    if ((message.command === 'hostPing'||message.command==='recovery-probe') && Number.isSafeInteger(message.id)) {
      if(!session.disposed && session.panel===panel){if(message.command==='hostPing')confirmRestoredShell();try{await panel.webview.postMessage({command:message.command==='hostPing'?'hostPong':'recovery-probe-result',id:message.id,dialogOpen:session.javascriptDialogOpen===true,revision:session.javascriptDialogRevision||0});}catch(_){}}
      return;
    }
    if (message.command === 'previewTitle' && typeof message.title === 'string') {
      // Titre natif du document affiché : pas de préfixe VWB.
      const title=message.title.replace(/\s+/g,' ').trim().slice(0,240);
      if(session.panel===panel&&panel.title!==(title||path.basename(session.entryHtml))) {
        panel.title=title||path.basename(session.entryHtml);
        if(typeof rememberNativePreview==='function')rememberNativePreview(session);
      }
      return;
    }
    if (message.command === 'pasteClipboard' && Number.isSafeInteger(message.id)) {
      const result={__vwbHostCommand:'clipboard-paste-result',id:message.id,ok:false};
      try {
        // Confirmation par geste dans VS Code : protège le presse-papiers
        // contre les scripts arbitraires de la page prévisualisée.
        const choice=await vscode.window.showInformationMessage(
          'VWB : autoriser le collage du presse-papiers dans le champ actif de la prévisualisation ?',
          {modal:true}, 'Coller');
        if(choice==='Coller'){
          const text=await vscode.env.clipboard.readText();
          if(text.length>500000)result.error='Le texte est trop volumineux.';
          else {result.ok=true;result.value=text;}
        }else result.error='non autorisé';
      }catch(error){result.error=String(error?.message||error);}
      try{session.panel?.webview.postMessage({command:'clipboard-paste-result',result});}catch(_){}
      return;
    }
    if (message.command === 'copyClipboard' && typeof message.value === 'string') {
      let result={__vwbHostCommand:'clipboard-result',id:message.id,ok:false};
      const value = message.value;
      try {
        if (!Number.isSafeInteger(message.id) || message.id <= 0 || value.length < 1 || value.length > 500000 ||
            session.disposed || session.panel !== panel || !panel.active) {
          result.error = 'Copie non autorisée dans ce contexte.';
        } else {
          let approved = !!session.clipboardWriteConsent;
          if (!approved) {
            const choice = await vscode.window.showInformationMessage(
              'VWB : cette page souhaite copier du texte via VS Code. Autoriser cette copie ? Les scripts du site peuvent aussi demander des copies.',
              { modal: true }, 'Copier une fois', 'Autoriser pour cet aperçu');
            if (choice === 'Autoriser pour cet aperçu') session.clipboardWriteConsent = true;
            approved = choice === 'Copier une fois' || choice === 'Autoriser pour cet aperçu';
            if (choice !== 'Copier une fois' && choice !== 'Autoriser pour cet aperçu') {
              result.error = 'Copie refusée.';
            }
          }
          if (approved) {
            // Ne pas transmettre le presse-papiers au site : uniquement écriture.
            await vscode.env.clipboard.writeText(value);
            result.ok = true;
            delete result.error;
          }
        }
      } catch (error) { result.error = String(error?.message || error); }
      try { session.panel?.webview.postMessage({command:'clipboard-result',result}); } catch (_) {}
      return;
    }
    if (message.command === 'openNativeDevTools') {
      activeSessionId = session.id;
      await openNativeDevTools(session);
      return;
    }
    if (message.command === 'exportDiagnostics' && typeof message.payload === 'string') {
      const suggested = vscode.Uri.file(path.join(session.rootDir, 'vwb-devtools-diagnostics.json'));
      const uri = await vscode.window.showSaveDialog({ defaultUri: suggested, filters: { JSON: ['json'] } });
      if (uri) { try { await vscode.workspace.fs.writeFile(uri, Buffer.from(message.payload.slice(0, 3000000), 'utf8')); }
      catch(error) { vscode.window.showErrorMessage('Export VWB impossible : '+String(error?.message||error)); } }
      return;
    }
    if(message.command==='css-preview-source'&&session.cssPreview&&session.panel===panel&&panel.visible&&Number.isSafeInteger(message.line)&&message.line>0){
      const target=message.fileId===undefined?session.entryHtml:session.cssUsageFiles?.get(message.fileId);
      if(!target)return;
      try{
        const real=await fs.promises.realpath(target),base=await fs.promises.realpath(session.rootDir);
        if(!isInside(base,real)||!(/\.(?:html?|php|css)$/i.test(real))||!(await fs.promises.stat(real)).isFile())return;
        const groups=vscode.window.tabGroups?.all||[],key=previewFileKey(target),sourceKey=previewFileKey(session.entryHtml);
        const contains=(g,k)=>g.tabs.some(t=>t.input?.uri?.scheme==='file'&&previewFileKey(t.input.uri.fsPath)===k);
        const sourceGroup=groups.find(g=>g.viewColumn===session.sourceViewColumn&&contains(g,sourceKey))||groups.find(g=>contains(g,sourceKey));
        const existing=groups.find(g=>g.viewColumn===sourceGroup?.viewColumn&&contains(g,key))||groups.find(g=>contains(g,key));
        const column=existing?.viewColumn??sourceGroup?.viewColumn??(groups.some(g=>g.viewColumn===session.sourceViewColumn)?session.sourceViewColumn:undefined)??vscode.ViewColumn.One;
        const document=await vscode.workspace.openTextDocument(target);
        const editor=await vscode.window.showTextDocument(document,{viewColumn:column,preserveFocus:false,preview:false});
        const line=Math.min(document.lineCount-1,message.line-1),position=new vscode.Position(line,0);
        editor.selection=new vscode.Selection(position,position);editor.revealRange(new vscode.Range(position,position),vscode.TextEditorRevealType.InCenterIfOutsideViewport);
      }catch(error){vscode.window.setStatusBarMessage('VWB · fichier source indisponible.',3000);}
      return;
    }
    if (message.command !== 'openSource') return;
    try {
      const document = await vscode.workspace.openTextDocument(session.entryHtml);
      await vscode.window.showTextDocument(document, { viewColumn: vscode.ViewColumn.Beside, preserveFocus: false });
    } catch (error) {
      vscode.window.showErrorMessage('VWB : impossible d’ouvrir le HTML : ' + String(error?.message || error));
    }
  });

  panel.onDidChangeViewState(event => {
    if(event.webviewPanel.visible)watchRestoredShellStartup();else cancelRestoredShellWatch();
    void panel.webview.postMessage({command:'preview-visibility',visible:event.webviewPanel.visible});
    if (event.webviewPanel.active) {activeSessionId = session.id;void dmLaunch.flush();}
    else {if(!event.webviewPanel.visible)dmLaunch.cancel();nativeHoverMonitor.dispose();void panel.webview.postMessage({command:'clear-page-hover'});}
  });
  attachPreviewPanelDispose(session, panel);
  // Register all message handlers before starting the renderer.
  panel.webview.html=session.previewShell;
  watchRestoredShellStartup();
}

async function stopPreview() {
  const session = activeSessionId ? previewSessions.get(activeSessionId) : null;
  if (!session) {
    vscode.window.setStatusBarMessage('Visual Web Builder · aucun aperçu actif', 1800);
    return;
  }
  await closePreviewSession(session, true, true);
  vscode.window.setStatusBarMessage('Visual Web Builder · aperçu fermé', 2500);
}

async function closePreviewSession(session, disposePanel, preserveDm=false) {
  if (!session || session.disposed) return;
  if(session.dmRestoreTimer!=null){clearTimeout(session.dmRestoreTimer);session.dmRestoreTimer=null;}session.restoreDmIntent=false;
  if(!disposePanel&&extensionShuttingDown){if(session.detached)releaseDmBinding(session,session.detached);}else if(preserveDm&&vscode.workspace.isTrusted)parkDetachedController(session);else closeDetachedController(session);
  session.disposed = true;
  stopPhpPreview(session);
  previewSessions.delete(session.id);
  if(!extensionShuttingDown&&preserveDm)for(const [panel,record] of pendingDmRestores)if(record.entry&&previewFileKey(record.entry)===previewFileKey(session.entryHtml))finishDmRestore(panel,record,null);
  forgetFreshPreview(session.entryHtml);
  if((disposePanel||preserveDm)&&typeof forgetNativePreview==='function')forgetNativePreview(session);
  void persistOpenPreviewFiles();

  if (!disposePanel && session.panel) {
    // Mise à jour de l'extension / rechargement de son hôte : prévenir le
    // renderer avant de couper son serveur SSE, sans fermer les DevTools.
    try { await session.panel.webview.postMessage({command:'extension-restarting'}); } catch (_) {}
  }
  if (disposePanel && session.panel) {
    const panel = session.panel;
    session.panel = null;
    try { panel.dispose(); } catch {}
  }

  if (session.server) {
    const current = session.server;
    session.server = null;
    // Laisser les réponses SSE annoncer la fermeture avant l'arrêt HTTP.
    // Les requêtes en cours ont un court délai de grâce ; pas de hang infini.
    for(const client of [...(session.sseStreams||[])])try{client.shutdown();}catch(_){}
    await new Promise(resolve => {
      let done=false;
      let fallback;
      const finish=()=>{if(done)return;done=true;clearTimeout(fallback);resolve();};
      try {
        current.close(finish);
        fallback=setTimeout(()=>{
          try{current.closeAllConnections?.();}catch(_){}
          finish();
        },400);
      } catch { finish(); }
    });
  }

  if (activeSessionId === session.id) {
    activeSessionId = [...previewSessions.keys()].at(-1) || null;
  }
}

async function stopAllPreviews(disposePanels = true) {
  for(const idle of [...idleDmSessions]){if(!disposePanels&&idle.detached)releaseDmBinding(idle,idle.detached);else closeDetachedController(idle);}
  for(const [panel,record] of pendingDmRestores){clearDmRestore(panel,record);if(disposePanels)try{panel.dispose();}catch(_){}}
  const sessions = [...previewSessions.values()];
  for (const session of sessions) await closePreviewSession(session, disposePanels);
}

