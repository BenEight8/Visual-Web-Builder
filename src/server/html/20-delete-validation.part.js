function sourceStructureFingerprint(html) {
  const scan = scanHtml(html);
  const parts = [];
  for (const rec of scan.records) {
    if (rec.tagName === 'style' || rec.tagName === 'script') continue;
    const opening = html.slice(rec.start, rec.end)
      .replace(/\sdata-vwb-[a-z-]+\s*=\s*(?:"[^"]*"|'[^']*')/gi,'')
      .replace(/\sstyle\s*=\s*(?:"[^"]*"|'[^']*')/gi,'')
      .replace(/\s+/g,' ').trim();
    parts.push(rec.id+'|'+opening);
  }
  return crypto.createHash('sha256').update(parts.join('\n')).digest('hex');
}

function validatedHtmlDeleteTargets(html, payload) {
  const currentSignature = sourceStructureFingerprint(html);
  if (!payload || payload.sourceSignature !== currentSignature) {
    return {ok:false,error:'Le HTML a changé depuis la dernière inspection. Recharge l’aperçu avant de supprimer.'};
  }
  const scan = scanHtml(html);
  if(payload.action==='delete' && payload.nodeId && (!payload.target || payload.target.nodeId!==payload.nodeId)){
    return {ok:false,error:'Cible de suppression contradictoire : opération annulée.'};
  }
  const targets = Array.isArray(payload.targets) ? payload.targets : [payload.target];
  if (!targets.length || targets.length>120 || targets.some(x=>!x||typeof x!=='object')) {
    return {ok:false,error:'Aucune cible de suppression valide.'};
  }
  const records=[];
  const seen=new Set();
  for(const target of targets){
    const nodeId=String(target.nodeId||'');
    if(!nodeId||seen.has(nodeId))return {ok:false,error:'Identifiant de suppression manquant ou dupliqué.'};
    seen.add(nodeId);
    const rec=scan.byId.get(nodeId);
    if(!rec||target.domPath!==nodeId||target.tag!==rec.tagName||!rec.end) {
      return {ok:false,error:'La sélection ne correspond plus au HTML source. Recharge l’aperçu.'};
    }
    if(['html','head','body'].includes(rec.tagName))return {ok:false,error:'Suppression d’un élément structurel interdite.'};
    if(rec.closeStart==null&&!['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr'].includes(rec.tagName)){
      return {ok:false,error:'Balise HTML non refermée : suppression refusée.'};
    }
    // Le navigateur a peut-être déplacé automatiquement des balises invalides.
    // Le chemin DOM doit correspondre exactement au chemin du parseur source.
    records.push(rec);
  }
  records.sort((a,b)=>a.start-b.start);
  const ranges=[];
  for(const rec of records){
    const end=rec.closeEnd??rec.end;
    // Une inclusion parent/enfant est autorisée : une seule suppression du parent.
    if(ranges.some(r=>rec.start>=r.start&&end<=r.end))continue;
    if(ranges.some(r=>rec.start<r.end))return {ok:false,error:'Sélection HTML chevauchante ou incohérente.'};
    ranges.push({start:rec.start,end,tag:rec.tagName});
  }
  return {ok:true,ranges};
}

// Les règles de geste VWB emploient des sélecteurs de type "section.hero > h1".
// Le parseur précédent n'acceptait que "section > h1:nth-of-type(1)" :
// toute suppression échouait dès qu'une classe figurait dans le chemin.
// Reconnaître uniquement les chemins directs de VWB (tag / #id / .classe /
// :nth-of-type). Une syntaxe plus complexe n'est jamais réécrite au hasard.
function parseVwbGestureSegment(text) {
  const match = /^([a-z][a-z0-9-]*)(.*)$/i.exec(text);
  if (!match && !/^[.#]/.test(text)) return null;
  const segment = {tag: match ? match[1].toLowerCase() : null, classes: [], id: null, ordinal: null};
  let tail = match ? match[2] : text;
  while (tail) {
    const ordinal = /^:nth-of-type\(([1-9]\d*)\)/i.exec(tail);
    if (ordinal && segment.ordinal === null) {
      segment.ordinal = Number(ordinal[1]);
      tail = tail.slice(ordinal[0].length);
      continue;
    }
    const named = /^([.#])([a-zA-Z_][a-zA-Z0-9_-]*)/.exec(tail);
    if (!named) return null; // notamment CSS.escape, :is, :not ou attributs.
    if (named[1] === '#') {
      if (segment.id !== null) return null;
      segment.id = named[2];
    } else segment.classes.push(named[2]);
    tail = tail.slice(named[0].length);
  }
  return segment;
}
function sourceVwbAttribute(tag, attribute) {
  const match = new RegExp('(?:\\s)'+attribute+'\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))','i').exec(tag);
  return match ? (match[1] ?? match[2] ?? match[3] ?? '') : null;
}
function rebaseGestureStylesForDeletion(html, scan, removedRanges, visualSnapshot) {
  const removed = rec => removedRanges.some(r => rec.start >= r.start && (rec.closeEnd ?? rec.end) <= r.end);
  const affected = scan.records.filter(removed);
  const imageRemoved = affected.some(r => r.tagName === 'img' && /\/body:\d+$/.test(r.parentId));
  const anchorRects = new Map();
  if (visualSnapshot?.mode === 'initial-containing-block' && visualSnapshot.zoom === 100
    && Array.isArray(visualSnapshot.items) && visualSnapshot.items.length <= 120) {
    for (const b of visualSnapshot.items) {
      if (!b || typeof b.nodeId !== 'string' || anchorRects.has(b.nodeId)) continue;
      if (![b.x,b.y,b.width,b.height].every(v => Number.isFinite(v) && Math.abs(v) <= 1e7)) continue;
      if (b.width <= 0 || b.height <= 0) continue;
      anchorRects.set(b.nodeId,b);
    }
  }
  const tagCache = new Map();
  function matchesSegment(rec, segment) {
    if (!rec || (segment.tag !== null && rec.tagName !== segment.tag)) return false;
    if (segment.ordinal !== null && Number(rec.id.split(':').pop()) !== segment.ordinal) return false;
    if (segment.id === null && !segment.classes.length) return true;
    let attrs=tagCache.get(rec.id);
    if (!attrs) {
      const tag=html.slice(rec.start,rec.end);
      attrs={id:sourceVwbAttribute(tag,'id'),classes:(sourceVwbAttribute(tag,'class')||'').split(/\s+/).filter(Boolean)};
      tagCache.set(rec.id,attrs);
    }
    return (segment.id === null || attrs.id === segment.id) && segment.classes.every(name=>attrs.classes.includes(name));
  }
  function pathFor(rec, length) {
    const nodes=[];
    let node=rec;
    while (node && nodes.length < length) {
      nodes.unshift(node);
      node=node.parentId ? scan.byId.get(node.parentId) : null;
    }
    return nodes.length === length ? nodes : null;
  }
  const blocks=[];
  const pattern=/<style\b[^>]*\bdata-vwb-gesture-rules\s*=\s*["']1["'][^>]*>([\s\S]*?)<\/style\s*>/gi;
  let match;
  while ((match=pattern.exec(html))) {
    const content=match[1];
    const contentStart=match.index+match[0].indexOf(content);
    if (removedRanges.some(r=>contentStart>=r.start && contentStart<r.end)) continue;
    const rulePattern=/([^{}]+)(\{[^{}]*\})/g;
    let rule,cursor=0,changed=false,result='';
    while ((rule=rulePattern.exec(content))) {
      const rawSelector=rule[1],selector=rawSelector.trim();
      result+=content.slice(cursor,rule.index);
      cursor=rulePattern.lastIndex;
      if (!selector.includes(':nth-of-type(')) {result+=rule[0];continue;}
      const parts=selector.split(/\s*>\s*/).map(x=>x.trim());
      const parsed=parts.map(parseVwbGestureSegment);
      if (parsed.some(x=>!x)) {
        return {ok:false,error:'Suppression protégée : un sélecteur de geste VWB utilise une syntaxe non reconnue. Aucun fichier modifié.'};
      }
      const candidates=[];
      for (const rec of scan.records) {
        if (!matchesSegment(rec,parsed[parsed.length-1])) continue;
        const path=pathFor(rec,parsed.length);
        if (path && path.every((node,i)=>matchesSegment(node,parsed[i]))) candidates.push({rec,path});
      }
      // Une règle produite par les gestes doit désigner une seule identité.
      // Sinon, aucune réécriture ni suppression implicite de CSS.
      if (candidates.length !== 1) {
        return {ok:false,error:'Suppression protégée : règle de geste VWB devenue ambiguë. Recharge l’aperçu et vérifie le CSS.'};
      }
      const {rec,path}=candidates[0];
      if (removed(rec)) {changed=true;continue;}
      let nextSelector=selector;
      // IMPORTANT : un ancêtre numéroté peut également changer de rang.
      // Recaler chaque :nth-of-type, de gauche à droite, sans perdre #id/.classe.
      const rebuilt=parts.map((part,i)=>{
        const node=path[i],ordinal=parsed[i].ordinal;
        if (ordinal === null) return part;
        const shift=affected.filter(gone=>gone.parentId===node.parentId&&gone.tagName===node.tagName&&gone.start<node.start).length;
        if (!shift) return part;
        const next=ordinal-shift;
        if (next < 1) return null;
        return part.replace(/:nth-of-type\(\d+\)/i,':nth-of-type('+next+')');
      });
      if (rebuilt.includes(null)) return {ok:false,error:'Suppression protégée : ordre des éléments incohérent. Aucun fichier modifié.'};
      nextSelector=rebuilt.join(parts.length>1?' > ':'');
      if (nextSelector===selector) {result+=rule[0];continue;}
      changed=true;
      let declarations=rule[2];
      if (imageRemoved && rec.tagName==='img' && /\/body:\d+$/.test(rec.parentId)) {
        const b=anchorRects.get(rec.id);
        if (!b)return{ok:false,error:'Suppression protégée : positions des images restantes indisponibles. Recharge l’aperçu à 100 % et réessaie.'};
        if (/!\s*important/i.test(declarations))return{ok:false,error:'Suppression protégée : style prioritaire incompatible avec la conservation des positions.'};
        declarations=declarations.replace(/\}\s*$/, '\n  position: absolute;\n  left: '+b.x.toFixed(3)+'px;\n  top: '+b.y.toFixed(3)+'px;\n  display: block;\n}');
      }
      result+=rawSelector.replace(selector,nextSelector)+declarations;
    }
    result+=content.slice(cursor);
    if (changed && result!==content)blocks.push({start:contentStart,end:contentStart+content.length,text:result});
  }
  return {ok:true,edits:blocks};
}
