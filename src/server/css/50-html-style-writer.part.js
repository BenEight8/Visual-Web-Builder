async function createStyleBlockInHtml(selector, property, value, ancestors, label, detail) {
  const uri = vscode.Uri.file(entryHtml);
  const doc = await vscode.workspace.openTextDocument(uri);
  const html = doc.getText();
  const changed = appendCssRule('', selector, property, value, ancestors);
  const cssText = changed.text.trim();
  const block = `\n  <style>\n${indentBlock(cssText, 4)}\n  </style>\n`;
  let insertAt = html.search(/<\/head\s*>/i);
  if (insertAt < 0) insertAt = html.search(/<body\b/i);
  if (insertAt < 0) insertAt = html.length;
  const nextHtml = html.slice(0, insertAt) + block + html.slice(insertAt);
  const localProp = block.indexOf(property);
  return applyDocumentMutation(entryHtml, nextHtml, {
    label,
    detail: `${detail} · <style> ajouté dans ${path.basename(entryHtml)}`,
    highlightStart: insertAt + Math.max(0, localProp),
    highlightEnd: insertAt + Math.max(0, localProp) + property.length
  });
}


async function createStyleBlockInHtmlBatch(selector, changes, ancestors, label, detail) {
  const uri = vscode.Uri.file(entryHtml);
  const doc = await vscode.workspace.openTextDocument(uri);
  const html = doc.getText();
  let css = '';
  let last = null;
  for (const change of changes) {
    last = mutateCssSource(css, { selector, property: change.property, value: change.value, existing: true, sourceSelector: selector, ancestors: ancestors || [], ordinal: 0 });
    css = last.text;
  }
  const cssText = css.trim();
  const block = `\n  <style>\n${indentBlock(cssText, 4)}\n  </style>\n`;
  let insertAt = html.search(/<\/head\s*>/i);
  if (insertAt < 0) insertAt = html.search(/<body\b/i);
  if (insertAt < 0) insertAt = html.length;
  const nextHtml = html.slice(0, insertAt) + block + html.slice(insertAt);
  const lastProperty = changes[changes.length - 1].property;
  const localProp = block.lastIndexOf(lastProperty);
  return applyDocumentMutation(entryHtml, nextHtml, {
    label,
    detail: `${detail} · <style> ajouté dans ${path.basename(entryHtml)}`,
    highlightStart: insertAt + Math.max(0, localProp),
    highlightEnd: insertAt + Math.max(0, localProp) + lastProperty.length
  });
}

async function mutateInlineStyleBatch(nodeId, changes, label, detail) {
  const uri = vscode.Uri.file(entryHtml);
  const doc = await vscode.workspace.openTextDocument(uri);
  const html = doc.getText();
  const scan = scanHtml(html);
  const rec = scan.byId.get(nodeId);
  if (!rec) return { ok: false, error: 'Élément introuvable. Recharge l’aperçu.' };
  const tag = html.slice(rec.start, rec.end);
  let styleValue = getAttributeValue(tag, 'style') || '';
  for (const change of changes) styleValue = setInlineStyleProperty(styleValue, change.property, change.value).value;
  const nextTag = styleValue.trim() ? setAttributeOnTag(tag, 'style', styleValue) : removeAttributeFromTag(tag, 'style');
  const nextHtml = html.slice(0, rec.start) + nextTag + html.slice(rec.end);
  const lastProperty = changes[changes.length - 1].property;
  const propOffsetInTag = Math.max(0, nextTag.lastIndexOf(lastProperty));
  return applyDocumentMutation(entryHtml, nextHtml, {
    label,
    detail: `${detail} · style inline dans ${path.basename(entryHtml)}`,
    highlightStart: rec.start + propOffsetInTag,
    highlightEnd: rec.start + propOffsetInTag + lastProperty.length
  });
}

async function mutateInlineStyle(nodeId, property, value, label, detail) {
  const uri = vscode.Uri.file(entryHtml);
  const doc = await vscode.workspace.openTextDocument(uri);
  const html = doc.getText();
  const scan = scanHtml(html);
  const rec = scan.byId.get(nodeId);
  if (!rec) return { ok: false, error: 'Élément introuvable. Recharge l’aperçu.' };
  const tag = html.slice(rec.start, rec.end);
  const styleValue = getAttributeValue(tag, 'style') || '';
  const changed = setInlineStyleProperty(styleValue, property, value);
  const nextTag = changed.value.trim() ? setAttributeOnTag(tag, 'style', changed.value) : removeAttributeFromTag(tag, 'style');
  const nextHtml = html.slice(0, rec.start) + nextTag + html.slice(rec.end);
  const propOffsetInTag = Math.max(0, nextTag.indexOf(property));
  return applyDocumentMutation(entryHtml, nextHtml, {
    label,
    detail: `${detail} · style inline dans ${path.basename(entryHtml)}`,
    highlightStart: rec.start + propOffsetInTag,
    highlightEnd: rec.start + propOffsetInTag + property.length
  });
}

function setInlineStyleProperty(styleText, property, value) {
  const body = String(styleText || '');
  const result = setCssPropertyInBody(body, property, value);
  let normalized = result.body.trim().replace(/^;+/, '').trim();
  if (normalized && !/;\s*$/.test(normalized)) normalized += ';';
  return { value: normalized };
}

function getAttributeValue(tag, name) {
  const re = new RegExp(`\\s${escapeRegExp(name)}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i');
  const m = tag.match(re);
  return m ? (m[1] ?? m[2] ?? m[3] ?? '') : null;
}

function scanStyleBlocks(html) {
  const out = [];
  const re = /<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi;
  let m;
  while ((m = re.exec(html))) {
    const openEnd = m.index + m[0].indexOf('>') + 1;
    out.push({ start: m.index, end: m.index + m[0].length, contentStart: openEnd, contentEnd: openEnd + m[1].length });
  }
  return out;
}

// V0.8.23 : dupliquer dans la SOURCE JavaScript, pas uniquement dans le DOM rendu.
// Réservé aux constructeurs dont l'AST et le contexte DOM donnent une correspondance unique.
