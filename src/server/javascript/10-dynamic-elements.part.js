async function mutateDynamicJsDuplicate(dynamic) {
  const { plansForSource } = require('./dynamic-duplicate');
  if (!rootDir || !entryHtml || !dynamic || !Array.isArray(dynamic.ancestors)) {
    return { ok:false, error:'Duplication JavaScript : aucune cible exploitable.' };
  }
  // Ne parcourir que les modules réellement référencés depuis la page d'entrée.
  // Une recherche aveugle dans le workspace pourrait modifier un fichier de test
  // ou un module inutilisé qui contient accidentellement le même constructeur.
  const visited = new Set(), queue = [], candidates = [];
  function enqueue(baseDir, ref) {
    let href = String(ref || '').trim().split(/[?#]/)[0];
    if (!href || /^(?:https?:|data:|blob:|node:|javascript:|\/\/)/i.test(href)) return;
    try { href = decodeURIComponent(href); } catch { return; }
    if (!href.startsWith('.') && !href.startsWith('/')) return;
    const file = path.resolve(href.startsWith('/') ? rootDir : baseDir,
      href.startsWith('/') ? '.' + href : href);
    if (!isInside(rootDir,file) || !/\.(?:js|mjs|cjs)$/i.test(file)) return;
    if (!visited.has(file) && !queue.includes(file)) queue.push(file);
  }
  let htmlSource = '';
  try { htmlSource = (await vscode.workspace.openTextDocument(vscode.Uri.file(entryHtml))).getText(); }
  catch { return {ok:false,error:'Impossible de lire les scripts référencés par le HTML.'}; }
  const scriptTag = /<script\b[^>]*>/gi;
  let tag;
  while ((tag = scriptTag.exec(htmlSource))) {
    const attr = tag[0].match(/\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
    if (attr) enqueue(path.dirname(entryHtml),attr[1]||attr[2]);
  }
  let totalBytes = 0;
  while (queue.length && visited.size < 130) {
    const file = queue.shift();
    if (visited.has(file)) continue;
    visited.add(file);
    let stat;
    try { stat = await fs.promises.stat(file); } catch { continue; }
    if (!stat.isFile() || stat.size > 1_200_000 || (totalBytes += stat.size) > 5_000_000) break;
    let doc;
    try { doc = await vscode.workspace.openTextDocument(vscode.Uri.file(file)); } catch { continue; }
    const before = doc.getText();
    // ES imports / reexports / import('...') with a literal local path.
    const imports = /(?:\bfrom\s*|\bimport\s*(?:\(\s*)?|\brequire\s*\(\s*)["']([^"']+)["']/g;
    let imp;
    while ((imp = imports.exec(before))) enqueue(path.dirname(file),imp[1]);
    for (const plan of plansForSource(before, dynamic)) {
      candidates.push({file, before, ...plan});
      if (candidates.length > 40) break;
    }
    if (candidates.length > 40) break;
  }
  let match = candidates.length === 1 ? candidates[0] : null;
  // Après une première duplication, plusieurs appels sources IDENTIQUES peuvent
  // exister dans un même append. L'ordinal DOM permet de cibler l'exemplaire
  // choisi, sans accepter plusieurs constructeurs différents ou plusieurs fichiers.
  if (!match && candidates.length > 1 && candidates.every(c =>
      c.file === candidates[0].file && c.parentAppendStart === candidates[0].parentAppendStart &&
      c.expression === candidates[0].expression && c.depth === 0)) {
    const occurrence = dynamic.ancestors[0]?.occurrence;
    if (Number.isSafeInteger(occurrence) && occurrence >= 0 && occurrence < candidates.length) {
      match = candidates.sort((a,b)=>a.pos-b.pos)[occurrence];
    }
  }
  if (!match) {
    return { ok:false, error: candidates.length > 1
      ? 'Duplication non effectuée : plusieurs créations JavaScript correspondent à cet élément. Choix ambigu.'
      : 'Duplication impossible automatiquement : création JavaScript non identifiable de façon unique. Aucune source modifiée.' };
  }
  if (match.depth === 0 && dynamic.ancestors[0]?.containsIds) {
    return {ok:false,error:'Duplication refusée : des IDs HTML dans cet élément risquent d’être reproduits en double.'};
  }
  return applyDocumentMutation(match.file, match.next, {
    label:'JavaScript · dupliquer',
    detail: match.nested
      ? `Enfant ${match.description} dupliqué à la création (les écouteurs JS du descendant ne sont pas clonés)`
      : `Élément ${match.description} dupliqué dans l’appel de création`,
    highlightStart:match.pos,
    highlightEnd:match.pos+1
  });
}

// V0.8.52: include inline scripts from the *actual* entry HTML when editing
// JavaScript-generated DOM. Mapping back to source preserves VS Code undo.
function vwbInlineJsOperationPlans(html, dynamic, operation, value) {
  const { plansForOperation } = require('./dynamic-duplicate');
  const results = [];
  const rx=/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
  let match;
  while ((match=rx.exec(html))) {
    const attrs=match[1] || '';
    if (/\bsrc\s*=/i.test(attrs)) continue;
    const type=attrs.match(/\btype\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    const kind=(type&&(type[1]||type[2])||'').toLowerCase().trim();
    if (kind && !['module','text/javascript','application/javascript'].includes(kind)) continue;
    const js=match[2], jsStart=match.index + match[0].indexOf('>') + 1;
    if(js.length>1_200_000)continue;
    for(const plan of plansForOperation(js,dynamic,operation,value)){
      results.push({...plan,file:entryHtml,before:html,
        next:html.slice(0,jsStart)+plan.next+html.slice(jsStart+js.length),
        pos:jsStart+plan.pos,
        // Batch coalescing must use offsets into the whole HTML document.
        ...(plan.deletionKind==='dom-variable'?{
          appendCallStart:jsStart+plan.appendCallStart,
          appendCallEnd:jsStart+plan.appendCallEnd,
          appendStatementStart:jsStart+plan.appendStatementStart,
          appendStatementEnd:jsStart+plan.appendStatementEnd,
          appendArguments:plan.appendArguments.map(a=>({start:jsStart+a.start,end:jsStart+a.end}))
        }:{})});
    }
  }
  return results;
}

async function mutateDynamicJsOperation(dynamic, operation, value) {
  if(operation==='delete')return {ok:false,error:'Élément généré par JavaScript : suppression indisponible depuis VWB.'};
  const { plansForOperation, verifiedModeCardNumberFactory } = require('./dynamic-duplicate');
  if (!rootDir || !entryHtml || !dynamic || !Array.isArray(dynamic.ancestors)) {
    return { ok:false, error:'Duplication JavaScript : aucune cible exploitable.' };
  }
  // Ne parcourir que les modules réellement référencés depuis la page d'entrée.
  // Une recherche aveugle dans le workspace pourrait modifier un fichier de test
  // ou un module inutilisé qui contient accidentellement le même constructeur.
  const visited = new Set(), queue = [], candidates = [], scriptSources = [];
  function enqueue(baseDir, ref) {
    let href = String(ref || '').trim().split(/[?#]/)[0];
    if (!href || /^(?:https?:|data:|blob:|node:|javascript:|\/\/)/i.test(href)) return;
    try { href = decodeURIComponent(href); } catch { return; }
    if (!href.startsWith('.') && !href.startsWith('/')) return;
    const file = path.resolve(href.startsWith('/') ? rootDir : baseDir,
      href.startsWith('/') ? '.' + href : href);
    if (!isInside(rootDir,file) || !/\.(?:js|mjs|cjs)$/i.test(file)) return;
    if (!visited.has(file) && !queue.includes(file)) queue.push(file);
  }
  let htmlSource = '';
  try { htmlSource = (await vscode.workspace.openTextDocument(vscode.Uri.file(entryHtml))).getText(); }
  catch { return {ok:false,error:'Impossible de lire les scripts référencés par le HTML.'}; }
  const scriptTag = /<script\b[^>]*>/gi;
  let tag;
  while ((tag = scriptTag.exec(htmlSource))) {
    const attr = tag[0].match(/\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)')/i);
    if (attr) enqueue(path.dirname(entryHtml),attr[1]||attr[2]);
  }
  let totalBytes = 0;
  while (queue.length && visited.size < 130) {
    const file = queue.shift();
    if (visited.has(file)) continue;
    visited.add(file);
    let stat;
    try { stat = await fs.promises.stat(file); } catch { continue; }
    if (!stat.isFile() || stat.size > 1_200_000 || (totalBytes += stat.size) > 5_000_000) break;
    let doc;
    try { doc = await vscode.workspace.openTextDocument(vscode.Uri.file(file)); } catch { continue; }
    const before = doc.getText();
    // ES imports / reexports / import('...') with a literal local path.
    const imports = /(?:\bfrom\s*|\bimport\s*(?:\(\s*)?|\brequire\s*\(\s*)["']([^"']+)["']/g;
    let imp;
    while ((imp = imports.exec(before))) enqueue(path.dirname(file),imp[1]);
    scriptSources.push({file, before});
  }
  const verifiedNumberFactory=operation==='setText' && scriptSources.some(s=>verifiedModeCardNumberFactory(s.before));
  for(const {file,before} of scriptSources){
    for (const plan of plansForOperation(before, dynamic, operation, value,
      {verifiedModeCardNumberFactory:verifiedNumberFactory})) {
      candidates.push({file, before, ...plan});
      if (candidates.length > 40) break;
    }
    if (candidates.length > 40) break;
  }
  if(operation==='delete')candidates.push(...vwbInlineJsOperationPlans(htmlSource,dynamic,operation,value));
  // Préférer la création de l'ancêtre le plus proche, y compris si d'autres
  // fichiers contiennent des composants englobants. Conserver le refus lorsque
  // plusieurs instructions ont exactement la même précision.
  const bestDepth = candidates.length ? Math.min(...candidates.map(x=>x.depth)) : Infinity;
  const strongest = candidates.filter(x=>x.depth===bestDepth);
  const match = strongest.length===1 ? strongest[0] : null;
  if (!match) return {ok:false,error:strongest.length > 1
    ? 'Opération refusée : plusieurs instructions JavaScript de même précision correspondent à cet élément.'
    : 'Élément JS non modifié : sa création source n’est pas identifiable de façon unique.'};
  return applyDocumentMutation(match.file,match.next,{
    label: operation==='delete'?'JavaScript · supprimer':'JavaScript · modifier le texte',
    detail: operation==='delete'?'Élément dynamique supprimé durablement':'Texte dynamique modifié durablement',
    highlightStart:match.pos,highlightEnd:match.pos+1
  }, { minimalEdit:operation==='setText' });
}

// Empreinte de la structure HTML servie à la Webview. Les balises <style>
// et les attributs style= peuvent changer sans déplacer les éléments source.
// En revanche, une insertion/suppression HTML invalide la correspondance DOM/source.

// Grouped deletion of DOM nodes generated by JavaScript. Only independent,
// unambiguously traced creations in ONE linked source file may be removed.
// Changes are first planned against an identical source snapshot, then written
// as one VS Code transaction. No partial updates / guessing at target order.
async function mutateDynamicJsBatch(targets, signature) {
  return {ok:false,error:'Éléments générés par JavaScript : suppression indisponible depuis VWB. Aucun élément supprimé.'};
  const { plansForOperation } = require('./dynamic-duplicate');
  if(!rootDir||!entryHtml||!Array.isArray(targets)||targets.length<2||targets.length>120 ||
      targets.some(t=>t?.nodeId || !t?.dynamic || !Array.isArray(t.dynamic.ancestors))) {
    return {ok:false,error:'Suppression groupée JS : traces invalides. Aucun fichier modifié.'};
  }
  const htmlDoc=await vscode.workspace.openTextDocument(vscode.Uri.file(entryHtml));
  if(sourceStructureFingerprint(htmlDoc.getText())!==signature)
    return {ok:false,error:'Le HTML a changé : recharge l’aperçu avant de supprimer le groupe.'};
  const visited=new Set(),queue=[],sources=[];
  function enqueue(baseDir,ref){
    let href=String(ref||'').trim().split(/[?#]/)[0];
    if(!href || /^(?:https?:|data:|blob:|node:|javascript:|\/\/)/i.test(href))return;
    try{href=decodeURIComponent(href);}catch{return;}
    if(!href.startsWith('.')&&!href.startsWith('/'))return;
    const file=path.resolve(href.startsWith('/')?rootDir:baseDir,href.startsWith('/')?'.'+href:href);
    if(!isInside(rootDir,file)||!/\.(?:js|mjs|cjs)$/i.test(file))return;
    if(!visited.has(file)&&!queue.includes(file))queue.push(file);
  }
  const html=htmlDoc.getText();
  const tags=/<script\b[^>]*>/gi;let match;
  while((match=tags.exec(html))){const a=match[0].match(/\bsrc\s*=\s*(?:"([^"]+)"|'([^']+)')/i);if(a)enqueue(path.dirname(entryHtml),a[1]||a[2]);}
  let totalBytes=0;
  while(queue.length&&visited.size<130){
    const file=queue.shift();if(visited.has(file))continue;visited.add(file);
    let stat;try{stat=await fs.promises.stat(file);}catch{continue;}
    if(!stat.isFile()||stat.size>1_200_000||(totalBytes+=stat.size)>5_000_000)break;
    let doc;try{doc=await vscode.workspace.openTextDocument(vscode.Uri.file(file));}catch{continue;}
    const before=doc.getText();sources.push({file,before});
    const imports=/(?:\bfrom\s*|\bimport\s*(?:\(\s*)?|\brequire\s*\(\s*)["']([^"']+)["']/g;
    let imp;while((imp=imports.exec(before)))enqueue(path.dirname(file),imp[1]);
  }
  const chosen=[];
  for(const target of targets){
    const choices=[];
    for(const source of sources){
      for(const plan of plansForOperation(source.before,target.dynamic,'delete'))choices.push({...source,...plan});
    }
    choices.push(...vwbInlineJsOperationPlans(html,target.dynamic,'delete'));
    if(!choices.length)return {ok:false,error:'Suppression JS groupée refusée : une création source est introuvable. Aucun élément supprimé.'};
    const depth=Math.min(...choices.map(x=>x.depth));
    const closest=choices.filter(x=>x.depth===depth);
    if(closest.length!==1)return {ok:false,error:'Suppression JS groupée refusée : une cible correspond à plusieurs créations. Aucun élément supprimé.'};
    chosen.push(closest[0]);
  }
  if(chosen.some(p=>p.file!==chosen[0].file))
    return {ok:false,error:'Suppression groupée JS répartie sur plusieurs fichiers : aucune mutation partielle autorisée.'};
  const before=chosen[0].before;
  const edits=[];
  // A single append(addButton, removeButton) can own several selected DOM
  // elements. Independent argument deletions overlap at the comma. Coalesce
  // them before touching the file, preserving unselected arguments.
  const coalesced=new Set();
  const sharedAppends=new Map();
  for(const p of chosen){
    if(p.deletionKind!=='dom-variable')continue;
    const key=p.appendCallStart;
    if(!sharedAppends.has(key))sharedAppends.set(key,[]);
    sharedAppends.get(key).push(p);
  }
  for(const group of sharedAppends.values()){
    if(group.length<2)continue;
    const first=group[0],args=first.appendArguments;
    if(!args || group.some(p=>p.appendCallEnd!==first.appendCallEnd ||
        p.appendStatementStart!==first.appendStatementStart ||
        p.appendArguments.length!==args.length))
      return {ok:false,error:'Suppression JS groupée : insertions incohérentes. Aucun élément supprimé.'};
    const removed=new Set(group.map(p=>p.appendIndex));
    if(removed.size!==group.length)
      return {ok:false,error:'Suppression JS groupée : cible dupliquée. Aucun élément supprimé.'};
    if(removed.size===args.length){
      edits.push({start:first.appendStatementStart,end:first.appendStatementEnd,text:''});
    }else{
      const kept=args.filter((_,i)=>!removed.has(i));
      edits.push({start:args[0].start,end:args[args.length-1].end,
        text:kept.map(a=>before.slice(a.start,a.end)).join(', ')});
    }
    group.forEach(p=>coalesced.add(p));
  }
  for(const p of chosen){
    if(coalesced.has(p))continue;
    if(p.before!==before)return {ok:false,error:'Les sources JS ne correspondent plus : aucune suppression.'};
    const after=p.next;
    let start=0;while(start<before.length&&start<after.length&&before[start]===after[start])start++;
    let end=before.length,other=after.length;
    while(end>start&&other>start&&before[end-1]===after[other-1]){end--;other--;}
    if(end<=start)return {ok:false,error:'Suppression JS groupée : modification vide ou ambiguë.'};
    edits.push({start,end,text:after.slice(start,other)});
  }
  edits.sort((a,b)=>b.start-a.start);
  if(edits.some((e,i)=>i>0&&e.end>edits[i-1].start))
    return {ok:false,error:'Suppression JS groupée : cibles imbriquées ou chevauchantes. Aucun élément supprimé.'};
  let next=before;
  for(const e of edits)next=next.slice(0,e.start)+e.text+next.slice(e.end);
  // Recheck the final JavaScript syntax before attempting any write.
  // When scripts are inline, `next` is the entire HTML file, not JavaScript.
  const acorn=require('../vendor/acorn');
  function validJs(text){
    try{acorn.parse(text,{ecmaVersion:'latest',sourceType:'module',allowHashBang:true});return true;}
    catch{try{acorn.parse(text,{ecmaVersion:'latest',sourceType:'script',allowHashBang:true});return true;}
    catch{return false;}}
  }
  if(chosen[0].file===entryHtml){
    const rx=/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
    let item,seenInline=false;
    while((item=rx.exec(next))){
      if(/\bsrc\s*=/i.test(item[1]))continue;
      const t=item[1].match(/\btype\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      const kind=(t&&(t[1]||t[2])||'').toLowerCase().trim();
      if(kind&&!['module','text/javascript','application/javascript'].includes(kind))continue;
      seenInline=true;
      if(!validJs(item[2]))return {ok:false,error:'Le script HTML modifié serait invalide : aucune suppression effectuée.'};
    }
    if(!seenInline)return {ok:false,error:'Script HTML introuvable après modification : aucune suppression.'};
  }else if(!validJs(next)){
    return {ok:false,error:'Le résultat JS serait invalide : aucune suppression effectuée.'};
  }
  return applyDocumentMutation(chosen[0].file,next,{
    label:'JavaScript · suppression groupée',detail:targets.length+' éléments dynamiques supprimés en une opération',
    highlightStart:edits[edits.length-1].start,highlightEnd:edits[edits.length-1].start+1
  });
}
