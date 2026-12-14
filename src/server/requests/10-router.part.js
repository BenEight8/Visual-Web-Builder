// Public resources remain GET-able by the preview, but every privileged POST
// requires a per-session capability. This protects against blind CSRF and
// accidental requests from other local processes; the code of the inspected
// same-origin page can still inspect the injected capability (see security notes).
function authorizePreviewRequest(req, res, session) {
  const expectedOrigin = `http://127.0.0.1:${session.serverPort}`;
  const rawHost = String(req.headers.host || '').toLowerCase();
  if (rawHost !== `127.0.0.1:${session.serverPort}`) {
    sendJson(res, 403, { ok: false, error: 'Hôte HTTP non autorisé.' });
    return false;
  }
  const origin = String(req.headers.origin || '');
  if (origin && origin !== expectedOrigin) {
    sendJson(res, 403, { ok: false, error: 'Origine HTTP non autorisée.' });
    return false;
  }
  const method = String(req.method || '').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD' && method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Méthode HTTP non autorisée.' });
    return false;
  }
  if (method === 'POST') {
    if (vscode.workspace.isTrusted !== true) {
      sendJson(res, 403, { ok: false, error: 'Modifications désactivées : dossier VS Code non approuvé.' });
      return false;
    }
    let pathname = '';
    try { pathname = new URL(req.url || '/', expectedOrigin).pathname; } catch (_) {}
    if (!pathname.startsWith('/__vwb/')) {
      // Application POST is distinct from privileged VWB editing. Only allow
      // a trusted PHP preview to receive its own same-origin browser requests.
      if (!session.phpMode) {
        sendJson(res, 405, { ok: false, error: 'Modification HTTP non autorisée.' });
        return false;
      }
      if (origin !== expectedOrigin || (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin')) {
        sendJson(res, 403, { ok: false, error: 'Formulaire PHP : origine locale obligatoire.' });
        return false;
      }
      return true;
    }
    if (!/^application\/json(?:\s*;|\s*$)/i.test(String(req.headers['content-type'] || ''))) {
      sendJson(res, 415, { ok: false, error: 'Seul le JSON est accepté pour les modifications.' });
      return false;
    }
    if (req.headers['sec-fetch-site'] && !['same-origin', 'none'].includes(String(req.headers['sec-fetch-site']))) {
      sendJson(res, 403, { ok: false, error: 'Requête inter-origine refusée.' });
      return false;
    }
    const received = String(req.headers['x-vwb-session'] || '');
    const expected = String(session.requestToken || '');
    if (!/^[a-f0-9]{64}$/.test(received) || !/^[a-f0-9]{64}$/.test(expected) ||
        !crypto.timingSafeEqual(Buffer.from(received, 'hex'), Buffer.from(expected, 'hex'))) {
      sendJson(res, 403, { ok: false, error: 'Session VWB non autorisée.' });
      return false;
    }
  }
  return true;
}

// Resolve a specific rendered HTML page without changing the session's entry.
function resolveNavigationHtmlPage(raw){
  raw=String(raw||'');const decoded=decodeURIComponent(raw);
  if(!raw.startsWith('/')||decoded.startsWith('//')||decoded.split('/').some(x=>x.startsWith('.')||x.startsWith('__vwb')||x.includes(String.fromCharCode(92))||x.includes(String.fromCharCode(0))))throw Error('Chemin non autorisé.');
  const base=fs.realpathSync(rootDir),file=fs.realpathSync(decoded==='/'?entryHtml:path.join(base,decoded));
  if(!isInside(base,file)||!/\.html?$/i.test(file)||!fs.statSync(file).isFile())throw Error('Page HTML hors du projet.');
  return file;
}
async function withRenderedHtmlPage(req,task){
  const original=entryHtml;const page=req.headers['x-vwb-page'];
  // Legacy clients retain the original behavior. New clients send the exact
  // canonical route injected by the server, not a local filesystem path.
  try{if(page)entryHtml=resolveNavigationHtmlPage(page);return await task();}
  catch(error){return {ok:false,error:String(error.message||error)};}
  finally{entryHtml=original;}
}
async function handleRequest(req, res, session) {
  const injectSessionBuilder=(html,config)=>injectBuilder(html,config,session);
  try {
    if (!rootDir || !entryHtml || !req.url) {
      return send(res, 503, 'text/plain; charset=utf-8', 'Visual Web Builder not ready');
    }

    const requestUrl = new URL(req.url, `http://127.0.0.1:${serverPort ?? 0}`);
    if(session?.cssPreview){
      if(['GET','HEAD'].includes(req.method)&&requestUrl.pathname==='/__vwb-css-preview'){
        const source=await readPossiblyOpenDocument(session.entryHtml);
        if(source===undefined)return send(res,404,'text/plain; charset=utf-8','Fichier CSS introuvable.');
        const {renderCssPreview}=require(path.join(__dirname,'..','src/server/css-preview.js'));
        const {collectCssUsage}=require(path.join(__dirname,'..','src/server/css-preview-usage.js'));
        const usage=await collectCssUsage(session.rootDir,session.entryHtml);
        session.cssUsageFiles=usage.targets;
        const html=renderCssPreview(String(source),path.basename(session.entryHtml),usage.data);
        res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'");
        return send(res,200,'text/html; charset=utf-8',req.method==='HEAD'?'':injectSessionBuilder(html,{cssPreview:true,externalReadOnly:true,cssRenderedVersion:session.changeVersion,localFileUrl:require('node:url').pathToFileURL(session.entryHtml).href}));
      }
      const allowed=['/__vwb/version','/__vwb/ui-state','/__vwb/history'];
      if(!allowed.includes(requestUrl.pathname)||req.method==='POST'&&requestUrl.pathname!=='/__vwb/ui-state')return sendJson(res,403,{ok:false,error:'CSS Preview : aperçu en lecture seule.'});
    }
    if(session?.phpMode){
      if(session.phpDockerOffline&&req.method==='POST'&&['/__vwb/php-css-source','/__vwb/php-css-apply','/__vwb/php-css-reveal','/__vwb/php-markup-reveal','/__vwb/undo','/__vwb/redo','/__vwb/reveal-last','/__vwb/reveal-history'].includes(requestUrl.pathname))return sendJson(res,403,{ok:false,error:'Docker indisponible : édition et inspection suspendues.'});
      if(session.phpInternalSource&&req.method==='POST'&&['/__vwb/php-css-source','/__vwb/php-css-apply','/__vwb/php-css-reveal','/__vwb/php-markup-reveal'].includes(requestUrl.pathname))return sendJson(res,403,{ok:false,error:'Aperçu statique PHP interne : aucune modification ni source HTML générée.'});
      if(req.method==='POST' && requestUrl.pathname.startsWith('/__vwb/') && !['/__vwb/ui-state','/__vwb/open-external','/__vwb/open-address','/__vwb/navigation-pages','/__vwb/php-css-source','/__vwb/php-css-apply','/__vwb/php-css-reveal','/__vwb/php-markup-reveal','/__vwb/undo','/__vwb/redo','/__vwb/reveal-last','/__vwb/reveal-history'].includes(requestUrl.pathname))return sendJson(res,403,{ok:false,error:'PHP dev.2 : seules les modifications CSS dédiées sont autorisées.'});
      if(!requestUrl.pathname.startsWith('/__vwb/'))return await servePhpPreview(req,res,session,requestUrl);
      if(req.method==='POST' && requestUrl.pathname==='/__vwb/php-markup-reveal'){
        const result=await phpMarkupReveal(await readJsonBody(req),session);
        return sendJson(res,result.ok?200:400,result);
      }
      if(req.method==='POST' && ['/__vwb/php-css-source','/__vwb/php-css-apply','/__vwb/php-css-reveal'].includes(requestUrl.pathname)){
        const result=await phpCssRequest(await readJsonBody(req),requestUrl.pathname.endsWith('-apply'),requestUrl.pathname.endsWith('-reveal'),session.phpDocumentRoot,session.phpBackend);
        return sendJson(res,result.ok?200:400,result);
      }
    }

    if(req.method==='POST'&&requestUrl.pathname==='/__vwb/navigation-pages'){
      const base=fs.realpathSync(session.phpMode?session.phpDocumentRoot:rootDir),pages=[];let scanned=0;
      function walk(dir,depth){if(depth>6||pages.length>=160||scanned>=2400)return;let entries;try{entries=fs.readdirSync(dir,{withFileTypes:true});}catch(_){return;}for(const item of entries){if(++scanned>2400||pages.length>=160)break;if(item.name.startsWith('.')||['node_modules','vendor','config','storage','var','cache','tests','db','private','secrets'].includes(item.name.toLowerCase())||item.isSymbolicLink())continue;const full=path.join(dir,item.name);if(item.isDirectory())walk(full,depth+1);else if(item.isFile()&&(session.phpMode?/\.(?:php|html?)$/i:/\.html?$/i).test(item.name))pages.push('/'+path.relative(base,full).split(path.sep).map(encodeURIComponent).join('/'));}}
      walk(base,0);return sendJson(res,200,{ok:true,pages:pages.sort()});
    }
    if(req.method==='POST'&&requestUrl.pathname==='/__vwb/navigation-check'){
      try{const p=await readJsonBody(req);resolveNavigationHtmlPage(p.path);return sendJson(res,200,{ok:true});}catch(_){return sendJson(res,404,{ok:false,error:'Page HTML introuvable dans le projet.'});}
    }
    if(req.method==='POST'&&requestUrl.pathname==='/__vwb/open-address'){
      try{const p=await readJsonBody(req),url=new URL(String(p.url||''));if(!/^https?:$/.test(url.protocol)||url.username||url.password||!url.hostname)throw Error('Adresse HTTP(S) invalide.');
        if(p.target==='integrated'){
          const command='workbench.action.browser.open';
          const commands=await vscode.commands.getCommands(true);
          if(!commands.includes(command))return sendJson(res,400,{ok:false,error:'Navigateur intégré indisponible dans cette version de VS Code. Utilise le navigateur système ou mets VS Code à jour.'});
          await vscode.commands.executeCommand(command,url.href);
        }else if(p.target==null||p.target==='system'){if(await vscode.env.openExternal(vscode.Uri.parse(url.href))===false)throw Error('Navigateur indisponible.');}
        else throw Error('Destination non autorisée.');
        return sendJson(res,200,{ok:true});}catch(_){return sendJson(res,400,{ok:false,error:'Adresse non autorisée ou navigateur indisponible.'});}
    }
    if (requestUrl.pathname === '/__vwb/version') {
      return sendJson(res, 200, { version: changeVersion, liveChange: lastWorkspaceChange, phpPageRevision: session?.phpPageRevision||0, ...historyState() });
    }

    if (requestUrl.pathname === '/__vwb/ui-state' && req.method === 'GET') {
      return sendJson(res, 200, { ok: true, state: getGlobalUiState() });
    }

    if (requestUrl.pathname === '/__vwb/ui-state' && req.method === 'POST') {
      const payload = await readJsonBody(req);
      if(payload?.previewPreferences && session){const preferences=await savePreviewPreferences(session,payload.previewPreferences);return sendJson(res,200,{ok:true,preferences});}
      const state = await updateGlobalUiState(payload);
      return sendJson(res, 200, { ok: true, state });
    }

    if (requestUrl.pathname === '/__vwb/history' && req.method === 'GET') {
      return sendJson(res, 200, {
        ok: true,
        ...historyState(),
        items: history.map((item, index) => ({
          index,
          active: index <= historyIndex,
          label: item.label,
          file: path.basename(item.filePath),
          line: item.line,
          detail: item.detail,
          at: item.at
        })).reverse()
      });
    }

    if (requestUrl.pathname === '/__vwb/undo' && req.method === 'POST') {
      return sendJson(res, 200, await undoBuilderChange(false));
    }

    if (requestUrl.pathname === '/__vwb/redo' && req.method === 'POST') {
      return sendJson(res, 200, await redoBuilderChange(false));
    }

    if (requestUrl.pathname === '/__vwb/reveal-source' && req.method === 'POST') {
      const payload = await readJsonBody(req);
      const result = await withRenderedHtmlPage(req,()=>revealVwbSource(payload && payload.nodeId));
      return sendJson(res, result.ok ? 200 : 404, result);
    }

    if (requestUrl.pathname === '/__vwb/reveal-last' && req.method === 'POST') {
      const ok = await revealLastChange();
      return sendJson(res, 200, { ok, version: changeVersion, ...historyState() });
    }

    if (requestUrl.pathname === '/__vwb/reveal-history' && req.method === 'POST') {
      const payload = await readJsonBody(req);
      const ok = await revealHistoryChange(Number(payload && payload.index));
      return sendJson(res, ok ? 200 : 404, { ok, version: changeVersion, ...historyState() });
    }

    if (requestUrl.pathname === '/__vwb/style' && req.method === 'POST') {
      const payload = await readJsonBody(req);
      const result = await withRenderedHtmlPage(req,()=>updateStyleAtSource(payload));
      return sendJson(res, result.ok ? 200 : 400, result);
    }

    if (requestUrl.pathname === '/__vwb/gesture' && req.method === 'POST') {
      const payload = await readJsonBody(req);
      const result = await withRenderedHtmlPage(req,()=>updateGestureStylesAtSource(payload));
      return sendJson(res, result.ok ? 200 : 400, result);
    }

    if (requestUrl.pathname === '/__vwb/style-batch' && req.method === 'POST') {
      const payload = await readJsonBody(req);
      const result = await withRenderedHtmlPage(req,()=>updateStylesAtSource(payload));
      return sendJson(res, result.ok ? 200 : 400, result);
    }

    if (requestUrl.pathname === '/__vwb/html' && req.method === 'POST') {
      const payload = await readJsonBody(req);
      const result = await withRenderedHtmlPage(req,()=>mutateHtmlSource(payload));
      return sendJson(res, result.ok ? 200 : 400, result);
    }

    if (requestUrl.pathname === '/__vwb/open-external' && req.method === 'POST') {
      const payload = await readJsonBody(req);
      try {
        const external = await validateExternalHttpUrl(payload && payload.url);
        await vscode.env.openExternal(vscode.Uri.parse(external.href));
        return sendJson(res, 200, { ok: true });
      } catch (error) {
        return sendJson(res, 400, { ok: false, error: String(error && error.message || error) });
      }
    }

    if (requestUrl.pathname === '/__vwb/external' && req.method === 'GET') {
      const raw = requestUrl.searchParams.get('url') || '';
      try {
        const snapshot = await fetchExternalSnapshot(raw);
        const prepared = prepareExternalSnapshotHtml(snapshot.html, snapshot.finalUrl);
        const scriptNonce=crypto.randomBytes(24).toString('hex');
        const rendered = injectSessionBuilder(prepared, {
          scriptNonce, externalReadOnly: true,
          externalSourceUrl: snapshot.finalUrl,
          externalSourceHost: new URL(snapshot.finalUrl).host
        });
        res.setHeader('Content-Security-Policy', `script-src 'nonce-${scriptNonce}'; object-src 'none'; frame-src 'none'; form-action 'none'`);
        return send(res, 200, 'text/html; charset=utf-8', rendered);
      } catch (error) {
        const safeMessage = escapeHtml(String(error && error.message || error));
        const fallback = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>VWB · Site externe indisponible</title></head><body style="font-family:system-ui,-apple-system,sans-serif;padding:48px;background:#f5f6f8;color:#1d222a"><main style="max-width:760px;margin:auto;background:white;border:1px solid #d9dee6;border-radius:16px;padding:26px;box-shadow:0 18px 60px rgba(0,0,0,.08)"><h1 style="margin-top:0">Impossible de créer l’aperçu externe</h1><p>VWB n’a pas pu charger cette page en snapshot de lecture seule.</p><pre style="white-space:pre-wrap;background:#f3f5f7;padding:12px;border-radius:9px">${safeMessage}</pre><p>Utilise le bouton Retour de VWB ou ouvre le site dans ton navigateur.</p></main></body></html>`;
        return send(res, 200, 'text/html; charset=utf-8', injectSessionBuilder(fallback, { externalReadOnly: true, externalSourceUrl: raw, externalSourceHost: 'site externe' }));
      }
    }

    if (requestUrl.pathname === '/__vwb/external-browser' && req.method === 'GET') {
      const raw = requestUrl.searchParams.get('url') || '';
      try {
        const external = await validateExternalHttpUrl(raw);
        const rendered = injectSessionBuilder(externalBrowserShellHtml(external.href), {
          externalReadOnly: true,
          externalBrowser: true,
          externalSourceUrl: external.href,
          externalSourceHost: external.host
        });
        return send(res, 200, 'text/html; charset=utf-8', rendered);
      } catch (error) {
        const safeMessage = escapeHtml(String(error && error.message || error));
        const fallback = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>VWB · Navigation externe indisponible</title></head><body style="font-family:system-ui,-apple-system,sans-serif;padding:48px;background:#f5f6f8;color:#1d222a"><main style="max-width:760px;margin:auto;background:white;border:1px solid #d9dee6;border-radius:16px;padding:26px;box-shadow:0 18px 60px rgba(0,0,0,.08)"><h1 style="margin-top:0">Impossible d’ouvrir le mode navigateur</h1><p>VWB n’a pas pu préparer cette page externe.</p><pre style="white-space:pre-wrap;background:#f3f5f7;padding:12px;border-radius:9px">${safeMessage}</pre><p>Utilise le bouton Retour de VWB ou ouvre le site dans ton navigateur système.</p></main></body></html>`;
        return send(res, 200, 'text/html; charset=utf-8', injectSessionBuilder(fallback, { externalReadOnly: true, externalBrowser: true, externalSourceUrl: raw, externalSourceHost: 'site externe' }));
      }
    }

    if (requestUrl.pathname === '/__vwb/external-browser-frame' && req.method === 'GET') {
      const raw = requestUrl.searchParams.get('url') || '';
      const safe = requestUrl.searchParams.get('safe') === '1';
      try {
        const snapshot = await fetchExternalSnapshot(raw, { browser: true });
        const prepared = prepareExternalBrowserFrameHtml(snapshot.html, snapshot.finalUrl, { safe });
        res.setHeader('Content-Security-Policy', 'sandbox allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads; object-src \'none\'');
        return send(res, 200, 'text/html; charset=utf-8', prepared);
      } catch (error) {
        const safeMessage = escapeHtml(String(error && error.message || error));
        const fallback = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="color-scheme" content="light dark"><title>Site externe indisponible</title></head><body style="font-family:system-ui,-apple-system,sans-serif;padding:48px;background:#f5f6f8;color:#1d222a"><main style="max-width:760px;margin:auto;background:white;border:1px solid #d9dee6;border-radius:16px;padding:26px;box-shadow:0 18px 60px rgba(0,0,0,.08)"><h1 style="margin-top:0">Page externe indisponible</h1><p>Le navigateur intégré n’a pas pu récupérer cette page.</p><pre style="white-space:pre-wrap;background:#f3f5f7;padding:12px;border-radius:9px">${safeMessage}</pre></main></body></html>`;
        return send(res, 200, 'text/html; charset=utf-8', fallback);
      }
    }

    if(session?.phpMode)return send(res,404,'text/plain; charset=utf-8','Route VWB inconnue.');
    let relativePath = decodeURIComponent(requestUrl.pathname.replace(/^\/+/, ''));
    if (!relativePath) relativePath = toWebPath(path.relative(rootDir, entryHtml));

    const candidate = path.resolve(rootDir, relativePath);
    if (!isInside(rootDir, candidate)) return send(res, 403, 'text/plain; charset=utf-8', 'Forbidden');

    const sensitiveStaticPath=file=>path.relative(rootDir,file).split(path.sep).some(part=>/^\.(?!well-known$)/i.test(part)||/^(?:id_rsa|id_ed25519|credentials\.json|secrets\.json)$/i.test(part)||/\.(?:pem|key|p12|pfx|sql|bak|sqlite3?)$/i.test(part));
    if(sensitiveStaticPath(candidate))return send(res,403,'text/plain; charset=utf-8','Forbidden');
    if(PHP_SOURCE_RE.test(candidate))return send(res,403,'text/plain; charset=utf-8','Le code source PHP ne peut pas être servi par un aperçu HTML. Ouvre le fichier PHP avec VWB.');
    try{const real=fs.realpathSync(candidate);if(!isInside(fs.realpathSync(rootDir),real)||PHP_SOURCE_RE.test(real)||sensitiveStaticPath(real))return send(res,403,'text/plain; charset=utf-8','Forbidden');}catch(_){}
    const content = await readPossiblyOpenDocument(candidate);
    if (content === undefined) return send(res, 404, 'text/plain; charset=utf-8', 'Not found');

    const ext = path.extname(candidate).toLowerCase();
    if ((ext === '.html' || ext === '.htm') && requestUrl.searchParams.get('__vwb_safe') === '1') {
      const raw = Buffer.isBuffer(content) ? content.toString('utf8') : String(content);
      const excerpt = escapeHtml(raw.slice(0, 120000));
      const recoveryPage = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>VWB · Mode sécurisé</title></head><body style="font-family:system-ui,-apple-system,sans-serif;background:#f1f4f9;color:#202936;margin:0;padding:28px 20px 190px;"><main style="max-width:940px;margin:auto;background:white;padding:25px;border-radius:14px;box-shadow:0 12px 45px #15263a18;"><h1 style="margin:0 0 12px;">VWB · Mode de récupération</h1><p>Le HTML original a été désactivé pour empêcher une erreur de supprimer l’interface. Les fichiers de ton projet sont inchangés. Clique sur « Ouvrir le HTML » dans le panneau de récupération ou utilise VS Code pour corriger le code, puis recharge l’aperçu normal.</p><details><summary>Voir le HTML d’origine (lecture seule)</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere;border:1px solid #d5dbe5;border-radius:9px;padding:12px;background:#f8fafc;">${excerpt}</pre></details></main></body></html>`;
      return send(res, 200, 'text/html; charset=utf-8', injectSessionBuilder(recoveryPage, { externalReadOnly: true, recoveryMode: true }));
    }
    if (ext === '.html' || ext === '.htm') return send(res, 200, 'text/html; charset=utf-8', injectSessionBuilder(content, { localFileUrl: require('node:url').pathToFileURL(candidate).href, localPagePath: '/'+toWebPath(path.relative(rootDir,candidate)).split('/').map(encodeURIComponent).join('/') }));
    return send(res, 200, mimeFor(ext), content);
  } catch (error) {
    if (error && error.httpStatus && !res.headersSent) {
      return sendJson(res, error.httpStatus, { ok: false, error: String(error.message || 'Requête invalide.') });
    }
    console.error(error);
    if (!res.headersSent) {
      const description = escapeHtml(String(error && error.message || error));
      const fallback = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>VWB · Erreur d’aperçu</title></head><body style="font-family:system-ui;padding:40px;background:#fff;color:#222"><h1>La page n’a pas pu être préparée</h1><p>Le code source a été conservé. La fenêtre VWB dispose d’un panneau indépendant pour relancer le rendu ou ouvrir le HTML.</p><pre style="white-space:pre-wrap">${description}</pre></body></html>`;
      try { return send(res, 200, 'text/html; charset=utf-8', injectSessionBuilder(fallback, session?.phpMode ? { phpPreview:true } : { externalReadOnly: true })); }
      catch (_) { return send(res, 200, 'text/html; charset=utf-8', fallback); }
    }
    try { res.end(); } catch (_) {}
  }
}

function isPrivateIpAddress(address) {
  const value = String(address || '').toLowerCase();
  const family = require('node:net').isIP(value);
  if (family === 4) {
    const [a,b,c] = value.split('.').map(Number);
    return a===0 || a===10 || a===127 || a>=224 || (a===100&&b>=64&&b<=127) ||
      (a===169&&b===254) || (a===172&&b>=16&&b<=31) || (a===192&&(b===168||b===0||(b===88&&c===99))) ||
      (a===198&&(b===18||b===19||(b===51&&c===100))) || (a===203&&b===0&&c===113);
  }
  if (family === 6) {
    // Only global-unicast IPv6. Reject mapped, translation, local and special ranges.
    const normalized = new URL('http://['+value+']/').hostname.slice(1,-1);
    const [first,second='0'] = normalized.split(':').map(x=>x||'0');
    const a=parseInt(first,16),b=parseInt(second,16);
    return a<0x2000 || a>0x3fff || a===0x2002 || (a===0x2001&&(b<0x200||b===0xdb8)) || (a===0x3fff&&b<0x1000);
  }
  return true;
}

async function resolveExternalHttpUrl(raw, deadline=Date.now()+15000) {
  let url;
  try { url = new URL(String(raw || '').trim()); } catch { throw new Error('URL externe invalide.'); }
  if (!/^https?:$/.test(url.protocol)) throw new Error('Seules les URL http:// et https:// sont autorisées.');
  if (!url.hostname || url.username || url.password) throw new Error('URL externe non autorisée.');
  const hostname=url.hostname.replace(/^\[|\]$/g,'');
  if (hostname==='localhost'||hostname.endsWith('.localhost')) throw new Error('Adresse locale refusée.');
  let timer, answers;
  try {
    const remaining=deadline-Date.now();if(remaining<=0)throw new Error('Délai externe dépassé.');
    answers=await Promise.race([dns.promises.lookup(hostname,{all:true,verbatim:true}),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Délai DNS dépassé.')),remaining);})]);
  } finally {clearTimeout(timer);}
  if (!answers.length || answers.some(item=>isPrivateIpAddress(item.address))) throw new Error('Adresse privée ou locale refusée.');
  return {url,addresses:answers};
}
async function validateExternalHttpUrl(raw) { return (await resolveExternalHttpUrl(raw)).url; }

function requestExternalSnapshot(target,options,deadline) {
  const {url,addresses}=target;
  return new Promise((resolve,reject)=>{
    const remaining=deadline-Date.now();if(remaining<=0){reject(new Error('Délai externe dépassé.'));return;}
    const transport=url.protocol==='https:'?require('node:https'):http;
    // Pin the validated DNS answers for the actual connection; keep original Host and TLS name.
    const req=transport.request(url,{method:'GET',agent:false,lookup(_host,opts,cb){
      const permitted=addresses.filter(a=>!opts.family||a.family===opts.family);
      if(!permitted.length){cb(new Error('Famille IP indisponible.'));return;}
      if(opts.all)cb(null,permitted);else cb(null,permitted[0].address,permitted[0].family);
    },headers:{'user-agent': options.browser ? 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36' : 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36 VWB-Inspector/1.1.2','accept':'text/html,application/xhtml+xml;q=0.9,*/*;q=0.1','accept-language':'fr-FR,fr;q=0.9,en;q=0.7','accept-encoding':'identity'}},res=>{
      const status=res.statusCode||0;
      if([301,302,303,307,308].includes(status)){const location=res.headers.location;res.destroy();resolve({location,status});return;}
      if(status<200||status>=300){res.destroy();reject(new Error(`Le site a répondu HTTP ${status}.`));return;}
      const contentType=String(res.headers['content-type']||'');
      if(contentType&&!/text\/html|application\/xhtml\+xml/i.test(contentType)){res.destroy();reject(new Error('La ressource cible n’est pas une page HTML inspectable.'));return;}
      const max=6*1024*1024;let stream=res;
      const encoding=String(res.headers['content-encoding']||'identity').toLowerCase();
      const zlib=require('node:zlib');
      if(encoding==='gzip')stream=res.pipe(zlib.createGunzip());else if(encoding==='deflate')stream=res.pipe(zlib.createInflate());else if(encoding==='br')stream=res.pipe(zlib.createBrotliDecompress());else if(encoding!=='identity'){res.destroy();reject(new Error('Encodage externe non pris en charge.'));return;}
      let size=0,wireSize=0;const chunks=[];
      function tooLarge(){const error=new Error('La page externe dépasse la limite de 6 Mo du snapshot VWB.');reject(error);req.destroy(error);if(stream!==res)stream.destroy();}
      if(Number(res.headers['content-length'])>max){tooLarge();return;}
      if(stream!==res)res.on('data',chunk=>{wireSize+=chunk.length;if(wireSize>max)tooLarge();});
      res.on('error',reject);stream.on('error',reject);stream.on('data',chunk=>{size+=chunk.length;if(size>max){tooLarge();return;}chunks.push(chunk);});
      stream.on('end',()=>resolve({html:Buffer.concat(chunks).toString('utf8')}));
    });
    const timer=setTimeout(()=>req.destroy(new Error('Délai externe dépassé.')),remaining);
    req.on('error',reject);req.on('close',()=>clearTimeout(timer));req.end();
  });
}
async function fetchExternalSnapshot(rawUrl, options = {}) {
  const deadline=Date.now()+15000;
  let next=rawUrl;
  for(let hop=0;hop<=5;hop++){
    const target=await resolveExternalHttpUrl(next,deadline);
    const result=await requestExternalSnapshot(target,options,deadline);
    if(result.html!==undefined)return {html:result.html,finalUrl:target.url.href};
    if(!result.location||hop===5)throw new Error('Redirection externe invalide ou trop nombreuses redirections.');
    next=new URL(result.location,target.url).href;
  }
}

function prepareExternalSnapshotHtml(html, sourceUrl) {
  const base = escapeHtmlAttribute(sourceUrl);
  let out = String(html || '');
  // Le snapshot est volontairement statique : on garde le DOM/CSS/images mais on
  // retire les scripts et les politiques qui empêcheraient l’inspection locale.
  out = out.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '');
  out = out.replace(/<script\b[^>]*\/\s*>/gi, '');
  out = out.replace(/<base\b[^>]*>/gi, '');
  out = out.replace(/<meta\b[^>]*http-equiv\s*=\s*(?:["']?)(?:content-security-policy|content-security-policy-report-only)(?:["']?)[^>]*>/gi, '');
  const baseTag = `<base href="${base}">`;
  if (/<head\b[^>]*>/i.test(out)) out = out.replace(/<head\b[^>]*>/i, match => match + baseTag);
  else out = `<!doctype html><html><head>${baseTag}<meta charset="utf-8"></head><body>${out}</body></html>`;
  return out;
}


function externalBrowserShellHtml(sourceUrl) {
  const encoded = encodeURIComponent(String(sourceUrl || ''));
  const safeTitle = escapeHtml(new URL(sourceUrl).host || 'Site externe');
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${safeTitle} · VWB navigateur</title><style>html,body{margin:0!important;padding:0!important;width:100%;height:100%;overflow:hidden;background:#fff}#__vwb_external_browser_frame{position:fixed;inset:0;width:100%;height:100%;border:0;background:#fff;display:block}</style></head><body><iframe id="__vwb_external_browser_frame" title="Site externe en lecture seule" referrerpolicy="no-referrer" sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads" src="/__vwb/external-browser-frame?url=${encoded}"></iframe></body></html>`;
}

function prepareExternalBrowserFrameHtml(html, sourceUrl, options = {}) {
  const base = escapeHtmlAttribute(sourceUrl);
  let out = String(html || '');
  out = out.replace(/<base\b[^>]*>/gi, '');
  out = out.replace(/<meta\b[^>]*http-equiv\s*=\s*(?:["']?)(?:content-security-policy|content-security-policy-report-only|refresh)(?:["']?)[^>]*>/gi, '');
  if (options.safe) {
    out = out.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '');
    out = out.replace(/<script\b[^>]*\/\s*>/gi, '');
  }
  const bridge = `<script>(function(){
    var initialText=-1,blankSent=false;
    function send(type,payload){try{parent.postMessage(Object.assign({__vwbExternalBrowser:true,type:type},payload||{}),'*');}catch(_){}}
    function resolve(raw){try{return new URL(String(raw||''),document.baseURI).href;}catch(_){return '';}}
    function reportReady(){
      var text='';try{text=String(document.body&&document.body.innerText||'').trim();}catch(_){}
      initialText=Math.max(initialText,text.length);
      send('ready',{url:document.baseURI||location.href,title:document.title||'',safe:${options.safe ? 'true' : 'false'}});
    }
    function blankWatch(){
      if(${options.safe ? 'true' : 'false'}||blankSent)return;
      var body=document.body;if(!body)return;
      var text='';try{text=String(body.innerText||'').trim();}catch(_){}
      var meaningful=0;try{meaningful=body.querySelectorAll('a,button,input,textarea,select,img,svg,canvas,video,main,section,article').length;}catch(_){}
      if(initialText>180&&text.length<12&&meaningful<2){blankSent=true;send('blank',{url:document.baseURI||'','reason':'La page dynamique a vidé son contenu dans le bac à sable.'});}
    }
    document.addEventListener('click',function(e){
      if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
      var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!a)return;
      var raw=String(a.getAttribute('href')||'').trim();if(!raw||/^javascript:/i.test(raw)||/^(mailto:|tel:)/i.test(raw))return;
      var url=resolve(raw);if(!/^https?:/i.test(url))return;
      e.preventDefault();e.stopPropagation();send('navigate',{url:url});
    },true);
    document.addEventListener('submit',function(e){
      var f=e.target;if(!f||String(f.tagName||'').toLowerCase()!=='form')return;
      var method=String(f.getAttribute('method')||'get').toLowerCase();
      if(method!=='get'){e.preventDefault();e.stopPropagation();send('notice',{message:'Formulaire bloqué en lecture seule : seules les navigations GET sont autorisées.'});return;}
      var action=resolve(f.getAttribute('action')||document.baseURI);if(!/^https?:/i.test(action))return;
      try{var u=new URL(action);var fd=new FormData(f);fd.forEach(function(v,k){if(typeof v==='string')u.searchParams.set(k,v);});e.preventDefault();e.stopPropagation();send('navigate',{url:u.href});}catch(_){ }
    },true);
    try{window.open=function(url){var resolved=resolve(url);if(/^https?:/i.test(resolved)){send('navigate',{url:resolved});return null;}return null;};}catch(_){ }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){reportReady();setTimeout(blankWatch,1400);},{once:true});else{reportReady();setTimeout(blankWatch,1400);}
    addEventListener('load',function(){reportReady();setTimeout(blankWatch,900);},{once:true});
  })();<\/script>`;
  const baseTag = `<base href="${base}">`;
  if (/<head\b[^>]*>/i.test(out)) out = out.replace(/<head\b[^>]*>/i, match => match + baseTag + bridge);
  else out = `<!doctype html><html><head>${baseTag}${bridge}<meta charset="utf-8"></head><body>${out}</body></html>`;
  return out;
}

