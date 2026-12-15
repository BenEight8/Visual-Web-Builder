function injectBuilder(input, runtimeConfig = {}, session = null) {
  const html = Buffer.isBuffer(input) ? input.toString('utf8') : input;
  const annotated = annotateHtml(html);
  const { scriptNonce, sourceSyncPagePath, ...publicRuntimeConfig } = runtimeConfig;
  const sourceSyncToken=runtimeConfig.externalReadOnly?null:sourceSyncCapture(session,html,sourceSyncPagePath||(!session?.phpMode?runtimeConfig.localPagePath:null));
  const clientConfig = { ...clientConfiguration(), sourceSignature: sourceStructureFingerprint(html), ...publicRuntimeConfig,
    sourceSyncToken, entryFileName:session?.entryHtml?path.basename(session.entryHtml):'', previewPreferences: session?.preferences || {},
    previewHostHandshake: !!session, detachedAtBoot: !!session?.detached,
    // Le jeton n'est jamais inclus dans les snapshots de sites externes.
    __vwbRequestToken: runtimeConfig.externalReadOnly&&!runtimeConfig.cssPreview ? '' : activePreviewRequestToken };
  const inject = `\n<style id="__vwb_overlay_styles">${overlayCss()}</style>\n<script id="__vwb_overlay_script" data-vwb-source-signature="${clientConfig.sourceSignature}" data-vwb-source-sync="${sourceSyncToken||''}"${scriptNonce ? ` nonce="${scriptNonce}"` : ''}>${clientScript(clientConfig)}</script>\n`;
  let output = annotated.html;
  // Native JS dialogs are suppressed in cross-origin Chromium iframes. Install
  // the synchronous bridge before site scripts; keep native browser previews untouched.
  if (!runtimeConfig.externalReadOnly && /^[a-f0-9]{64}$/.test(clientConfig.__vwbRequestToken || '')) {
    const bridge = `<script id="__vwb_dialog_bridge">(${previewDialogClient.toString()})(${JSON.stringify(clientConfig.__vwbRequestToken)});</script>`;
    const head = scanHtml(output).records.find(record => record.tagName === 'head');
    const doctype = /^\s*<!doctype[^>]*>/i.exec(output);
    const at = head ? head.end : (doctype ? doctype[0].length : 0);
    output = output.slice(0, at) + bridge + output.slice(at);
  }
  // Ne pas intercepter console.log, console.clear, etc. dans le document utilisateur.
  // Le vrai tag de fin est normalement la dernière occurrence du document.
  const bodyClosings = [...output.matchAll(/<\/body\s*>/gi)];
  if (bodyClosings.length) {
    const index = bodyClosings[bodyClosings.length - 1].index;
    return output.slice(0, index) + inject + output.slice(index);
  }
  return `${output}${inject}`;
}


function overlayCss() {
  return OVERLAY_CSS;
}


// Executed in the page realm, not in the privileged VS Code host.
function previewDialogClient(token) {
  document.currentScript?.remove();
  if (window.parent === window) return;
  const XHR = window.XMLHttpRequest;
  function request(kind, message, value) {
    const fallback = kind === 'confirm' ? false : kind === 'prompt' ? null : undefined;
    try {
      const xhr = new XHR();
      xhr.open('POST', '/__vwb/javascript-dialog', false);
      xhr.setRequestHeader('Content-Type', 'application/json');
      xhr.setRequestHeader('X-VWB-Session', token);
      xhr.send(JSON.stringify({ kind, message: String(message === undefined ? '' : message).slice(0, 4000), value: String(value === undefined ? '' : value).slice(0, 4000) }));
      if (xhr.status === 200) {
        const result = JSON.parse(xhr.responseText);
        if (result.ok && kind === 'confirm') return result.value === true;
        if (result.ok && kind === 'prompt') return typeof result.value === 'string' ? result.value : null;
        if (result.ok && kind === 'alert') return undefined;
      }
      console.warn('VWB : dialogue JavaScript indisponible ou annulé.');
    } catch (_) { console.warn('VWB : dialogue JavaScript indisponible.'); }
    return fallback;
  }
  window.alert = function(message) { request('alert', message); };
  window.confirm = function(message) { return request('confirm', message); };
  window.prompt = function(message, value) { return request('prompt', message, value); };
}
