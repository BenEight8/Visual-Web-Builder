async function readPossiblyOpenDocument(filePath) {
  const openDoc = vscode.workspace.textDocuments.find(d => path.resolve(d.uri.fsPath) === path.resolve(filePath));
  if (openDoc) return openDoc.getText();
  try { return await fs.promises.readFile(filePath); } catch { return undefined; }
}

async function readJsonBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buf.length;
    if (size > 1500000) throw Object.assign(new Error('Corps de requête trop volumineux.'), { httpStatus: 413 });
    chunks.push(buf);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); }
  catch (_) { throw Object.assign(new Error('JSON invalide.'), { httpStatus: 400 }); }
}

function historyState() {
  return {
    canUndo: historyIndex >= 0,
    canRedo: historyIndex + 1 < history.length,
    undoLabel: historyIndex >= 0 ? history[historyIndex].label : '',
    redoLabel: historyIndex + 1 < history.length ? history[historyIndex + 1].label : ''
  };
}

function buildTextPatch(before, after) {
  let start = 0;
  const maxPrefix = Math.min(before.length, after.length);
  while (start < maxPrefix && before[start] === after[start]) start++;
  let beforeEnd = before.length, afterEnd = after.length;
  while (beforeEnd > start && afterEnd > start && before[beforeEnd - 1] === after[afterEnd - 1]) {
    beforeEnd--; afterEnd--;
  }
  const contextSize = 220;
  return {
    start,
    beforeText: before.slice(start, beforeEnd),
    afterText: after.slice(start, afterEnd),
    prefix: before.slice(Math.max(0, start - contextSize), start),
    suffix: before.slice(beforeEnd, Math.min(before.length, beforeEnd + contextSize))
  };
}

function commonSuffixLength(a, b) {
  let i = a.length - 1, j = b.length - 1, n = 0;
  while (i >= 0 && j >= 0 && a[i] === b[j] && n < 220) { i--; j--; n++; }
  return n;
}

function commonPrefixLength(a, b) {
  let n = 0, max = Math.min(a.length, b.length, 220);
  while (n < max && a[n] === b[n]) n++;
  return n;
}

function locatePatchSegment(text, expected, preferredStart, patch = {}) {
  const preferred = Math.max(0, Math.min(text.length, preferredStart));
  if (expected === '') {
    const prefix = patch.prefix || '', suffix = patch.suffix || '';
    if (prefix && text.slice(Math.max(0, preferred - prefix.length), preferred) === prefix) return preferred;
    if (suffix && text.slice(preferred, preferred + suffix.length) === suffix) return preferred;
    return preferred;
  }
  // Si le même texte existe plusieurs fois, l'offset historique seul
  // n'est pas suffisant : l'emplacement doit aussi être désambiguïsé.
  if (text.slice(preferred, preferred + expected.length) === expected &&
      text.indexOf(expected) === preferred &&
      text.indexOf(expected, preferred + expected.length) < 0) return preferred;

  const candidates = [];
  let from = 0;
  while (from <= text.length) {
    const at = text.indexOf(expected, from);
    if (at < 0) break;
    candidates.push(at);
    if (candidates.length > 120) break;
    from = at + Math.max(1, expected.length);
  }
  if (!candidates.length) return -1;
  if (candidates.length === 1) return candidates[0];

  const prefix = patch.prefix || '', suffix = patch.suffix || '';
  const ranked = candidates.map(at => {
    const before = text.slice(Math.max(0, at - Math.max(prefix.length, 220)), at);
    const after = text.slice(at + expected.length, at + expected.length + Math.max(suffix.length, 220));
    const pre = prefix ? commonSuffixLength(before, prefix) : 0;
    const post = suffix ? commonPrefixLength(after, suffix) : 0;
    const distancePenalty = Math.min(80, Math.abs(at - preferred) / 8);
    return { at, score: pre + post - distancePenalty, context: pre + post };
  }).sort((a,b) => b.score - a.score);

  // On accepte un doublon uniquement si le contexte rend la cible nettement identifiable.
  if (ranked[0].context >= 12 && (!ranked[1] || ranked[0].score - ranked[1].score >= 4)) return ranked[0].at;
  return -1;
}

// Décomposer les changements composés en portions indépendantes, délimitées
// par des lignes inchangées et uniques. Les sauvegardes auto/formatOnSave
// n'imposent alors pas le remplacement d'un bloc CSS entier lorsqu'une autre
// région du fichier a été éditée. AUCUNE écriture si une portion est ambiguë.
function buildHistoryHunks(before, after) {
  const linesA=before.match(/[^\n]*\n|[^\n]+$/g)||[];
  const linesB=after.match(/[^\n]*\n|[^\n]+$/g)||[];
  if(linesA.length+linesB.length>10000)return [];
  const appearancesA=new Map(),appearancesB=new Map();
  linesA.forEach((line,i)=>{const old=appearancesA.get(line);appearancesA.set(line,old===undefined?i:-1);});
  linesB.forEach((line,i)=>{const old=appearancesB.get(line);appearancesB.set(line,old===undefined?i:-1);});
  const candidates=[];
  linesA.forEach((line,i)=>{if(appearancesA.get(line)!==i)return;const j=appearancesB.get(line);if(j>=0)candidates.push({i,j});});
  // Patience / LIS : seules les lignes intactes, uniques, et dans le même ordre
  // servent d'ancres. Pas de dépendance npm ajoutée à l'extension.
  const tails=[],prev=new Array(candidates.length).fill(-1);
  candidates.forEach((entry,k)=>{
    let lo=0,hi=tails.length;
    while(lo<hi){const mid=(lo+hi)>>1;if(candidates[tails[mid]].j<entry.j)lo=mid+1;else hi=mid;}
    if(lo>0)prev[k]=tails[lo-1];tails[lo]=k;
  });
  const anchors=[];
  if(tails.length){for(let k=tails[tails.length-1];k>=0;k=prev[k])anchors.push(candidates[k]);anchors.reverse();}
  anchors.unshift({i:-1,j:-1});anchors.push({i:linesA.length,j:linesB.length});
  const startsA=[0];for(const line of linesA)startsA.push(startsA[startsA.length-1]+line.length);
  const hunks=[];
  for(let k=1;k<anchors.length;k++){
    const a0=anchors[k-1].i+1,a1=anchors[k].i,b0=anchors[k-1].j+1,b1=anchors[k].j;
    const beforeText=linesA.slice(a0,a1).join(''),afterText=linesB.slice(b0,b1).join('');
    if(beforeText===afterText)continue;
    const start=startsA[a0];
    hunks.push({start,beforeText,afterText,prefix:before.slice(Math.max(0,start-220),start),suffix:before.slice(startsA[a1],startsA[a1]+220)});
    if(hunks.length>80)return [];
  }
  return hunks;
}
function locateHistoryGap(text, patch) {
  // Une insertion ne peut être faite « à peu près » : les deux côtés, quand
  // présents, doivent désigner une et une seule position.
  const pre=patch.prefix||'',post=patch.suffix||'';
  if(!pre&&!post)return -1;
  const hits=[];
  if(pre){
    let at=0;
    while((at=text.indexOf(pre,at))!==-1){const pos=at+pre.length;if(!post||text.startsWith(post,pos))hits.push(pos);if(hits.length>1)return -1;at++;}
  }else if(post){
    let at=0;
    while((at=text.indexOf(post,at))!==-1){hits.push(at);if(hits.length>1)return -1;at++;}
  }
  return hits.length===1?hits[0]:-1;
}
function tryUndoChangedHunks(current,item,direction){
  const hunks=buildHistoryHunks(item.before,item.after);
  if(!hunks.length)return null;
  let next=current;
  // Modifications de droite vers la gauche, sans écriture partielle en cas
  // de conflit : on ne touche à VS Code qu'après validation de toutes.
  for(let i=hunks.length-1;i>=0;i--){
    const h=hunks[i];
    const from=direction==='undo'?h.afterText:h.beforeText;
    const to=direction==='undo'?h.beforeText:h.afterText;
    const at=from?locatePatchSegment(next,from,h.start,h):locateHistoryGap(next,h);
    if(at<0)return null;
    next=next.slice(0,at)+to+next.slice(at+from.length);
  }
  return next===current?null:next;
}

async function applyHistoryPatch(item, direction) {
  const uri = vscode.Uri.file(item.filePath);
  const doc = await vscode.workspace.openTextDocument(uri);
  const current = doc.getText();
  const patch = item.patch || buildTextPatch(item.before, item.after);
  const from = direction === 'undo' ? patch.afterText : patch.beforeText;
  const to = direction === 'undo' ? patch.beforeText : patch.afterText;
  const exactSnapshot = direction === 'undo' ? item.after : item.before;
  const targetSnapshot = direction === 'undo' ? item.before : item.after;
  if (current === exactSnapshot) {
    return applyDocumentMutation(item.filePath, targetSnapshot, {
      label: `${direction === 'undo' ? 'Annulation' : 'Rétablissement'} · ${item.label}`,
      detail: `${direction === 'undo' ? 'Annulé' : 'Rétabli'} : ${item.detail || item.label}`,
      highlightStart: item.highlightStart,
      highlightEnd: item.highlightEnd
    }, { record: false, expectedBefore: current, minimalEdit: /\.(?:js|mjs|cjs)$/i.test(item.filePath) });
  }
  const at = from ? locatePatchSegment(current, from, patch.start, patch) : locateHistoryGap(current, patch);
  // Ne jamais accepter un raccordement « proche » : si la portion d'origine
  // a été reformatée avec d'autres modifications, on tente des hunks sûrs.
  const recovered = at < 0 ? tryUndoChangedHunks(current,item,direction) : null;
  if (at < 0 && recovered===null) {
    return {
      ok: false,
      error: 'Le contenu nécessaire à cette annulation a changé ou est ambigu. Rien n’a été écrasé. Vérifie les modifications faites depuis cette action.',
      version: changeVersion,
      ...historyState()
    };
  }
  const next = at >= 0 ? current.slice(0, at) + to + current.slice(at + from.length) : recovered;
  return applyDocumentMutation(item.filePath, next, {
    label: `${direction === 'undo' ? 'Annulation' : 'Rétablissement'} · ${item.label}`,
    detail: `${direction === 'undo' ? 'Annulé' : 'Rétabli'} : ${item.detail || item.label}`,
    highlightStart: at,
    highlightEnd: at + Math.max(1, to.length)
  }, { record: false, expectedBefore: current, minimalEdit: /\.(?:js|mjs|cjs)$/i.test(item.filePath) });
}

async function applyDocumentMutation(filePath, newText, meta = {}, options = {}) {
  // Dernière barrière avant une écriture : autorisation du dossier et chemins réels.
  if (vscode.workspace.isTrusted !== true || !rootDir || !isInside(rootDir, filePath)) {
    return { ok: false, error: 'Modification refusée : fichier hors du projet ou espace non approuvé.' };
  }
  try {
    const realRoot = fs.realpathSync(rootDir);
    const realFile = fs.realpathSync(filePath);
    if (!isInside(realRoot, realFile)) {
      return { ok: false, error: 'Modification refusée : lien symbolique hors du projet.' };
    }
  } catch (_) {
    return { ok: false, error: 'Modification refusée : fichier introuvable ou non résolu.' };
  }
  const uri = vscode.Uri.file(filePath);
  const doc = await vscode.workspace.openTextDocument(uri);
  const before = doc.getText();
  if(options.requireClean && doc.isDirty)return {ok:false,error:"Enregistre d’abord cette feuille CSS dans VS Code."};
  if (options.expectedBefore !== undefined && before !== options.expectedBefore) {
    return {ok:false,error:'Le fichier a été modifié pendant l’annulation. Aucune modification écrasée.',version:changeVersion,...historyState()};
  }
  if (before === newText) {
    return {
      ok: true,
      version: changeVersion,
      ...historyState(),
      changed: false,
      change: lastChange ? publicChange(lastChange) : null,
      workspaceChange: publicWorkspaceChange(filePath, true)
    };
  }

  suppressWorkspaceReloadUntil = Date.now() + 1400;
  const edit = new vscode.WorkspaceEdit();
  // Pour l'édition d'un texte JS, ne changer que le caractère ou l'argument
  // nécessaire, afin de préserver la pile native Ctrl+Z de l'éditeur.
  // Les autres opérations VWB conservent leur mécanique existante.
  if (options.minimalEdit) {
    const minimalPatch = buildTextPatch(before, newText);
    const changedRange = new vscode.Range(
      doc.positionAt(minimalPatch.start),
      doc.positionAt(minimalPatch.start + minimalPatch.beforeText.length)
    );
    edit.replace(uri, changedRange, minimalPatch.afterText);
  } else {
    edit.replace(uri, fullDocumentRange(doc), newText);
  }
  const resolvedPath=path.resolve(filePath);
  activeVwbWrites.add(resolvedPath);
  let updatedDoc,actualAfter;
  try {
    const applied = await vscode.workspace.applyEdit(edit);
    if (!applied) return { ok: false, error: 'VS Code a refusé la modification du fichier.' };

    updatedDoc = await vscode.workspace.openTextDocument(uri);
    const saved = await updatedDoc.save();
    if(options.requireClean && !saved)return {ok:false,error:"VS Code n’a pas enregistré la feuille CSS. Vérifie les changements en attente dans l’éditeur."};
    // On enregistre le texte final, qui peut être changé par formatOnSave.
    actualAfter = updatedDoc.getText();
    recentVwbWrites.set(resolvedPath,{text:actualAfter,until:Date.now()+1400});
  } finally {
    activeVwbWrites.delete(resolvedPath);
  }
  changeVersion++;
  if(PHP_ENTRY_RE.test(entryHtml||''))lastWorkspaceChange=publicWorkspaceChange(filePath,true);

  const highlightStart = Math.max(0, Math.min(actualAfter.length, meta.highlightStart ?? 0));
  const highlightEnd = Math.max(highlightStart, Math.min(actualAfter.length, meta.highlightEnd ?? highlightStart + 1));
  const line = updatedDoc.positionAt(highlightStart).line + 1;
  const label = meta.label || `Modification Visual Web Builder`;
  const detail = meta.detail || '';
  const change = {
    filePath,
    highlightStart,
    highlightEnd,
    line,
    label,
    detail,
    at: Date.now()
  };

  if (options.record !== false) {
    if (historyIndex < history.length - 1) history = history.slice(0, historyIndex + 1);
    history.push({ filePath, before, after: actualAfter, patch: buildTextPatch(before, actualAfter), line, label, detail, highlightStart, highlightEnd, at: Date.now() });
    historyIndex = history.length - 1;
  }

  lastChange = change;
  rememberDecoration(change);
  vscode.window.setStatusBarMessage(`VWB · ${path.basename(filePath)}:${line} · ${detail || label}`, 3500);

  return { ok: true, changed: true, version: changeVersion, ...historyState(), change: publicChange(change), workspaceChange: publicWorkspaceChange(filePath, true) };
}

function publicWorkspaceChange(filePath, saved = true) {
  const resolved = path.resolve(filePath || '');
  return {
    version: changeVersion,
    file: rootDir && resolved ? toWebPath(path.relative(rootDir, resolved)) : path.basename(resolved),
    ext: path.extname(resolved).toLowerCase(),
    kind: classifyWorkspaceChange(resolved),
    saved: !!saved,
    at: Date.now()
  };
}

function publicChange(change) {
  return {
    file: path.basename(change.filePath),
    line: change.line,
    label: change.label,
    detail: change.detail
  };
}

function rememberDecoration(change) {
  // Le dernier changement de chaque fichier reste surligné dans l'éditeur.
  // L'historique complet reste disponible dans l'onglet Modifs.
  if (getVwbConfiguration().highlightSourceChanges) decorationByFile.set(change.filePath, [change]);
  else decorationByFile.delete(change.filePath);
  refreshDecorations();
}

function refreshDecorations() {
  if (!decorationType) return;
  for (const editor of vscode.window.visibleTextEditors) {
    const filePath = editor.document.uri.fsPath;
    const entries = decorationByFile.get(filePath) || [];
    const options = entries.map(change => {
      const start = editor.document.positionAt(Math.min(change.highlightStart, editor.document.getText().length));
      const end = editor.document.positionAt(Math.min(Math.max(change.highlightEnd, change.highlightStart + 1), editor.document.getText().length));
      return {
        range: new vscode.Range(start, end),
        hoverMessage: new vscode.MarkdownString(`**Visual Web Builder**\n\n${escapeMarkdown(change.detail || change.label)}\n\nModifié depuis l’aperçu visuel.`)
      };
    });
    editor.setDecorations(decorationType, options);
  }
}

function escapeMarkdown(text) {
  return String(text).replace(/[\\`*_{}\[\]()#+\-.!]/g, '\\$&');
}

async function undoBuilderChange(showMessage) {
  if (historyIndex < 0) {
    if (showMessage) vscode.window.setStatusBarMessage('Visual Web Builder · rien à annuler', 1800);
    return { ok: false, error: 'Rien à annuler.', version: changeVersion, ...historyState() };
  }
  const item = history[historyIndex];
  const currentIndex = historyIndex;
  const result = await (PHP_ENTRY_RE.test(entryHtml||'') ? phpCssHistoryPatch(item,'undo') : applyHistoryPatch(item,'undo'));
  if (result.ok) historyIndex = currentIndex - 1;
  return { ...result, version: changeVersion, ...historyState(), action: 'undo' };
}

async function redoBuilderChange(showMessage) {
  if (historyIndex + 1 >= history.length) {
    if (showMessage) vscode.window.setStatusBarMessage('Visual Web Builder · rien à rétablir', 1800);
    return { ok: false, error: 'Rien à rétablir.', version: changeVersion, ...historyState() };
  }
  const nextIndex = historyIndex + 1;
  const item = history[nextIndex];
  const result = await (PHP_ENTRY_RE.test(entryHtml||'') ? phpCssHistoryPatch(item,'redo') : applyHistoryPatch(item,'redo'));
  if (result.ok) historyIndex = nextIndex;
  return { ...result, version: changeVersion, ...historyState(), action: 'redo' };
}

async function revealChangeLocation(change) {
  if (!change || !change.filePath) return false;
  try {
    const doc = await vscode.workspace.openTextDocument(vscode.Uri.file(change.filePath));
    const editor = await vscode.window.showTextDocument(doc, { viewColumn: vscode.ViewColumn.One, preserveFocus: false, preview: false });
    const textLength = doc.getText().length;
    const startOffset = Math.max(0, Math.min(Number.isFinite(change.highlightStart) ? change.highlightStart : 0, textLength));
    const endOffset = Math.max(startOffset, Math.min(Number.isFinite(change.highlightEnd) ? change.highlightEnd : startOffset + 1, textLength));
    const start = doc.positionAt(startOffset);
    const end = doc.positionAt(Math.max(startOffset + 1, endOffset));
    editor.selection = new vscode.Selection(start, end);
    editor.revealRange(new vscode.Range(start, end), vscode.TextEditorRevealType.InCenterIfOutsideViewport);
    refreshDecorations();
    return true;
  } catch {
    return false;
  }
}

async function revealLastChange() {
  return revealChangeLocation(lastChange);
}

async function revealVwbSource(rawNodeId) {
  if (!entryHtml) return { ok: false, error: 'Aucun fichier HTML associé à cet aperçu.' };
  const nodeId = String(rawNodeId || '').trim();
  if (nodeId) {
    try {
      const doc = await vscode.workspace.openTextDocument(vscode.Uri.file(entryHtml));
      const rec = scanHtml(doc.getText()).byId.get(nodeId);
      if (rec) {
        const ok = await revealChangeLocation({ filePath: entryHtml, highlightStart: rec.start, highlightEnd: rec.end });
        return { ok, location: 'selection', file: path.basename(entryHtml), line: doc.positionAt(rec.start).line + 1 };
      }
      return {ok:false,error:'Le nœud HTML source n’est plus identifiable. Recharge l’aperçu.'};
    } catch (error) { return { ok: false, error: 'Impossible de retrouver le code HTML de l’élément : ' + String(error.message || error) }; }
  }
  if (lastChange && await revealLastChange()) return { ok: true, location: 'last-change', file: path.basename(lastChange.filePath), line: lastChange.line };
  const ok = await revealChangeLocation({ filePath: entryHtml, highlightStart: 0, highlightEnd: 1 });
  return { ok, location: 'document', file: path.basename(entryHtml), line: 1, error: ok ? '' : 'Impossible d’ouvrir le fichier HTML.' };
}

async function revealHistoryChange(index) {
  if (!Number.isInteger(index) || index < 0 || index >= history.length) return false;
  return revealChangeLocation(history[index]);
}

