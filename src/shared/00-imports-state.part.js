const vscode = require('vscode');
const http = require('http');
const path = require('path');
const fs = require('fs');
const dns = require('dns');
const crypto = require('crypto');
const { URL } = require('url');

// Modules isolés progressivement : source HTML, styles et interactions client.
const { annotateHtml, scanHtml, findTagEnd } = require('./src/server/html-scanner');
const OVERLAY_CSS = fs.readFileSync(path.join(__dirname, 'src/client/overlay.css'), 'utf8');
const VERSION_EASTER_EGG_SOURCE = fs.readFileSync(path.join(__dirname, 'src/client/version-easter-egg.js'), 'utf8');

// État de compatibilité : le moteur historique travaille encore avec ces variables,
// mais v0.5.8 les charge/sauvegarde dans une session indépendante par aperçu.
let serverPort;
let activePreviewRequestToken = '';
let rootDir;
let entryHtml;
let changeVersion = 1;
let suppressWorkspaceReloadUntil = 0;
// Un Ctrl+Z manuel juste après une modification VWB ne doit pas être ignoré
// pendant la fenêtre de suppression des notifications de sauvegarde.
const activeVwbWrites = new Set();
const recentVwbWrites = new Map();
function isOwnWorkspaceEvent(document) {
  const filePath=path.resolve(document.uri.fsPath);
  if (activeVwbWrites.has(filePath)) return true;
  const recent=recentVwbWrites.get(filePath);
  return !!(recent && Date.now()<=recent.until && document.getText()===recent.text);
}
let disposables = [];
let decorationType;
let history = [];
let historyIndex = -1;
let lastChange = null;
let lastWorkspaceChange = null;
let decorationByFile = new Map();
// History is deliberately limited to the live preview session.
function persistSavedHistory(_session){}

const previewSessions = new Map();
let activeSessionId = null;
let sessionSequence = 0;
let sessionQueue = Promise.resolve();
let extensionContext = null;

