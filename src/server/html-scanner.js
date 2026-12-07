'use strict';

// Analyse du DOM source et identifiants structurels stables (extraits de v0.8.41).
function annotateHtml(html) {
  const scan = scanHtml(html);
  let out = html;
  for (let i = scan.records.length - 1; i >= 0; i--) {
    const rec = scan.records[i];
    const open = out.slice(rec.start, rec.end);
    if (/\sdata-vwb-node\s*=/.test(open)) continue;
    const insertion = open.endsWith('/>') ? rec.end - 2 : rec.end - 1;
    out = out.slice(0, insertion) + ` data-vwb-node="${rec.id}"` + out.slice(insertion);
  }
  return { html: out, records: scan.records };
}

function scanHtml(html) {
  const records = [];
  const byId = new Map();
  const stack = [];
  const voidTags = new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
  let i = 0;
  // Identifiants STABLES par chemin de balises : ajouter/supprimer un <style>
  // avant les elements de page ne doit jamais renumeroter toute la selection.
  // Le compteur est local a chaque couple (parent, type de balise), pas global.
  const siblingCounts = new Map();
  let rawTag = null;

  while (i < html.length) {
    if (rawTag) {
      const lower = html.toLowerCase();
      const closeAt = lower.indexOf(`</${rawTag}`, i);
      if (closeAt < 0) break;
      i = closeAt;
      rawTag = null;
    }
    const lt = html.indexOf('<', i);
    if (lt < 0) break;
    if (html.startsWith('<!--', lt)) {
      const endComment = html.indexOf('-->', lt + 4);
      i = endComment < 0 ? html.length : endComment + 3;
      continue;
    }
    if (/^<!doctype\b/i.test(html.slice(lt, lt + 12)) || html.startsWith('<!', lt) || html.startsWith('<?', lt)) {
      const gt = findTagEnd(html, lt);
      i = gt < 0 ? html.length : gt;
      continue;
    }
    const gt = findTagEnd(html, lt);
    if (gt < 0) break;
    const token = html.slice(lt, gt);
    const closeMatch = token.match(/^<\/\s*([A-Za-z][\w:-]*)/);
    if (closeMatch) {
      const tag = closeMatch[1].toLowerCase();
      for (let s = stack.length - 1; s >= 0; s--) {
        const rec = stack[s];
        if (rec.tagName === tag) {
          rec.closeStart = lt;
          rec.closeEnd = gt;
          stack.length = s;
          break;
        }
      }
      i = gt;
      continue;
    }
    const openMatch = token.match(/^<\s*([A-Za-z][\w:-]*)/);
    if (!openMatch) { i = gt; continue; }
    const tagName = openMatch[1].toLowerCase();
    const selfClosing = /\/\s*>$/.test(token) || voidTags.has(tagName);
    const parent = stack.length ? stack[stack.length - 1] : null;
    const siblingKey = (parent ? parent.id : '@document') + '\u0000' + tagName;
    const siblingIndex = (siblingCounts.get(siblingKey) || 0) + 1;
    siblingCounts.set(siblingKey, siblingIndex);
    // Exemple : html:1/body:1/h1:2. Un style ajoute dans <head> (ou <body>)
    // ne change pas la cle d'un <h1> ou <img> deja present.
    const stableId = (parent ? parent.id + '/' : '') + tagName + ':' + siblingIndex;
    const rec = { id: stableId, tagName, start: lt, end: gt, closeStart: null, closeEnd: null, parentId: parent?.id ?? null };
    records.push(rec);
    byId.set(rec.id, rec);
    if (!selfClosing) {
      stack.push(rec);
      if (tagName === 'script' || tagName === 'style') rawTag = tagName;
    }
    i = gt;
  }
  for (const rec of records) rec.children = records.filter(x => x.parentId === rec.id).map(x => x.id);
  return { records, byId };
}

function findTagEnd(html, start) {
  let quote = null;
  for (let i = start + 1; i < html.length; i++) {
    const c = html[i];
    if (quote) { if (c === '\\') { i++; continue; } if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'") { quote = c; continue; }
    if (c === '>') return i + 1;
  }
  return -1;
}


module.exports = { annotateHtml, scanHtml, findTagEnd };
