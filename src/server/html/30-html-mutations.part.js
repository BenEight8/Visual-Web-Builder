async function mutateHtmlSource(payload) {
  if (!entryHtml) return { ok: false, error: 'Aucun document HTML actif.' };
  const nodeId = String(payload.nodeId ?? '').trim();
  const action = String(payload.action ?? '').trim();
  if (!action) return { ok: false, error: 'Action HTML incomplète.' };
  const guarded=payload.dmGuard===true;
  const guardError='Le HTML a changé depuis la dernière inspection. Recharge l’aperçu.';
  const applyHtml=async (next,meta,before)=>{
    const result=await applyDocumentMutation(entryHtml,next,meta,guarded?{expectedBefore:before,minimalEdit:true,requireClean:true}:{});
    if(guarded&&result.ok){const updated=await vscode.workspace.openTextDocument(vscode.Uri.file(entryHtml));result.sourceSignature=sourceStructureFingerprint(updated.getText());}
    return result;
  };
  if (action === 'delete' || action === 'deleteBatch') {
    const doc = await vscode.workspace.openTextDocument(vscode.Uri.file(entryHtml));
    const html = doc.getText();
    // Stable public policy: deleting generated JS DOM is outside VWB's scope.
    // Check server-side too, so API callers cannot bypass the client guard.
    if (action === 'delete' && !nodeId) {
      return {ok:false,error:'Élément généré par JavaScript : suppression indisponible depuis VWB. Modifiez son fichier source.'};
    }
    if (action === 'deleteBatch' && (!Array.isArray(payload.targets) ||
        !payload.targets.length || payload.targets.some(x=>!x?.nodeId))) {
      return {ok:false,error:'Sélection contenant un élément généré par JavaScript : suppression indisponible depuis VWB. Aucun élément supprimé.'};
    }
    const checks = validatedHtmlDeleteTargets(html,payload);
    if (!checks.ok) return checks;
    const rebased = rebaseGestureStylesForDeletion(html, scanHtml(html), checks.ranges, payload.visualSnapshot);
    if (!rebased.ok) return rebased;
    // Les règles CSS et les éléments sont modifiés ensemble, dans un seul Undo.
    const edits=checks.ranges.map(r=>({start:r.start,end:r.end,text:''})).concat(rebased.edits);
    edits.sort((a,b)=>b.start-a.start);
    let nextHtml=html;
    for (const edit of edits) nextHtml=nextHtml.slice(0,edit.start)+edit.text+nextHtml.slice(edit.end);
    return applyHtml(nextHtml,{
      label: checks.ranges.length>1 ? 'HTML · suppression groupée' : 'HTML · supprimer',
      detail: checks.ranges.length+' élément(s) supprimé(s)',
      highlightStart: checks.ranges[0].start,highlightEnd:checks.ranges[0].start+1
    },html);
  }
  if(guarded&&!nodeId)return {ok:false,error:'Élément sans source HTML vérifiée.'};
  if (!nodeId && action === 'duplicate') return mutateDynamicJsDuplicate(payload.dynamic);
  if (!nodeId && action === 'setText') return mutateDynamicJsOperation(payload.dynamic, 'setText',payload.value);
  if (!nodeId) return { ok: false, error: 'Élément dynamique : modification HTML source indisponible.' };

  const uri = vscode.Uri.file(entryHtml);
  const doc = await vscode.workspace.openTextDocument(uri);
  const html = doc.getText();
  if(guarded&&(doc.isDirty||payload.sourceSignature!==sourceStructureFingerprint(html)))return {ok:false,error:guardError};
  const scan = scanHtml(html);
  const rec = scan.byId.get(nodeId);
  if (!rec) return { ok: false, error: 'Élément introuvable. Recharge l’aperçu.' };

  let start = rec.start;
  let end = rec.end;
  let replacement;
  let detail = action;

  if (action === 'setAttribute' || action === 'removeAttribute') {
    const name = String(payload.name ?? '').trim();
    if (!isSafeHtmlAttributeName(name) || name === 'data-vwb-node') return { ok: false, error: 'Nom d’attribut invalide.' };
    const tag = html.slice(rec.start, rec.end);
    replacement = action === 'removeAttribute'
      ? removeAttributeFromTag(tag, name)
      : setAttributeOnTag(tag, name, String(payload.value ?? ''));
    detail = action === 'removeAttribute' ? `Attribut ${name} supprimé` : `${name}="${String(payload.value ?? '')}"`;
  } else if (action === 'setText') {
    if (rec.closeStart == null) return { ok: false, error: 'Cet élément ne peut pas contenir de texte.' };
    if (rec.children.length) return { ok: false, error: 'Cet élément contient des sous-éléments. Utilise l’édition directe du texte ou HTML interne.' };
    start = rec.end;
    end = rec.closeStart;
    replacement = escapeHtmlText(String(payload.value ?? ''));
    detail = `Texte de <${rec.tagName}> modifié`;
  } else if (action === 'setInnerHtml') {
    if (rec.closeStart == null) return { ok: false, error: 'Cet élément ne peut pas contenir de HTML.' };
    start = rec.end;
    end = rec.closeStart;
    replacement = String(payload.value ?? '');
    detail = `Contenu HTML de <${rec.tagName}> modifié`;
  } else if (action === 'renameTag') {
    const tagName = String(payload.value ?? '').trim().toLowerCase();
    if (!/^[a-z][a-z0-9-]*$/.test(tagName)) return { ok: false, error: 'Nom de balise invalide.' };
    const openTag = html.slice(rec.start, rec.end).replace(/^<\s*[A-Za-z][\w:-]*/, `<${tagName}`);
    if (rec.closeStart != null) {
      const closeTag = html.slice(rec.closeStart, rec.closeEnd).replace(/^<\/\s*[A-Za-z][\w:-]*/, `</${tagName}`);
      const nextHtml = html.slice(0, rec.start) + openTag + html.slice(rec.end, rec.closeStart) + closeTag + html.slice(rec.closeEnd);
      return applyHtml(nextHtml, {
        label: 'HTML · balise',
        detail: `<${rec.tagName}> → <${tagName}>`,
        highlightStart: rec.start,
        highlightEnd: rec.start + openTag.length
      },html);
    }
    replacement = openTag;
    detail = `<${rec.tagName}> → <${tagName}>`;
  } else if (action === 'duplicate') {
    const fullEnd = rec.closeEnd ?? rec.end;
    start = fullEnd;
    end = fullEnd;
    replacement = html.slice(rec.start, fullEnd)
      .replace(/\sdata-vwb-node=(?:"[^"]*"|'[^']*')/g, '')
      .replace(/\sid=(?:"[^"]*"|'[^']*')/g, '');
    detail = `<${rec.tagName}> dupliqué (IDs non reproduits)`;
  } else if (action === 'delete') {
    const fullEnd = rec.closeEnd ?? rec.end;
    end = fullEnd;
    replacement = '';
    detail = `<${rec.tagName}> supprimé`;
  } else {
    return { ok: false, error: 'Action HTML inconnue.' };
  }

  const nextHtml = html.slice(0, start) + replacement + html.slice(end);
  return applyHtml(nextHtml, {
    label: `HTML · ${action}`,
    detail,
    highlightStart: start,
    highlightEnd: Math.max(start + 1, start + replacement.length)
  },html);
}

function isSafeCssProperty(prop) {
  return /^(?:--[a-zA-Z0-9_-]{1,120}|-?[a-zA-Z][a-zA-Z0-9-]{0,120})$/.test(prop);
}

function isSafeHtmlAttributeName(name) {
  return /^[A-Za-z_:][A-Za-z0-9_.:-]*$/.test(name);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function escapeHtmlAttribute(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeHtmlText(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function setAttributeOnTag(tag, name, value) {
  const attrRe = new RegExp(`(\\s)${escapeRegExp(name)}(?:\\s*=\\s*(?:"[^"]*"|'[^']*'|[^\\s>]+))?`, 'i');
  const rendered = ` ${name}="${escapeHtmlAttribute(value)}"`;
  if (attrRe.test(tag)) return tag.replace(attrRe, rendered);
  const insertAt = tag.endsWith('/>') ? tag.length - 2 : tag.length - 1;
  return tag.slice(0, insertAt) + rendered + tag.slice(insertAt);
}

function removeAttributeFromTag(tag, name) {
  const attrRe = new RegExp(`\\s+${escapeRegExp(name)}(?:\\s*=\\s*(?:"[^"]*"|'[^']*'|[^\\s>]+))?`, 'ig');
  return tag.replace(attrRe, '');
}

function fullDocumentRange(doc) {
  const start = new vscode.Position(0, 0);
  const end = doc.lineAt(doc.lineCount - 1).rangeIncludingLineBreak.end;
  return new vscode.Range(start, end);
}

// Console Chromium native : la capture maison n’est plus injectée.
// La console personnalisée a été retirée en DEV.43.
