const previewPreferenceKeys=new Set(['__vwb_panel_width_v1','__vwb_drawer_height','__vwb_ui_opacity_v1','__vwb_ui_opacity_profile_v1','__vwb_ui_opacity_hover_v1','__vwb_fab_pos','__vwb_panel_hidden_v1','__vwb_collapsed','__vwb_url_side_position_v1','__vwb_zoom_side_position_v1','__vwb_dock_layout_preference_v1','__vwb_url_width_v2','__vwb_url_top_width_v1','__vwb_url_dock_compact_v1','__vwb_page_zoom_v1','__vwb_page_zoom_compact_v1','__vwb_edit_mode','__vwb_php_inspect','__vwb_tab','__vwb_accent_v1','__vwb_radius_v1']);
function preferenceValue(key,value){
  if(typeof value!=='string'||value.length>120)return false;
  if(key==='__vwb_accent_v1')return ['blue','violet','green','orange','pink','neutral'].includes(value);
  if(key==='__vwb_dock_layout_preference_v1')return ['1','2','3'].includes(value);
  if(key==='__vwb_radius_v1')return ['6','10','14','20'].includes(value);
  if(key==='__vwb_tab')return ['Essentiel','Position','Espacement','Flex','Grid','Texte','Fond','Effets','Bordure','Transform','Listes/Table','Interaction','HTML','Avancé','Modifs','Favoris'].includes(value);
  if(key.endsWith('_position_v1'))return ['bottom','top','top-left','top-right'].includes(value);
  if(key==='__vwb_fab_pos'){try{const p=JSON.parse(value);return p&&[p.left,p.top].every(n=>Number.isFinite(n)&&n>=0&&n<=16384);}catch(_){return false;}}
  if(key==='__vwb_ui_opacity_profile_v1'){try{const p=JSON.parse(value);return p&&['common','separate'].includes(p.mode)&&['common','panel','url','zoom'].every(k=>Number.isInteger(p[k])&&p[k]>=10&&p[k]<=100)&&typeof p.initialized==='boolean'&&Object.keys(p).length===6;}catch(_){return false;}}
  if(['__vwb_panel_width_v1','__vwb_drawer_height','__vwb_ui_opacity_v1','__vwb_url_width_v2','__vwb_url_top_width_v1','__vwb_page_zoom_v1'].includes(key))return /^\d+(?:\.\d+)?$/.test(value)&&Number(value)<=16384;
  return value==='0'||value==='1';
}
function previewPreferenceKey(entry){return 'visualWebBuilderDev.previewPreferences.v1:'+previewFileKey(entry);}
function safePreviewPreferences(raw){const out={};for(const key of previewPreferenceKeys)if(preferenceValue(key,raw?.[key]))out[key]=raw[key];return out;}
function readPreviewPreferences(session){return safePreviewPreferences(extensionContext?.workspaceState?.get(previewPreferenceKey(session.entryHtml),{}));}
async function savePreviewPreferences(session,patch){
  if(!session||session.disposed||!patch||typeof patch!=='object')return {};
  const next={...(session.preferences||readPreviewPreferences(session))};
  for(const key of previewPreferenceKeys)if(Object.prototype.hasOwnProperty.call(patch,key)){if(patch[key]===null)delete next[key];else if(preferenceValue(key,patch[key]))next[key]=patch[key];}
  session.preferences=next;
  await extensionContext?.workspaceState?.update(previewPreferenceKey(session.entryHtml),next);
  return next;
}
function getGlobalUiState() {
  const raw = extensionContext?.globalState?.get('visualWebBuilderDev.globalUiState', {}) || {};
  const state = {};
  const drawerHeight = Number(raw.drawerHeight);
  if (Number.isFinite(drawerHeight)) state.drawerHeight = Math.max(86, Math.min(1400, drawerHeight));
  const pos = raw.noticePosition;
  if (pos && typeof pos === 'object') {
    const left = Number(pos.left), top = Number(pos.top);
    const viewportWidth = Number(pos.viewportWidth), viewportHeight = Number(pos.viewportHeight);
    if (Number.isFinite(left) && Number.isFinite(top)) {
      state.noticePosition = {
        left,
        top,
        viewportWidth: Number.isFinite(viewportWidth) && viewportWidth > 0 ? viewportWidth : undefined,
        viewportHeight: Number.isFinite(viewportHeight) && viewportHeight > 0 ? viewportHeight : undefined
      };
    }
  }
  // Ordre global des onglets CSS : identique dans toutes les prévisualisations.
  if (Array.isArray(raw.categoryOrder)) {
    const order = raw.categoryOrder.filter((name, i, arr) =>
      typeof name === 'string' && name.length <= 48 && arr.indexOf(name) === i
    ).slice(0, 32);
    if (order.length) state.categoryOrder = order;
  }
  // DEV.28 : liste ordonnée de propriétés favorites, jamais les valeurs CSS de la page.
  if (Array.isArray(raw.cssFavorites)) {
    state.cssFavorites = raw.cssFavorites.filter((prop, i, arr) =>
      typeof prop === 'string' && /^(?:[a-z][a-z0-9-]*|--[a-z0-9-]+)$/.test(prop) && prop.length <= 80 && arr.indexOf(prop) === i
    ).slice(0, 256);
  }
  return state;
}

async function updateGlobalUiState(patch) {
  if (!extensionContext?.globalState || !patch || typeof patch !== 'object') return getGlobalUiState();
  const next = { ...getGlobalUiState() };
  if (Object.prototype.hasOwnProperty.call(patch, 'drawerHeight')) {
    const h = Number(patch.drawerHeight);
    if (Number.isFinite(h)) next.drawerHeight = Math.max(86, Math.min(1400, h));
  }
  if (Object.prototype.hasOwnProperty.call(patch, 'noticePosition')) {
    const pos = patch.noticePosition;
    if (pos === null) delete next.noticePosition;
    else if (pos && typeof pos === 'object') {
      const left = Number(pos.left), top = Number(pos.top);
      const viewportWidth = Number(pos.viewportWidth), viewportHeight = Number(pos.viewportHeight);
      if (Number.isFinite(left) && Number.isFinite(top)) {
        next.noticePosition = {
          left,
          top,
          viewportWidth: Number.isFinite(viewportWidth) && viewportWidth > 0 ? viewportWidth : undefined,
          viewportHeight: Number.isFinite(viewportHeight) && viewportHeight > 0 ? viewportHeight : undefined
        };
      }
    }
  }
  if (Object.prototype.hasOwnProperty.call(patch, 'categoryOrder')) {
    if (Array.isArray(patch.categoryOrder)) {
      const order = patch.categoryOrder.filter((name, i, arr) =>
        typeof name === 'string' && name.length <= 48 && arr.indexOf(name) === i
      ).slice(0, 32);
      if (order.length) next.categoryOrder = order;
    }
  }
  if (Object.prototype.hasOwnProperty.call(patch, 'cssFavorites') && Array.isArray(patch.cssFavorites)) {
    next.cssFavorites = patch.cssFavorites.filter((prop, i, arr) =>
      typeof prop === 'string' && /^(?:[a-z][a-z0-9-]*|--[a-z0-9-]+)$/.test(prop) && prop.length <= 80 && arr.indexOf(prop) === i
    ).slice(0, 256);
  }
  await extensionContext.globalState.update('visualWebBuilderDev.globalUiState', next);
  return getGlobalUiState();
}

// 20 valeurs autorisées par chaque liste déroulante (50, 100, ..., 1000 ms).
function cssCategoryTiming(value) {
  const ms = Number(value);
  return Number.isInteger(ms) && ms >= 50 && ms <= 1000 && ms % 50 === 0 ? ms : 400;
}

function getVwbConfiguration() {
  const config = vscode.workspace.getConfiguration('visualWebBuilderDev');
  return {
    openPreviewBeside: config.get('openPreviewBeside', false),
    appearanceAccent: config.get('appearanceAccent','blue'),
    appearanceRadius: config.get('appearanceRadius',14),
    panelWidth: config.get('panelWidth', 1480),
    panelHeight: config.get('panelHeight', 400),
    panelOpacity: config.get('panelOpacity', 0.96),
    showHints: config.get('showHints', true),
    clearDevToolsConsoleOnReload: config.get('clearDevToolsConsoleOnReload', true),
    showSourceBadge: config.get('showSourceBadge', true),
    enableWheelAdjust: config.get('enableWheelAdjust', true),
    tooltipDelay: config.get('tooltipDelay', 180),
    cssCategoryHoldDelay: cssCategoryTiming(config.get('cssCategoryHoldDelay', 400)),
    cssCategoryArmDuration: cssCategoryTiming(config.get('cssCategoryArmDuration', 400)),
    rememberPanelSize: config.get('rememberPanelSize', true),
    textEditOnDoubleClick: config.get('textEditOnDoubleClick', true),
    highlightSourceChanges: config.get('highlightSourceChanges', true)
  };
}

function clientConfiguration() {
  const c = getVwbConfiguration();
  return {
    extensionVersion: require('./package.json').version,
    appearanceAccent:c.appearanceAccent,
    appearanceRadius:c.appearanceRadius,
    panelWidth: Number(c.panelWidth) || 1480,
    panelHeight: Number(c.panelHeight) || 400,
    panelOpacity: Math.max(0.6, Math.min(1, Number(c.panelOpacity) || 0.96)),
    showHints: !!c.showHints,
    showSourceBadge: !!c.showSourceBadge,
    enableWheelAdjust: !!c.enableWheelAdjust,
    tooltipDelay: Math.max(0, Number(c.tooltipDelay) || 0),
    cssCategoryHoldDelay: c.cssCategoryHoldDelay,
    cssCategoryArmDuration: c.cssCategoryArmDuration,
    rememberPanelSize: !!c.rememberPanelSize,
    textEditOnDoubleClick: !!c.textEditOnDoubleClick,
    globalUiState: getGlobalUiState()
  };
}

function openSettingsPanel(context) {
  const panel = vscode.window.createWebviewPanel(
    'visualWebBuilderDev.settings',
    'Visual Web Builder · Réglages',
    vscode.ViewColumn.Active,
    { enableScripts: true, retainContextWhenHidden: true, localResourceRoots: [] }
  );
  const cfg = getVwbConfiguration();
  const nonce = crypto.randomBytes(16).toString('base64');
  const categoryTimingOptions = selected => Array.from({ length: 20 }, (_, i) => (i + 1) * 50)
    .map(ms => `<option value="${ms}"${ms === selected ? ' selected' : ''}>${ms} ms</option>`).join('');
  panel.webview.html = `<!DOCTYPE html><html lang="fr"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}';">
<style>
:root{color-scheme:light dark}*{box-sizing:border-box}body{font:13px/1.45 var(--vscode-font-family);color:var(--vscode-foreground);background:var(--vscode-editor-background);margin:0;padding:20px}.wrap{max-width:820px;margin:auto}.head{display:flex;align-items:flex-start;justify-content:space-between;gap:20px;margin-bottom:18px}.head h1{font-size:20px;margin:0 0 4px}.muted{color:var(--vscode-descriptionForeground)}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.card{border:1px solid var(--vscode-widget-border);background:var(--vscode-sideBar-background);border-radius:10px;padding:13px}.card.wide{grid-column:1/-1}.card .row>input[type=checkbox]{width:18px!important;height:18px!important;min-width:18px;min-height:18px;flex-shrink:0;accent-color:var(--vscode-focusBorder)}.row{display:flex;align-items:center;justify-content:space-between;gap:16px}.row+.row{margin-top:11px;padding-top:11px;border-top:1px solid color-mix(in srgb,var(--vscode-widget-border) 70%,transparent)}label{display:block;font-weight:600}.desc{font-size:11px;color:var(--vscode-descriptionForeground);margin-top:2px}input[type=number]{width:116px}input[type=range]{width:180px}input,select,button{font:inherit;color:var(--vscode-input-foreground);background:var(--vscode-input-background);border:1px solid var(--vscode-input-border);border-radius:5px;padding:5px 7px}button{cursor:pointer;background:var(--vscode-button-background);color:var(--vscode-button-foreground);border-color:transparent}.toggle{box-sizing:border-box!important;padding:0!important;width:18px!important;height:18px!important;min-width:18px!important;min-height:18px!important;max-width:18px!important;max-height:18px!important;appearance:auto!important;flex:0 0 18px}.foot{display:flex;justify-content:flex-end;gap:8px;margin-top:16px}.value{min-width:42px;text-align:right;color:var(--vscode-descriptionForeground)}@media(max-width:650px){.grid{grid-template-columns:1fr}.card.wide{grid-column:auto}}
</style></head><body><div class="wrap"><div class="head"><div><h1>Visual Web Builder</h1><div class="muted">Réglages de l’éditeur visuel. Les changements sont appliqués au workspace et rechargent l’aperçu actif.</div></div></div>
<div class="grid">
<div class="card"><div class="row"><div><label>Ouvrir l’aperçu à droite</label><div class="desc">Désactivé par défaut : VWB s’ouvre comme un onglet du groupe actuel, sans créer automatiquement un second groupe. Activez cette option uniquement si vous souhaitez le code et l’aperçu côte à côte.</div></div><input class="toggle" data-key="openPreviewBeside" type="checkbox" ${cfg.openPreviewBeside?'checked':''}></div><div class="row"><div><label>Badge source</label><div class="desc">Affiche le fichier et la ligne dernièrement modifiés dans le tooltip de Source.</div></div><input class="toggle" data-key="showSourceBadge" type="checkbox" ${cfg.showSourceBadge?'checked':''}></div></div>
<div class="card"><div class="row"><div><label>Effacer la console Chromium au rechargement</label><div class="desc">Nettoie les anciens logs de l’iframe VWB lors de ses rechargements, sans changer le réglage Preserve log du navigateur.</div></div><input class="toggle" data-key="clearDevToolsConsoleOnReload" type="checkbox" ${cfg.clearDevToolsConsoleOnReload?'checked':''}></div></div>
<div class="card"><div class="row"><div><label>Descriptions sous les champs</label><div class="desc">Les descriptions tronquées s’ouvrent en infobulle intelligente.</div></div><input class="toggle" data-key="showHints" type="checkbox" ${cfg.showHints?'checked':''}></div><div class="row"><div><label>Roulette sur les nombres</label><div class="desc">Permet d’incrémenter/décrémenter un champ numérique à la roulette.</div></div><input class="toggle" data-key="enableWheelAdjust" type="checkbox" ${cfg.enableWheelAdjust?'checked':''}></div></div>
<div class="card"><div class="row"><div><label>Largeur du menu</label><div class="desc">Largeur maximale de la barre flottante.</div></div><input data-key="panelWidth" type="number" min="560" max="3200" step="20" value="${cfg.panelWidth}"></div><div class="row"><div><label>Hauteur du tiroir</label><div class="desc">Hauteur initiale. Le bord supérieur reste redimensionnable à la souris.</div></div><input data-key="panelHeight" type="number" min="120" max="900" step="10" value="${cfg.panelHeight}"></div></div>
<div class="card"><div class="row"><div><label>Opacité du menu</label><div class="desc">Transparence de l’interface VWB.</div></div><div style="display:flex;align-items:center;gap:8px"><input data-key="panelOpacity" type="range" min="0.6" max="1" step="0.01" value="${cfg.panelOpacity}"><span class="value" id="opacityValue">${Math.round(cfg.panelOpacity*100)}%</span></div></div><div class="row"><div><label>Mémoriser la taille</label><div class="desc">Conserve globalement la hauteur redimensionnée, y compris entre les pages et les projets.</div></div><input class="toggle" data-key="rememberPanelSize" type="checkbox" ${cfg.rememberPanelSize?'checked':''}></div></div>
<div class="card"><div class="row"><div><label>Délai des infobulles</label><div class="desc">Temps avant l’affichage d’une description tronquée.</div></div><input data-key="tooltipDelay" type="number" min="0" max="1500" step="25" value="${cfg.tooltipDelay}"></div><div class="row"><div><label>Double-clic = édition texte</label><div class="desc">Double-cliquer un texte active directement l’éditeur WYSIWYG.</div></div><input class="toggle" data-key="textEditOnDoubleClick" type="checkbox" ${cfg.textEditOnDoubleClick?'checked':''}></div></div>
<div class="card wide"><b>Réorganisation des catégories CSS</b><div class="desc" style="margin:5px 0 10px">Personnalise indépendamment les deux phases du clic gauche maintenu. 20 choix de 50 à 1 000 ms, par pas de 50 ms. Par défaut : 400 + 400 ms.</div>
<div class="row"><div><label for="cssCategoryHoldDelay">Attente de sécurité</label><div class="desc">Temps de maintien avant le début de l’animation bleue.</div></div><select id="cssCategoryHoldDelay" data-key="cssCategoryHoldDelay" aria-label="Attente de sécurité pour les catégories CSS">${categoryTimingOptions(cfg.cssCategoryHoldDelay)}</select></div>
<div class="row"><div><label for="cssCategoryArmDuration">Animation circulaire</label><div class="desc">Durée du contour bleu et de la lueur, avant que le déplacement soit autorisé.</div></div><select id="cssCategoryArmDuration" data-key="cssCategoryArmDuration" aria-label="Durée de l’animation circulaire des catégories CSS">${categoryTimingOptions(cfg.cssCategoryArmDuration)}</select></div>
<div class="desc" style="margin-top:11px">Les nouveaux délais sont appliqués à l’aperçu VWB après la mise à jour des réglages.</div></div>
<div class="card"><div class="row"><div><label>Surligner le code modifié</label><div class="desc">Marque dans VS Code la dernière zone modifiée depuis VWB.</div></div><input class="toggle" data-key="highlightSourceChanges" type="checkbox" ${cfg.highlightSourceChanges?'checked':''}></div></div>
<div class="card wide"><b>Raccourcis clavier VWB</b><div class="desc" style="margin:5px 0 10px">Raccourcis par défaut. Cliquez sur Modifier pour voir le raccourci réellement configuré et le changer dans l’éditeur natif de VS Code.</div><div id="vwb-shortcut-list"></div></div>
<div class="card wide"><b>Édition des fichiers</b><div class="desc" style="margin-top:5px">VWB ne crée pas de feuille CSS de secours. Il modifie les fichiers CSS/HTML réellement chargés par la page, réutilise les règles existantes quand c’est possible et trace les changements dans l’onglet Modifs.</div></div>
</div><div class="foot"><button id="reset">Valeurs par défaut</button></div></div>
<script nonce="${nonce}">const vscode=acquireVsCodeApi();const els=[...document.querySelectorAll('[data-key]')];function send(el){let v=el.type==='checkbox'?el.checked:(el.type==='number'||el.type==='range'||el.tagName==='SELECT'?Number(el.value):el.value);vscode.postMessage({type:'set',key:el.dataset.key,value:v});if(el.dataset.key==='panelOpacity')document.getElementById('opacityValue').textContent=Math.round(Number(el.value)*100)+'%';}els.forEach(el=>{el.addEventListener('change',()=>send(el));if(el.type==='range')el.addEventListener('input',()=>{document.getElementById('opacityValue').textContent=Math.round(Number(el.value)*100)+'%';});});document.getElementById('reset').onclick=()=>vscode.postMessage({type:'reset'});const shortcuts=[['Ouvrir VWB','Cmd + Option + B','visualWebBuilderDev.openPreview'],['DevTools Chromium','Cmd + Option + Maj + D','visualWebBuilderDev.openNativeDevTools'],['Recharger la page','Cmd + R','VWB : rechargement dans l’aperçu'],['Annuler','Cmd + Z','VWB : annuler'],['Rétablir','Cmd + Maj + Z','VWB : rétablir']];const shortcutHost=document.getElementById('vwb-shortcut-list');shortcuts.forEach(([name,key,id])=>{const line=document.createElement('div');line.className='row';line.style.cssText='gap:12px;min-height:38px';const label=document.createElement('span');label.textContent=name;label.style.flex='1';const code=document.createElement('code');code.textContent=key;code.style.color='var(--vscode-descriptionForeground)';const b=document.createElement('button');b.textContent='Modifier';b.title='Ouvrir les raccourcis clavier VS Code';b.onclick=()=>vscode.postMessage({type:'keybinding',query:id});line.append(label,code,b);shortcutHost.appendChild(line)});</script></body></html>`;

  panel.webview.onDidReceiveMessage(async message => {
    if (!message || typeof message !== 'object') return;
    if (message.command === 'openNativeDevTools') {
      // Le panneau Réglages n'appartient à aucune session d'aperçu.
      // Ne pas référencer un objet « session » inexistant ici.
      await openNativeDevTools();
      return;
    }
    if(message.type === 'keybinding' && typeof message.query === 'string') {
      const allowed=['visualWebBuilderDev.openPreview','visualWebBuilderDev.openNativeDevTools','VWB : rechargement dans l’aperçu','VWB : annuler','VWB : rétablir'];
      if(allowed.includes(message.query))await vscode.commands.executeCommand('workbench.action.openGlobalKeybindings',message.query);
      return;
    }
    const config = vscode.workspace.getConfiguration('visualWebBuilderDev');
    if (message.type === 'set' && typeof message.key === 'string') {
      const allowed = new Set(['openPreviewBeside','panelWidth','panelHeight','panelOpacity','showHints','clearDevToolsConsoleOnReload','showSourceBadge','enableWheelAdjust','tooltipDelay','cssCategoryHoldDelay','cssCategoryArmDuration','rememberPanelSize','textEditOnDoubleClick','highlightSourceChanges']);
      if (!allowed.has(message.key)) return;
      if (message.key === 'cssCategoryHoldDelay' || message.key === 'cssCategoryArmDuration') {
        if (!Number.isInteger(message.value) || message.value < 50 || message.value > 1000 || message.value % 50 !== 0) return;
      }
      await config.update(message.key, message.value, vscode.ConfigurationTarget.Workspace);
      if (message.key === 'highlightSourceChanges' && message.value === false) {
        decorationByFile.clear();
        refreshDecorations();
      }
      if (message.key === 'cssCategoryHoldDelay' || message.key === 'cssCategoryArmDuration') {
        // Déclenche une actualisation SSE de chaque aperçu, sans effacer son historique.
        bumpAllPreviewVersions(false);
      } else changeVersion++;
      return;
    }
    if (message.type === 'reset') {
      for (const key of ['openPreviewBeside','panelWidth','panelHeight','panelOpacity','showHints','clearDevToolsConsoleOnReload','showSourceBadge','enableWheelAdjust','tooltipDelay','cssCategoryHoldDelay','cssCategoryArmDuration','rememberPanelSize','textEditOnDoubleClick','highlightSourceChanges']) {
        await config.update(key, undefined, vscode.ConfigurationTarget.Workspace);
      }
      changeVersion++;
      bumpAllPreviewVersions(false);
      panel.dispose();
      vscode.commands.executeCommand('visualWebBuilderDev.openSettings');
    }
  }, undefined, context.subscriptions);
}

// VS Code ne peut sérialiser que l'état explicitement enregistré par la
// Webview hôte via acquireVsCodeApi().setState(). Les URLs HTTP/ports sont
// éphémères : seul le fichier source (et son dossier) doit être conservé.
