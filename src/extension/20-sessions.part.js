function createPreviewSession(entryPath, workspaceRoot) {
  const phpMode=PHP_ENTRY_RE.test(entryPath);
  const persisted=null; // Never revive undo/redo across a closed session.
  return {
    id: `vwb-${Date.now().toString(36)}-${(++sessionSequence).toString(36)}`,
    // Capability propre à chaque aperçu, renouvelée au redémarrage.
    requestToken: crypto.randomBytes(32).toString('hex'),
    clipboardWriteConsent: false,
    entryHtml: entryPath,
    preferences: readPreviewPreferences({entryHtml:entryPath}),
    phpMode, cssPreview:/\.css$/i.test(entryPath), phpBackend:null,
    phpCookiePrefix: phpMode ? `__Secure-vwb-${crypto.randomBytes(16).toString('hex')}-` : null,
    phpCookieKey: phpMode ? crypto.randomBytes(32) : null,
    rootDir: workspaceRoot,
    server: null,
    sseStreams: new Set(),
    serverPort: undefined,
    panel: null,
    changeVersion: 1,
    phpPageRevision: 0,
    history: persisted?.items || [],
    historyIndex: persisted?.index ?? -1,
    lastChange: persisted?.lastChange || null,
    lastWorkspaceChange: null,
    disposed: false,
  };
}

function loadPreviewSession(session) {
  entryHtml = session.entryHtml;
  rootDir = session.rootDir;
  serverPort = session.serverPort;
  activePreviewRequestToken = session.requestToken || '';
  changeVersion = session.changeVersion;
  history = session.history;
  historyIndex = session.historyIndex;
  lastChange = session.lastChange;
  lastWorkspaceChange = session.lastWorkspaceChange || null;
}

function savePreviewSession(session) {
  session.entryHtml = entryHtml;
  session.rootDir = rootDir;
  session.serverPort = serverPort;
  session.changeVersion = changeVersion;
  session.history = history;
  session.historyIndex = historyIndex;
  session.lastChange = lastChange;
  session.lastWorkspaceChange = lastWorkspaceChange;
}

function runInPreviewSession(session, task) {
  const execute = async () => {
    if (!session || session.disposed) return undefined;
    loadPreviewSession(session);
    try {
      return await task();
    } finally {
      savePreviewSession(session);
    }
  };
  const result = sessionQueue.then(execute, execute);
  sessionQueue = result.catch(() => undefined);
  return result;
}

async function withActivePreviewSession(task) {
  const session = activeSessionId ? previewSessions.get(activeSessionId) : null;
  if (!session) {
    vscode.window.setStatusBarMessage('Visual Web Builder · aucun aperçu actif', 1800);
    return false;
  }
  return runInPreviewSession(session, task);
}

function classifyWorkspaceChange(filePath) {
  const ext = path.extname(filePath || '').toLowerCase();
  if (ext === '.css' || ext === '.scss' || ext === '.sass' || ext === '.less') return 'style';
  if (ext === '.html' || ext === '.htm') return 'html';
  if (PHP_SOURCE_RE.test(filePath||'') || ext === '.twig') return 'php';
  if (['.js','.mjs','.cjs','.ts','.tsx','.jsx'].includes(ext)) return 'script';
  return 'asset';
}

function noteWorkspaceDocumentChange(filePath, clearHistory, saved, phpOnly = false) {
  const now = Date.now();
  let anyHistoryCleared = false;
  for (const session of previewSessions.values()) {
    if (!session || session.disposed || !session.rootDir || !filePath) continue;
    const resolved = path.resolve(filePath);
    const kind=classifyWorkspaceChange(resolved);
    if(session.cssPreview&&resolved!==path.resolve(session.entryHtml)&&(!saved||!['html','php'].includes(kind)))continue;
    if(phpOnly && !session.phpMode)continue;
    if(session.phpMode && !saved)continue;
    if(!session.phpMode&&!session.cssPreview && kind==='php')continue;
    if (!isInside(session.rootDir, resolved) && resolved !== path.resolve(session.entryHtml)) continue;
    session.changeVersion++;
    if(session.phpMode && saved && kind!=='style')session.phpPageRevision++;
    session.lastWorkspaceChange = {
      version: session.changeVersion,
      file: toWebPath(path.relative(session.rootDir, resolved)),
      ext: path.extname(resolved).toLowerCase(),
      kind: classifyWorkspaceChange(resolved),
      saved: !!saved,
      at: now
    };
    if (clearHistory) {
      session.history = [];
      session.historyIndex = -1;
      session.lastChange = null;
      anyHistoryCleared = true;
    }
  }
  if (anyHistoryCleared) {
    decorationByFile.clear();
    refreshDecorations();
  }
}

function bumpAllPreviewVersions(clearHistory) {
  for (const session of previewSessions.values()) {
    session.changeVersion++;
    session.lastWorkspaceChange = null;
    if (clearHistory) {
      session.history = [];
      session.historyIndex = -1;
      session.lastChange = null;
    }
  }
  if (clearHistory) {
    decorationByFile.clear();
    refreshDecorations();
  }
}



// Workspace events must not be overwritten by savePreviewSession when an
// asynchronous upstream request or CSS mutation is still running.
function queueWorkspaceDocumentChange(...args){
  const task=()=>noteWorkspaceDocumentChange(...args);
  const next=sessionQueue.then(task,task);sessionQueue=next.catch(()=>undefined);return next;
}
