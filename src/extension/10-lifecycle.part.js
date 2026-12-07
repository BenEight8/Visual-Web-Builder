let extensionShuttingDown=false;
// VS Code can revive auxiliary windows independently of their extension host.
// A clean session is the safer default; native restoration is opt-in.
function restoreWebviewsOnReload(){return vscode.workspace.getConfiguration('visualWebBuilderDev').get('restoreWebviewsOnReload',false)===true;}
function activate(context) {
  extensionContext = context;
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
    vscode.commands.registerCommand('visualWebBuilderDev.openSettings', () => openSettingsPanel(context)),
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
  // Ne jamais disposer les WebviewPanels lors du redémarrage de l'Extension Host.
  // VS Code conserve l'onglet et le restitue via WebviewPanelSerializer.
  // On ferme seulement les serveurs locaux, qui seront recréés à la restauration.
  extensionShuttingDown=true;
  return stopAllPreviews(!restoreWebviewsOnReload());
}

