function mutateCssSource(css, target) {
  const desiredSelector = target.existing ? target.sourceSelector : target.selector;
  const desiredAncestors = target.ancestors || [];
  let rule = null;
  let usedSelector = desiredSelector;

  // V0.5.6 : les sélecteurs structurels générés par VWB (body>...) sont
  // consolidés dans un seul bloc par contexte CSS. On conserve l'emplacement
  // du dernier bloc afin de respecter au mieux l'ordre de cascade final.
  css = consolidateVwbSelectorRules(css, target.selector);
  // Pour les sélecteurs auteur classiques, on garde la consolidation prudente
  // des doublons strictement adjacents.
  css = consolidateAdjacentCssRules(css, target.selector, desiredAncestors);

  if (target.scopedRevert) {
    // Validation défensive : jamais de suppression d'une règle auteur commune.
    if (!isVwbStructuralSelector(target.selector) || !/(?:nth-child|nth-of-type)\(/i.test(target.selector) || target.value !== '') {
      return { error: 'Suppression de surcharge CSS non autorisée.' };
    }
    const exact = findLastCssRule(css, target.selector, desiredAncestors);
    if (!exact) return { error: 'Surcharge CSS VWB introuvable : aucune règle partagée modifiée.' };
    const body = css.slice(exact.bodyStart, exact.bodyEnd);
    if (!scanCssDeclarations(body).some(d => d.property.toLowerCase() === target.property.toLowerCase())) {
      return { error: 'Déclaration CSS VWB introuvable : aucune règle partagée modifiée.' };
    }
    const cleaned = setCssPropertyInBody(body, target.property, '').body;
    const containsComment = /\/\*/.test(cleaned);
    const text = !scanCssDeclarations(cleaned).length && !cleaned.trim() && !containsComment
      ? css.slice(0, exact.start) + css.slice(exact.close + 1)
      : css.slice(0, exact.bodyStart) + cleaned + css.slice(exact.bodyEnd);
    return finalizeCssMutation(text, target.selector, desiredAncestors, target.property, {
      highlightStart: Math.min(exact.start, text.length),
      highlightEnd: Math.min(exact.start + 1, text.length),
      usedSelector: target.selector
    });
  }

  const sourceIsTarget = sameSelector(desiredSelector, target.selector);

  // Si la règle source EST le sélecteur précis de l’élément, l’ordinal a pu
  // changer après consolidation : on reprend directement son dernier bloc exact.
  if (sourceIsTarget) {
    rule = findLastCssRule(css, target.selector, desiredAncestors);
    usedSelector = target.selector;
  }

  // Sinon, respecte la vraie règle auteur qui a fourni la propriété.
  if (!rule && target.existing) rule = findCssRule(css, desiredSelector, desiredAncestors, target.ordinal || 0);
  if (!rule && target.existing) rule = findCssRule(css, desiredSelector, [], target.ordinal || 0, true);

  // Réutilise un bloc exact déjà présent même si la propriété demandée n’y existe
  // pas encore : une sélection = un bloc, pas un nouveau bloc par modification.
  if (!rule) {
    rule = findLastCssRule(css, target.selector, desiredAncestors);
    usedSelector = target.selector;
  }
  if (!rule && desiredAncestors.length) {
    rule = findLastCssRule(css, target.selector, [], true);
    usedSelector = target.selector;
  }

  if (rule) {
    const body = css.slice(rule.bodyStart, rule.bodyEnd);
    const changedBody = setCssPropertyInBody(body, target.property, target.value);
    const text = css.slice(0, rule.bodyStart) + changedBody.body + css.slice(rule.bodyEnd);
    return finalizeCssMutation(text, usedSelector, desiredAncestors, target.property, {
      highlightStart: rule.bodyStart + changedBody.highlightStart,
      highlightEnd: rule.bodyStart + changedBody.highlightEnd,
      usedSelector
    });
  }

  const appended = appendCssRule(css, target.selector, target.property, target.value, desiredAncestors);
  return finalizeCssMutation(appended.text, target.selector, desiredAncestors, target.property, appended);
}

function finalizeCssMutation(text, selector, ancestors, property, fallback = {}) {
  let next = text;
  if (isVwbStructuralSelector(selector)) next = consolidateVwbSelectorRules(next, selector);
  const syntax = validateCssTextBasic(next);
  if (!syntax.ok) {
    return { ...fallback, text, error: `VWB a annulé l’écriture : ${syntax.error}` };
  }
  const finalRule = findLastCssRule(next, selector, ancestors || []) || findLastCssRule(next, selector, [], true);
  if (finalRule) {
    const body = next.slice(finalRule.bodyStart, finalRule.bodyEnd);
    const decls = scanCssDeclarations(body);
    const decl = decls.find(d => d.property.toLowerCase() === String(property || '').toLowerCase());
    if (decl) {
      return {
        text: next,
        highlightStart: finalRule.bodyStart + decl.propertyStart,
        highlightEnd: finalRule.bodyStart + decl.propertyStart + decl.property.length,
        usedSelector: selector
      };
    }
  }
  return { ...fallback, text: next, usedSelector: fallback.usedSelector || selector };
}


function mutateCssSourceBatch(css, targetBase, changes) {
  let text = consolidateVwbSelectorRules(css, targetBase.selector);
  let last = { text, highlightStart: 0, highlightEnd: 1, usedSelector: targetBase.selector };
  for (const change of changes) {
    last = mutateCssSource(text, {
      ...targetBase,
      property: change.property,
      value: change.value
    });
    if (last.error) return last;
    text = last.text;
  }
  // Une dernière passe garantit qu'un ancien doublon VWB et le bloc modifié
  // finissent bien ensemble après une modification groupée.
  text = consolidateVwbSelectorRules(text, targetBase.selector);
  const finalRule = findLastCssRule(text, targetBase.selector, targetBase.ancestors || [])
    || findLastCssRule(text, targetBase.selector, [], true);
  if (finalRule) {
    const lastProp = changes[changes.length - 1] && changes[changes.length - 1].property;
    const body = text.slice(finalRule.bodyStart, finalRule.bodyEnd);
    const decl = scanCssDeclarations(body).find(d => d.property.toLowerCase() === String(lastProp || '').toLowerCase());
    if (decl) {
      last.highlightStart = finalRule.bodyStart + decl.propertyStart;
      last.highlightEnd = last.highlightStart + decl.property.length;
    }
  }
  return { ...last, text };
}

function appendCssRule(css, selector, property, value, ancestors) {
  const declaration = value ? `  ${property}: ${value};` : `  /* ${property} supprimé */`;
  const ruleText = `${selector} {\n${declaration}\n}`;
  const mediaHeader = (ancestors || []).find(h => /^@media\b/i.test(h));

  if (mediaHeader) {
    const block = findAtRuleBlock(css, mediaHeader);
    if (block) {
      const insertAt = block.bodyEnd;
      const inserted = `\n${indentBlock(ruleText, 2)}\n`;
      const text = css.slice(0, insertAt) + inserted + css.slice(insertAt);
      const propAt = insertAt + inserted.indexOf(property);
      return { text, highlightStart: propAt, highlightEnd: propAt + property.length, usedSelector: selector };
    }
    const addition = `\n\n${mediaHeader} {\n${indentBlock(ruleText, 2)}\n}\n`;
    const base = css.trimEnd();
    const text = base + addition;
    const propAt = base.length + addition.indexOf(property);
    return { text, highlightStart: propAt, highlightEnd: propAt + property.length, usedSelector: selector };
  }

  const addition = `\n\n${ruleText}\n`;
  const base = css.trimEnd();
  const text = base + addition;
  const propAt = base.length + addition.indexOf(property);
  return { text, highlightStart: propAt, highlightEnd: propAt + property.length, usedSelector: selector };
}

function repairCssRuleBody(body) {
  const input = String(body || '');
  let out = '';
  let quote = null, comment = false, paren = 0, bracket = 0, sawColon = false;
  for (let i = 0; i < input.length; i++) {
    const c = input[i], n = input[i + 1];
    if (comment) {
      out += c;
      if (c === '*' && n === '/') { out += n; i++; comment = false; }
      continue;
    }
    if (!quote && c === '/' && n === '*') { out += c + n; i++; comment = true; continue; }
    if (quote) {
      out += c;
      if (c === '\\') { if (i + 1 < input.length) out += input[++i]; continue; }
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") { quote = c; out += c; continue; }
    if (c === '(') { paren++; out += c; continue; }
    if (c === ')') { paren = Math.max(0, paren - 1); out += c; continue; }
    if (c === '[') { bracket++; out += c; continue; }
    if (c === ']') { bracket = Math.max(0, bracket - 1); out += c; continue; }
    if (paren === 0 && bracket === 0) {
      if (c === ';') { sawColon = false; out += c; continue; }
      if (c === ':' && !sawColon) { sawColon = true; out += c; continue; }
      if (sawColon && /\s/.test(c)) {
        let j = i;
        while (j < input.length && /\s/.test(input[j])) j++;
        const m = /^([A-Za-z_-][\w-]*)\s*:/.exec(input.slice(j));
        if (m && isSafeCssProperty(m[1])) {
          let k = out.length - 1;
          while (k >= 0 && /\s/.test(out[k])) k--;
          if (k >= 0 && out[k] !== ';') out += ';';
          sawColon = false;
        }
      }
    }
    out += c;
  }
  // La dernière déclaration d'un bloc peut légalement omettre « ; », mais dès
  // que VWB va écrire dans ce bloc on la normalise pour qu'une insertion suivante
  // ne puisse jamais produire « color: #333 position: relative ».
  if (sawColon) {
    const trailing = out.match(/\s*$/)?.[0] || '';
    const core = out.slice(0, out.length - trailing.length);
    if (core && !core.trimEnd().endsWith(';')) return core + ';' + trailing;
  }
  return out;
}

function validateCssTextBasic(css) {
  let quote = null, comment = false, depth = 0;
  for (let i = 0; i < css.length; i++) {
    const c = css[i], n = css[i + 1];
    if (comment) { if (c === '*' && n === '/') { comment = false; i++; } continue; }
    if (!quote && c === '/' && n === '*') { comment = true; i++; continue; }
    if (quote) { if (c === '\\') { i++; continue; } if (c === quote) quote = null; continue; }
    if (c === '"' || c === "'") { quote = c; continue; }
    if (c === '{') depth++;
    else if (c === '}') { depth--; if (depth < 0) return { ok: false, error: 'Accolade fermante inattendue.' }; }
  }
  if (comment) return { ok: false, error: 'Commentaire CSS non fermé.' };
  if (quote) return { ok: false, error: 'Chaîne CSS non fermée.' };
  if (depth !== 0) return { ok: false, error: 'Accolades CSS déséquilibrées.' };
  return { ok: true };
}

function setCssPropertyInBody(body, property, value) {
  body = repairCssRuleBody(body);
  const decls = scanCssDeclarations(body);
  const match = decls.find(d => d.property.toLowerCase() === property.toLowerCase());

  if (match) {
    if (!value) {
      let start = match.segmentStart;
      let end = match.segmentEnd;
      while (start > 0 && /[ \t]/.test(body[start - 1])) start--;
      if (body[end] === ';') end++;
      if (body[end] === '\r') end++;
      if (body[end] === '\n') end++;
      const next = body.slice(0, start) + body.slice(end);
      return { body: next, highlightStart: Math.max(0, start - 1), highlightEnd: Math.max(1, start) };
    }
    // Une déclaration CSS reste toujours terminée par « ; » après une édition VWB.
    // C'est particulièrement important quand la déclaration d'origine était la dernière
    // du bloc et n'avait pas de point-virgule explicite.
    const hasSemicolon = body[match.segmentEnd] === ';';
    const next = body.slice(0, match.valueStart) + value + (hasSemicolon ? '' : ';') + body.slice(match.valueEnd);
    return { body: next, highlightStart: match.propertyStart, highlightEnd: match.propertyStart + property.length };
  }

  if (!value) return { body, highlightStart: 0, highlightEnd: 1 };
  const indent = inferDeclarationIndent(body);
  // Insère avant les espaces/retours qui précèdent la accolade fermante afin de
  // conserver l'indentation du bloc, y compris dans @media/@supports imbriqués.
  const trailingMatch = body.match(/\s*$/);
  const trailing = trailingMatch ? trailingMatch[0] : '';
  const coreEnd = body.length - trailing.length;
  const core = body.slice(0, coreEnd);
  const prefix = core.trim().length ? (core.endsWith('\n') ? '' : '\n') : '\n';
  const suffix = trailing.includes('\n') ? trailing : `\n${trailing}`;
  const declaration = `${indent}${property}: ${value};`;
  const next = core + prefix + declaration + suffix;
  const start = core.length + prefix.length;
  return { body: next, highlightStart: start, highlightEnd: start + property.length };
}

