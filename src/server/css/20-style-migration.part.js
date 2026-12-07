function scanHtmlStylesheetLinks(html) {
  const out = [];
  const re = /<link\b[^>]*>/gi;
  let m;
  while ((m = re.exec(html))) {
    const tag = m[0];
    const rel = String(getAttributeValue(tag, 'rel') || '').toLowerCase();
    const href = String(getAttributeValue(tag, 'href') || '').trim();
    if (!href || !rel.split(/\s+/).includes('stylesheet')) continue;
    out.push({ start: m.index, end: m.index + tag.length, tag, href });
  }
  return out;
}

function isLegacyGeneratedCssHref(href) {
  try {
    const clean = String(href || '').split('#')[0].split('?')[0].replace(/\\/g, '/');
    return /(^|\/)visual-builder\.css$/i.test(clean);
  } catch {
    return false;
  }
}

function resolveHtmlStylesheetPath(href) {
  if (!href || !entryHtml || !rootDir) return null;
  const raw = String(href).trim();
  if (/^(?:https?:|data:|blob:|\/\/)/i.test(raw)) return null;
  const clean = decodeURIComponent(raw.split('#')[0].split('?')[0]);
  const candidate = clean.startsWith('/')
    ? path.resolve(rootDir, clean.replace(/^\/+/, ''))
    : path.resolve(path.dirname(entryHtml), clean);
  if (!isInside(rootDir, candidate) || path.extname(candidate).toLowerCase() !== '.css') return null;
  return candidate;
}

async function chooseRealCssMigrationTarget(links, legacyLink) {
  const authored = links
    .filter(link => !isLegacyGeneratedCssHref(link.href))
    .map(link => ({ ...link, filePath: resolveHtmlStylesheetPath(link.href) }))
    .filter(link => !!link.filePath && !isProbablyVendorStylesheet(link.filePath));

  if (authored.length) {
    const before = authored.filter(link => link.start < legacyLink.start);
    if (before.length) return before[before.length - 1].filePath;
    return authored[0].filePath;
  }

  // Secours : on cherche un CSS du workspace uniquement quand il ressemble clairement
  // à une feuille principale du projet, pour ne pas écrire dans un fichier sans rapport.
  try {
    const uris = await vscode.workspace.findFiles('**/*.css', '**/{node_modules,.git,dist,build,out,coverage}/**', 80);
    const candidates = uris
      .map(uri => uri.fsPath)
      .filter(filePath => isInside(rootDir, filePath))
      .filter(filePath => !isLegacyGeneratedCssHref(filePath))
      .filter(filePath => !isProbablyVendorStylesheet(filePath))
      .map(filePath => ({ filePath, score: scoreCssMigrationTarget(filePath) }))
      .sort((a, b) => b.score - a.score);
    if (!candidates.length) return null;
    if (candidates.length === 1 || candidates[0].score >= candidates[1].score + 20 || candidates[0].score >= 120) return candidates[0].filePath;
  } catch {}
  return null;
}

function scoreCssMigrationTarget(filePath) {
  const base = path.basename(filePath).toLowerCase();
  let score = 0;
  if (path.dirname(filePath) === path.dirname(entryHtml)) score += 100;
  if (/^(style|styles)\.css$/.test(base)) score += 80;
  else if (/^(main|index|app|site)\.css$/.test(base)) score += 60;
  if (/[\\/]css[\\/]/i.test(filePath)) score += 20;
  return score;
}

function isProbablyVendorStylesheet(filePath) {
  const base = path.basename(String(filePath)).toLowerCase();
  return /(?:vendor|bootstrap|tailwind|normalize|reset|foundation|bulma|material|\.min)\.?.*\.css$/.test(base)
    || /(?:vendor|node_modules|dist)[\\/]/i.test(String(filePath));
}

function expandHtmlTagRemoval(text, start, end) {
  let s = start, e = end;
  while (s > 0 && (text[s - 1] === ' ' || text[s - 1] === '\t')) s--;
  if (s > 0 && text[s - 1] === '\n') {
    s--;
    if (s > 0 && text[s - 1] === '\r') s--;
  } else {
    while (e < text.length && (text[e] === ' ' || text[e] === '\t')) e++;
    if (text[e] === '\r') e++;
    if (text[e] === '\n') e++;
  }
  return { start: s, end: e };
}

function resolveCssHref(href) {
  if (!href || !rootDir) return null;
  try {
    const u = new URL(String(href), `http://127.0.0.1:${serverPort || 0}`);
    if (u.hostname !== '127.0.0.1' && u.hostname !== 'localhost') return null;
    const relative = decodeURIComponent(u.pathname.replace(/^\/+/, ''));
    const candidate = path.resolve(rootDir, relative);
    if (!isInside(rootDir, candidate) || path.extname(candidate).toLowerCase() !== '.css') return null;
    return candidate;
  } catch {
    return null;
  }
}

