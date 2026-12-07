function scanCssDeclarations(body) {
  const out = [];
  let segmentStart = 0;
  let quote = null;
  let comment = false;
  let paren = 0;
  let bracket = 0;

  const pushSegment = (segmentEnd) => {
    const segment = body.slice(segmentStart, segmentEnd);
    let q = null, com = false, p = 0, b = 0, colon = -1;
    for (let i = 0; i < segment.length; i++) {
      const c = segment[i], n = segment[i + 1];
      if (com) { if (c === '*' && n === '/') { com = false; i++; } continue; }
      if (!q && c === '/' && n === '*') { com = true; i++; continue; }
      if (q) { if (c === '\\') { i++; continue; } if (c === q) q = null; continue; }
      if (c === '"' || c === "'") { q = c; continue; }
      if (c === '(') p++;
      else if (c === ')') p = Math.max(0, p - 1);
      else if (c === '[') b++;
      else if (c === ']') b = Math.max(0, b - 1);
      else if (c === ':' && p === 0 && b === 0) { colon = i; break; }
    }
    if (colon >= 0) {
      const left = segment.slice(0, colon);
      const property = left.replace(/\/\*[\s\S]*?\*\//g, '').trim();
      if (property && isSafeCssProperty(property)) {
        const propRel = segment.indexOf(property);
        let valueStartRel = colon + 1;
        while (valueStartRel < segment.length && /\s/.test(segment[valueStartRel])) valueStartRel++;
        let valueEndRel = segment.length;
        while (valueEndRel > valueStartRel && /\s/.test(segment[valueEndRel - 1])) valueEndRel--;
        out.push({
          property,
          segmentStart,
          segmentEnd,
          propertyStart: segmentStart + Math.max(0, propRel),
          valueStart: segmentStart + valueStartRel,
          valueEnd: segmentStart + valueEndRel
        });
      }
    }
  };

  for (let i = 0; i <= body.length; i++) {
    const c = body[i], n = body[i + 1];
    if (i === body.length) { pushSegment(i); break; }
    if (comment) { if (c === '*' && n === '/') { comment = false; i++; } continue; }
    if (!quote && c === '/' && n === '*') { comment = true; i++; continue; }
    if (quote) { if (c === '\\') { i++; continue; } if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'") { quote = c; continue; }
    if (c === '(') paren++;
    else if (c === ')') paren = Math.max(0, paren - 1);
    else if (c === '[') bracket++;
    else if (c === ']') bracket = Math.max(0, bracket - 1);
    else if (c === ';' && paren === 0 && bracket === 0) { pushSegment(i); segmentStart = i + 1; }
  }
  return out;
}

function inferDeclarationIndent(body) {
  const m = body.match(/\n([ \t]+)[-\w]+\s*:/);
  return m ? m[1] : '  ';
}

function scanCssRules(css, start = 0, end = css.length, ancestors = [], out = []) {
  let i = start;
  while (i < end) {
    i = skipCssSpaceComments(css, i, end);
    if (i >= end) break;
    const tokenStart = i;
    const delim = findCssDelimiter(css, i, end);
    if (!delim) break;
    const header = css.slice(tokenStart, delim.index).trim();
    if (!header) { i = delim.index + 1; continue; }
    if (delim.char === ';') { i = delim.index + 1; continue; }
    const close = findMatchingBrace(css, delim.index);
    if (close < 0 || close > end) break;
    const norm = normalizeCssHeader(header);
    if (header.startsWith('@')) {
      if (/^@(media|supports|layer|container|scope|document|starting-style)\b/i.test(header)) {
        scanCssRules(css, delim.index + 1, close, ancestors.concat(norm), out);
      }
    } else {
      out.push({
        selector: norm,
        rawSelector: header,
        ancestors: ancestors.slice(),
        start: tokenStart,
        open: delim.index,
        close,
        bodyStart: delim.index + 1,
        bodyEnd: close
      });
    }
    i = close + 1;
  }
  return out;
}

function findCssRule(css, selector, ancestors = [], ordinal = 0, ignoreAncestors = false) {
  const targetSelector = normalizeSelectorKey(selector);
  const targetAncestors = ancestors.map(normalizeCssHeader);
  const rules = scanCssRules(css);
  let count = 0;
  for (const rule of rules) {
    if (normalizeSelectorKey(rule.selector) !== targetSelector) continue;
    if (!ignoreAncestors && !sameStringArray(rule.ancestors, targetAncestors)) continue;
    if (count === ordinal) return rule;
    count++;
  }
  return null;
}

function findLastCssRule(css, selector, ancestors = [], ignoreAncestors = false) {
  const targetSelector = normalizeSelectorKey(selector);
  const targetAncestors = ancestors.map(normalizeCssHeader);
  const rules = scanCssRules(css);
  let found = null;
  for (const rule of rules) {
    if (normalizeSelectorKey(rule.selector) !== targetSelector) continue;
    if (!ignoreAncestors && !sameStringArray(rule.ancestors, targetAncestors)) continue;
    found = rule;
  }
  return found;
}

function consolidateAdjacentCssRules(css, selector, ancestors = []) {
  const wanted = normalizeSelectorKey(selector);
  const wantedAncestors = ancestors.map(normalizeCssHeader);
  let text = css;
  let changed = true;
  while (changed) {
    changed = false;
    const rules = scanCssRules(text).filter(rule => normalizeSelectorKey(rule.selector) === wanted && sameStringArray(rule.ancestors, wantedAncestors));
    for (let i = 0; i + 1 < rules.length; i++) {
      const first = rules[i], second = rules[i + 1];
      const gap = text.slice(first.close + 1, second.start);
      // Uniquement espaces/retours : aucune règle ou commentaire auteur n'est déplacé.
      if (gap.trim() !== '') continue;
      let mergedBody = text.slice(first.bodyStart, first.bodyEnd);
      const laterBody = text.slice(second.bodyStart, second.bodyEnd);
      for (const decl of scanCssDeclarations(laterBody)) {
        const rawValue = laterBody.slice(decl.valueStart, decl.valueEnd).trim();
        mergedBody = setCssPropertyInBody(mergedBody, decl.property, rawValue).body;
      }
      const firstRule = text.slice(first.start, first.bodyStart) + mergedBody + text.slice(first.bodyEnd, first.close + 1);
      text = text.slice(0, first.start) + firstRule + text.slice(second.close + 1);
      changed = true;
      break;
    }
  }
  return text;
}


function isVwbStructuralSelector(selector) {
  const s = normalizeSelectorKey(selector).replace(/\s+/g, '');
  return /^body(?:>|:|\[|\.|#|$)/i.test(s) || /^html>body(?:>|:|\[|\.|#|$)/i.test(s);
}

function consolidateVwbSelectorRules(css, selector) {
  if (!isVwbStructuralSelector(selector)) return css;
  const wanted = normalizeSelectorKey(selector);
  let text = css;
  while (true) {
    const all = scanCssRules(text).filter(rule => normalizeSelectorKey(rule.selector) === wanted);
    const groups = new Map();
    for (const rule of all) {
      const key = rule.ancestors.map(normalizeCssHeader).join('\u0001');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(rule);
    }
    const group = Array.from(groups.values()).find(rules => rules.length > 1);
    if (!group) break;

    // Une règle structurelle VWB est canonique par fichier + contexte CSS +
    // sélecteur. Les déclarations sont fusionnées dans l'ordre source : la
    // dernière valeur gagne, comme dans la cascade avant consolidation.
    let mergedBody = repairCssRuleBody(text.slice(group[0].bodyStart, group[0].bodyEnd));
    for (let i = 1; i < group.length; i++) {
      const body = repairCssRuleBody(text.slice(group[i].bodyStart, group[i].bodyEnd));
      for (const decl of scanCssDeclarations(body)) {
        const rawValue = body.slice(decl.valueStart, decl.valueEnd).trim();
        mergedBody = setCssPropertyInBody(mergedBody, decl.property, rawValue).body;
      }
    }

    const replacements = [];
    const last = group[group.length - 1];
    replacements.push({ start: last.bodyStart, end: last.bodyEnd, value: mergedBody });
    for (let i = 0; i < group.length - 1; i++) {
      const rule = group[i];
      let start = rule.start, end = rule.close + 1;
      while (end < text.length && (text[end] === ' ' || text[end] === '\t')) end++;
      if (text[end] === '\r') end++;
      if (text[end] === '\n') end++;
      if (text[end] === '\r') end++;
      if (text[end] === '\n') end++;
      replacements.push({ start, end, value: '' });
    }
    replacements.sort((a, b) => b.start - a.start);
    for (const r of replacements) text = text.slice(0, r.start) + r.value + text.slice(r.end);
  }
  return text;
}

function findAtRuleBlock(css, header) {
  const wanted = normalizeCssHeader(header);
  let i = 0;
  while (i < css.length) {
    i = skipCssSpaceComments(css, i, css.length);
    const delim = findCssDelimiter(css, i, css.length);
    if (!delim) return null;
    const raw = css.slice(i, delim.index).trim();
    if (delim.char === '{') {
      const close = findMatchingBrace(css, delim.index);
      if (close < 0) return null;
      if (normalizeCssHeader(raw) === wanted) return { open: delim.index, close, bodyStart: delim.index + 1, bodyEnd: close };
      i = close + 1;
    } else i = delim.index + 1;
  }
  return null;
}

function normalizeCssHeader(value) {
  return String(value).replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\s+/g, ' ').trim();
}

function normalizeSelectorKey(value) {
  // Les sélecteurs générés par VWB peuvent être écrits avec ou sans espaces
  // autour des combinateurs. Pour le moteur source, ces formes sont identiques.
  return normalizeCssHeader(value)
    .replace(/\s*([>+~])\s*/g, '$1')
    .replace(/\s*,\s*/g, ',')
    .replace(/\s*([()])\s*/g, '$1')
    .trim();
}

function sameSelector(a, b) {
  return normalizeSelectorKey(a) === normalizeSelectorKey(b);
}

function sameStringArray(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (normalizeCssHeader(a[i]) !== normalizeCssHeader(b[i])) return false;
  return true;
}

function skipCssSpaceComments(css, i, end) {
  while (i < end) {
    if (/\s/.test(css[i])) { i++; continue; }
    if (css[i] === '/' && css[i + 1] === '*') {
      const c = css.indexOf('*/', i + 2);
      i = c < 0 ? end : c + 2;
      continue;
    }
    break;
  }
  return i;
}

function findCssDelimiter(css, start, end) {
  let quote = null, comment = false, paren = 0, bracket = 0;
  for (let i = start; i < end; i++) {
    const c = css[i], n = css[i + 1];
    if (comment) { if (c === '*' && n === '/') { comment = false; i++; } continue; }
    if (!quote && c === '/' && n === '*') { comment = true; i++; continue; }
    if (quote) { if (c === '\\') { i++; continue; } if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'") { quote = c; continue; }
    if (c === '(') paren++;
    else if (c === ')') paren = Math.max(0, paren - 1);
    else if (c === '[') bracket++;
    else if (c === ']') bracket = Math.max(0, bracket - 1);
    else if (paren === 0 && bracket === 0 && (c === '{' || c === ';')) return { index: i, char: c };
  }
  return null;
}

function findMatchingBrace(text, openIndex) {
  let depth = 0, quote = null, comment = false;
  for (let i = openIndex; i < text.length; i++) {
    const c = text[i], n = text[i + 1];
    if (comment) { if (c === '*' && n === '/') { comment = false; i++; } continue; }
    if (!quote && c === '/' && n === '*') { comment = true; i++; continue; }
    if (quote) { if (c === '\\') { i++; continue; } if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'") { quote = c; continue; }
    if (c === '{') depth++;
    if (c === '}') { depth--; if (depth === 0) return i; }
  }
  return -1;
}

function indentBlock(text, spaces) {
  const pad = ' '.repeat(spaces);
  return String(text).split('\n').map(line => line ? pad + line : line).join('\n');
}

