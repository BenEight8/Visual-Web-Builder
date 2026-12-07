async function updateStyleAtSource(payload) {
  if (!entryHtml) return { ok: false, error: 'Aucune page HTML active.' };
  const nodeId = String(payload.nodeId ?? '').trim();
  const selector = String(payload.selector ?? '').trim();
  const property = String(payload.property ?? '').trim();
  const value = String(payload.value ?? '').trim();
  let source = payload.source && typeof payload.source === 'object' ? payload.source : {};
  const revertScoped = payload.revertScoped === true;
  if (revertScoped) {
    if (nodeId || value !== '' || !isVwbStructuralSelector(selector) || !/(?:nth-child|nth-of-type)\(/i.test(selector)) {
      return { ok: false, error: 'Suppression ciblée réservée à une exception CSS VWB positionnelle.' };
    }
    source = { ...source, existing: true, sourceSelector: selector };
  }
  if (!selector || !isSafeCssProperty(property) || value.includes('}')) {
    return { ok: false, error: 'Sélecteur, propriété ou valeur invalide.' };
  }
  // Un élément JavaScript n'a pas de data-vwb-node (réservé au HTML source).
  // Les feuilles CSS locales sont éditables sans cet ID ; les styles inline non.
  if (!nodeId && !['external', 'style-block', 'html-style'].includes(source.kind)) {
    return { ok: false, error: 'Élément généré par JavaScript : aucune source CSS locale modifiable. Le style HTML inline est indisponible.' };
  }

  const label = `CSS · ${property}`;
  const detail = `${property}: ${value || '(supprimé)'}`;

  if (source.kind === 'inline') {
    return mutateInlineStyle(nodeId, property, value, label, detail);
  }

  if (source.kind === 'html-style') {
    return nodeId ? createStyleBlockInHtml(selector, property, value, Array.isArray(source.ancestors) ? source.ancestors.map(String) : [], label, detail) : upsertDynamicHtmlStyle(selector, [{property,value}], Array.isArray(source.ancestors) ? source.ancestors.map(String) : [], label, detail, {revertScoped});
  }

  if (source.kind === 'style-block') {
    const index = Number(source.index);
    if (!Number.isInteger(index) || index < 0) return { ok: false, error: 'Bloc <style> invalide.' };
    const uri = vscode.Uri.file(entryHtml);
    const doc = await vscode.workspace.openTextDocument(uri);
    const html = doc.getText();
    const blocks = scanStyleBlocks(html);
    const block = blocks[index];
    if (!block) return nodeId ? mutateInlineStyle(nodeId, property, value, label, detail) : { ok: false, error: 'Bloc <style> absent du HTML source : impossible d’y sauvegarder cet élément JavaScript.' };
    const css = html.slice(block.contentStart, block.contentEnd);
    const changed = mutateCssSource(css, {
      selector,
      property,
      value,
      existing: !!source.existing,
      sourceSelector: String(source.sourceSelector || selector),
      ancestors: Array.isArray(source.ancestors) ? source.ancestors.map(String) : [],
      ordinal: Number.isInteger(source.ordinal) ? source.ordinal : Number(source.ordinal) || 0,
      scopedRevert: revertScoped
    });
    if (changed.error) return { ok: false, error: changed.error };
    const nextHtml = html.slice(0, block.contentStart) + changed.text + html.slice(block.contentEnd);
    const absoluteStart = block.contentStart + changed.highlightStart;
    return applyDocumentMutation(entryHtml, nextHtml, {
      label,
      detail: `${detail} · <style> dans ${path.basename(entryHtml)}`,
      highlightStart: absoluteStart,
      highlightEnd: block.contentStart + changed.highlightEnd
    });
  }

  if (source.kind === 'external') {
    const cssPath = resolveCssHref(source.href);
    if (!cssPath) return nodeId ? mutateInlineStyle(nodeId, property, value, label, detail) : { ok: false, error: 'Feuille CSS locale inaccessible pour cet élément JavaScript.' };
    const uri = vscode.Uri.file(cssPath);
    let doc;
    try { doc = await vscode.workspace.openTextDocument(uri); } catch { return nodeId ? mutateInlineStyle(nodeId, property, value, label, detail) : { ok: false, error: 'Lecture de la feuille CSS impossible pour cet élément JavaScript.' }; }
    const css = doc.getText();
    const changed = mutateCssSource(css, {
      selector,
      property,
      value,
      existing: !!source.existing,
      sourceSelector: String(source.sourceSelector || selector),
      ancestors: Array.isArray(source.ancestors) ? source.ancestors.map(String) : [],
      ordinal: Number.isInteger(source.ordinal) ? source.ordinal : Number(source.ordinal) || 0,
      scopedRevert: revertScoped
    });
    if (changed.error) return { ok: false, error: changed.error };
    return applyDocumentMutation(cssPath, changed.text, {
      label,
      detail: `${detail} · ${path.basename(cssPath)} · ${changed.usedSelector}`,
      highlightStart: changed.highlightStart,
      highlightEnd: changed.highlightEnd
    });
  }

  return nodeId ? mutateInlineStyle(nodeId, property, value, label, detail) : { ok: false, error: 'Élément JavaScript : sélectionne une règle CSS locale pour enregistrer le style.' };
}


// CSS persistant pour les éléments JS, même si aucun fichier .css externe n'est lié.
// Réutiliser un <style> source ayant déjà le même sélecteur au lieu d'accumuler
// un nouveau bloc à chaque déplacement de la carte générée dynamiquement.
async function upsertDynamicHtmlStyle(selector, changes, ancestors, label, detail, options = {}) {
  const doc = await vscode.workspace.openTextDocument(vscode.Uri.file(entryHtml));
  const html = doc.getText();
  const blocks = scanStyleBlocks(html);
  for (let i = blocks.length - 1; i >= 0; i--) {
    const block = blocks[i];
    const css = html.slice(block.contentStart, block.contentEnd);
    const exact = findLastCssRule(css, selector, ancestors || []) || (!options.revertScoped ? findLastCssRule(css, selector, [], true) : null);
    if (!exact) continue;
    const changed = mutateCssSourceBatch(css, {
      selector, existing: true, sourceSelector: selector, ancestors: ancestors || [], ordinal: 0, scopedRevert: !!options.revertScoped
    }, changes);
    if (changed.error) return { ok: false, error: changed.error };
    const nextHtml = html.slice(0, block.contentStart) + changed.text + html.slice(block.contentEnd);
    return applyDocumentMutation(entryHtml, nextHtml, {
      label,
      detail: `${detail} · règle CSS réutilisée dans ${path.basename(entryHtml)}`,
      highlightStart: block.contentStart + changed.highlightStart,
      highlightEnd: block.contentStart + changed.highlightEnd
    });
  }
  if (options.revertScoped) return { ok: false, error: 'Surcharge CSS ciblée introuvable : aucune règle partagée n’a été modifiée.' };
  return createStyleBlockInHtmlBatch(selector, changes, ancestors, label, detail);
}

async function updateStylesAtSource(payload) {
  if (!entryHtml) return { ok: false, error: 'Aucune page HTML active.' };
  const nodeId = String(payload.nodeId ?? '').trim();
  const selector = String(payload.selector ?? '').trim();
  const source = payload.source && typeof payload.source === 'object' ? payload.source : {};
  const rawChanges = Array.isArray(payload.changes) ? payload.changes : [];
  const changes = rawChanges.map(change => ({
    property: String(change && change.property || '').trim(),
    value: String(change && change.value != null ? change.value : '').trim()
  })).filter(change => change.property);

  if (!selector || !changes.length) return { ok: false, error: 'Modification CSS groupée invalide : sélecteur ou propriétés manquants.' };
  if (!nodeId && !['external', 'style-block', 'html-style'].includes(source.kind)) {
    return { ok: false, error: 'Élément généré par JavaScript : aucun emplacement CSS persistant disponible pour cette modification.' };
  }
  for (const change of changes) {
    if (!isSafeCssProperty(change.property) || change.value.includes('}')) {
      return { ok: false, error: `Valeur CSS invalide pour ${change.property}.` };
    }
  }

  const label = `CSS groupé · ${changes.map(c => c.property).join(', ')}`;
  const detail = changes.map(c => `${c.property}: ${c.value || '(supprimé)'}`).join(' · ');
  const targetBase = {
    selector,
    existing: !!source.existing,
    sourceSelector: String(source.sourceSelector || selector),
    ancestors: Array.isArray(source.ancestors) ? source.ancestors.map(String) : [],
    ordinal: Number.isInteger(source.ordinal) ? source.ordinal : Number(source.ordinal) || 0
  };

  if (source.kind === 'inline') {
    return mutateInlineStyleBatch(nodeId, changes, label, detail);
  }

  if (source.kind === 'html-style') {
    return nodeId ? createStyleBlockInHtmlBatch(selector, changes, targetBase.ancestors, label, detail) : upsertDynamicHtmlStyle(selector, changes, targetBase.ancestors, label, detail);
  }

  if (source.kind === 'style-block') {
    const index = Number(source.index);
    if (!Number.isInteger(index) || index < 0) return { ok: false, error: 'Bloc <style> invalide.' };
    const uri = vscode.Uri.file(entryHtml);
    const doc = await vscode.workspace.openTextDocument(uri);
    const html = doc.getText();
    const blocks = scanStyleBlocks(html);
    const block = blocks[index];
    if (!block) return nodeId ? mutateInlineStyleBatch(nodeId, changes, label, detail) : { ok: false, error: 'Bloc <style> absent du HTML source : impossible d’y sauvegarder cet élément JavaScript.' };
    const css = html.slice(block.contentStart, block.contentEnd);
    const changed = mutateCssSourceBatch(css, targetBase, changes);
    if (changed.error) return { ok: false, error: changed.error };
    const nextHtml = html.slice(0, block.contentStart) + changed.text + html.slice(block.contentEnd);
    return applyDocumentMutation(entryHtml, nextHtml, {
      label,
      detail: `${detail} · <style> dans ${path.basename(entryHtml)}`,
      highlightStart: block.contentStart + changed.highlightStart,
      highlightEnd: block.contentStart + changed.highlightEnd
    });
  }

  if (source.kind === 'external') {
    const cssPath = resolveCssHref(source.href);
    if (!cssPath) return nodeId ? mutateInlineStyleBatch(nodeId, changes, label, detail) : { ok: false, error: 'Feuille CSS locale inaccessible pour cet élément JavaScript.' };
    let doc;
    try { doc = await vscode.workspace.openTextDocument(vscode.Uri.file(cssPath)); }
    catch { return nodeId ? mutateInlineStyleBatch(nodeId, changes, label, detail) : { ok: false, error: 'Lecture de la feuille CSS impossible pour cet élément JavaScript.' }; }
    const changed = mutateCssSourceBatch(doc.getText(), targetBase, changes);
    if (changed.error) return { ok: false, error: changed.error };
    return applyDocumentMutation(cssPath, changed.text, {
      label,
      detail: `${detail} · ${path.basename(cssPath)} · ${changed.usedSelector}`,
      highlightStart: changed.highlightStart,
      highlightEnd: changed.highlightEnd
    });
  }

  return nodeId ? mutateInlineStyleBatch(nodeId, changes, label, detail) : { ok: false, error: 'Élément JavaScript : sélectionne une règle CSS locale pour enregistrer les styles.' };
}



// 0.8.31 — All-or-nothing gesture commit. We intentionally only write a
// target-specific rule, never a shared author selector such as .mode-number.
// This also means one gesture creates exactly one VWB Undo/Redo entry.
async function updateGestureStylesAtSource(payload) {
  if (!entryHtml || !rootDir) return { ok:false, error:'Aucun projet HTML actif.' };
  const raw=Array.isArray(payload?.items)?payload.items:[];
  if (!raw.length || raw.length>100) return {ok:false,error:'Sélection de déplacement invalide.'};
  const items=[];
  for (const item of raw) {
    const selector=String(item?.selector||'').trim();
    const changes=Array.isArray(item?.changes)?item.changes.map(c=>({property:String(c?.property||'').trim(),value:String(c?.value??'').trim()})):[];
    if (!selector || selector.length>700 || /[{}]/.test(selector) || !changes.length || changes.length>7
       || changes.some(c=>!isSafeCssProperty(c.property)||c.value.includes('}')||c.value.length>400))
      return {ok:false,error:'Sélecteur ou propriétés CSS invalides : aucun fichier modifié.'};
    items.push({selector,changes});
  }
  // Editing a linked stylesheet is preferred. Fallback is a dedicated style
  // block in HTML. Mixed external/HTML destinations are never partially written.
  const source=payload?.source||{};
  let filePath=entryHtml,kind='html';
  if (source.kind==='external') {
    filePath=resolveCssHref(source.href);
    kind='external';
    if(!filePath)return{ok:false,error:'Feuille CSS locale introuvable : aucun élément déplacé.'};
  } else if(source.kind!=='html-style')return{ok:false,error:'Source CSS non autorisée.'};
  const doc=await vscode.workspace.openTextDocument(vscode.Uri.file(filePath));
  const original=doc.getText();
  const label=String(payload?.label||'Déplacement visuel').slice(0,110);
  const cssRules=items.map(item=>item.selector+' {'+item.changes.map(c=>'\n  '+c.property+': '+c.value+';').join('')+'\n}').join('\n\n');
  let next=original,highlightStart=0;
  const stylePattern=/<style\b[^>]*data-vwb-gesture-rules="1"[^>]*>([\s\S]*?)<\/style>/i;
  if(kind==='external'){
    // No guessed ordinal / shared rule. Upsert only the unique gesture selector.
    let css=original;
    for(const item of items){
      const result=mutateCssSourceBatch(css,{selector:item.selector,existing:false,sourceSelector:item.selector,ancestors:[],ordinal:0},item.changes);
      if(result.error)return{ok:false,error:result.error};
      css=result.text;
    }
    next=css;highlightStart=Math.max(0,css.lastIndexOf(items[items.length-1].selector));
  }else{
    const marker='data-vwb-gesture-rules="1"';
    const match=stylePattern.exec(original);
    if(match){
      let css=match[1];
      for(const item of items){
        const result=mutateCssSourceBatch(css,{selector:item.selector,existing:false,sourceSelector:item.selector,ancestors:[],ordinal:0},item.changes);
        if(result.error)return{ok:false,error:result.error};
        css=result.text;
      }
      next=original.slice(0,match.index)+match[0].replace(match[1],css)+original.slice(match.index+match[0].length);
      highlightStart=match.index;
    }else{
      const insertion='\n<style '+marker+'>\n'+cssRules+'\n</style>\n';
      const closing=/<\/head\s*>/i.exec(original);
      if(!closing)return{ok:false,error:'Impossible de trouver </head> pour les styles du projet.'};
      next=original.slice(0,closing.index)+insertion+original.slice(closing.index);
      highlightStart=closing.index;
    }
  }
  const result=await applyDocumentMutation(filePath,next,{label:'VWB · '+label,detail:items.length+' cible(s) · '+items.map(i=>i.selector).join(', ').slice(0,260),highlightStart,highlightEnd:highlightStart+15});
  if(result.ok&&kind==='html'){
    // Transmettre le bloc réellement enregistré, après formatOnSave éventuel.
    // Le client peut synchroniser la feuille active sans recharger la page.
    const savedDoc=await vscode.workspace.openTextDocument(vscode.Uri.file(filePath));
    const liveBlock=stylePattern.exec(savedDoc.getText());
    if(liveBlock)result.gestureCssText=liveBlock[1];
  }
  return result;
}

async function migrateLegacyGeneratedCss() {
  if (!entryHtml || !rootDir) return;

  let doc;
  try { doc = await vscode.workspace.openTextDocument(vscode.Uri.file(entryHtml)); } catch { return; }
  let html = doc.getText();
  const links = scanHtmlStylesheetLinks(html);
  const legacyLinks = links.filter(link => isLegacyGeneratedCssHref(link.href));
  if (!legacyLinks.length) return;

  const legacyChunks = [];
  const legacyPaths = new Set();
  for (const link of legacyLinks) {
    const filePath = resolveHtmlStylesheetPath(link.href);
    if (!filePath || legacyPaths.has(filePath)) continue;
    legacyPaths.add(filePath);
    const raw = await readPossiblyOpenDocument(filePath);
    if (raw !== undefined) {
      const text = Buffer.isBuffer(raw) ? raw.toString('utf8') : String(raw);
      if (text.trim()) legacyChunks.push(text.trim());
    }
  }

  const legacyCss = legacyChunks.join('\n\n').trim();
  let migrated = !legacyCss;
  let migrationTarget = null;

  if (legacyCss) {
    migrationTarget = await chooseRealCssMigrationTarget(links, legacyLinks[0]);
    if (migrationTarget) {
      try {
        const cssDoc = await vscode.workspace.openTextDocument(vscode.Uri.file(migrationTarget));
        const current = cssDoc.getText();
        if (!current.includes(legacyCss)) {
          const separator = current.trim().length ? (current.endsWith('\n') ? '\n' : '\n\n') : '';
          const next = current + separator + legacyCss + '\n';
          const start = current.length + separator.length;
          const r = await applyDocumentMutation(migrationTarget, next, {
            label: 'Migration VWB · ancien CSS généré',
            detail: `Anciennes règles Visual Web Builder migrées vers ${path.basename(migrationTarget)}`,
            highlightStart: start,
            highlightEnd: Math.min(next.length, start + Math.max(1, legacyCss.length))
          });
          migrated = !!r.ok;
        } else {
          migrated = true;
        }
      } catch {
        migrated = false;
      }
    } else {
      // S'il n'existe vraiment aucune feuille CSS de projet exploitable, un bloc <style>
      // existant est préférable à conserver un fichier artificiel créé par VWB.
      const blocks = scanStyleBlocks(html);
      if (blocks.length) {
        const block = blocks[blocks.length - 1];
        const insertion = `\n${indentBlock(legacyCss, 2)}\n`;
        const nextHtml = html.slice(0, block.contentEnd) + insertion + html.slice(block.contentEnd);
        const r = await applyDocumentMutation(entryHtml, nextHtml, {
          label: 'Migration VWB · ancien CSS généré',
          detail: `Anciennes règles Visual Web Builder migrées dans <style> de ${path.basename(entryHtml)}`,
          highlightStart: block.contentEnd + 1,
          highlightEnd: block.contentEnd + Math.max(2, insertion.length - 1)
        });
        migrated = !!r.ok;
        if (migrated) {
          const refreshed = await vscode.workspace.openTextDocument(vscode.Uri.file(entryHtml));
          html = refreshed.getText();
        }
      }
    }
  }

  if (!migrated) {
    vscode.window.showWarningMessage(
      'Visual Web Builder a trouvé un ancien visual-builder.css avec du contenu, mais aucune vraie feuille CSS du projet n’a pu être choisie sans risque. Le fichier reste lié pour éviter de perdre tes styles.'
    );
    return;
  }

  const refreshed = await vscode.workspace.openTextDocument(vscode.Uri.file(entryHtml));
  html = refreshed.getText();
  const freshLegacyLinks = scanHtmlStylesheetLinks(html).filter(link => isLegacyGeneratedCssHref(link.href));
  if (!freshLegacyLinks.length) return;

  let nextHtml = html;
  const ranges = freshLegacyLinks.map(link => expandHtmlTagRemoval(nextHtml, link.start, link.end)).sort((a, b) => b.start - a.start);
  for (const range of ranges) nextHtml = nextHtml.slice(0, range.start) + nextHtml.slice(range.end);

  const firstStart = freshLegacyLinks[0].start;
  const r = await applyDocumentMutation(entryHtml, nextHtml, {
    label: 'Nettoyage VWB · visual-builder.css',
    detail: migrationTarget
      ? `Lien visual-builder.css retiré après migration vers ${path.basename(migrationTarget)}`
      : 'Ancien lien visual-builder.css retiré',
    highlightStart: Math.max(0, Math.min(nextHtml.length, firstStart)),
    highlightEnd: Math.max(1, Math.min(nextHtml.length, firstStart + 1))
  });

  if (r.ok) {
    vscode.window.setStatusBarMessage(
      migrationTarget
        ? `VWB · visual-builder.css migré vers ${path.basename(migrationTarget)} puis retiré du HTML`
        : 'VWB · ancien lien visual-builder.css retiré du HTML',
      5000
    );
  }
}

