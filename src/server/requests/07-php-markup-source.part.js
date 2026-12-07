// Read-only PHP source navigation. Match literal template markup in the routed
// file and its bounded, literal include graph; never execute PHP or trust a
// filesystem path provided by the preview. No source text is returned over HTTP.
const PHP_MARKUP_ATTRS=['id','class','name','type','for','href','src','role'];
const PHP_MARKUP_MASK='\uE000';
function phpMarkupMask(text){
  const blocks=[];let cursor=0,out='';
  const opening=/<\?(?:php(?=\s|$)|=)/gi;
  for(let m;(m=opening.exec(text));){
    const start=m.index;let i=opening.lastIndex, quote='',comment='';
    const codeStart=i;const includes=[];
    while(i<text.length){
      const c=text[i],n=text[i+1];
      if(quote){if(c==='\\'){i+=2;continue;}if(c===quote)quote='';i++;continue;}
      if(comment==='block'){if(c==='*'&&n==='/'){i+=2;comment='';}else i++;continue;}
      if(c==='?'&&n==='>')break;
      if(comment==='line'){if(c==='\n'||c==='\r')comment='';i++;continue;}
      if(c==='/'&&n==='*'){comment='block';i+=2;continue;}
      if((c==='/'&&n==='/')||(c==='#'&&n!=='[')){comment='line';i+=c==='#'?1:2;continue;}
      if(c==='"'||c==="'"||c==='`'){quote=c;i++;continue;}
      // Heredoc/nowdoc requires the PHP lexer; decline rather than guess.
      if(text.startsWith('<<<',i))throw Error('Modèle PHP complexe non identifiable.');
      if(/[A-Za-z_]/.test(c)&& (i===codeStart||!/[\w$]/.test(text[i-1]))){
        const word=/^[A-Za-z_][\w]*/.exec(text.slice(i))[0];
        if(/^(?:require|include)(?:_once)?$/i.test(word)){
          const expr=/^(?:require|include)(?:_once)?\s*(\(\s*)?(?:(__DIR__|dirname\s*\(\s*__DIR__\s*\))\s*\.\s*)?(['"])([^'"\\\r\n$]+)\3\s*(\))?\s*(?=;|\?>)/i.exec(text.slice(i));
          if(expr&&!!expr[1]===!!expr[5])includes.push({base:expr[2]||'',value:expr[4]});
        }
        i+=word.length;continue;
      }
      i++;
    }
    const end=Math.min(text.length,i+2);
    out+=text.slice(cursor,start)+text.slice(start,end).replace(/[^\r\n]/g,PHP_MARKUP_MASK);
    blocks.push(...includes);cursor=end;opening.lastIndex=end;
  }
  return {html:out+text.slice(cursor),includes:blocks};
}
function phpMarkupDecode(value){return value.replace(/&(?:amp|lt|gt|quot|apos|nbsp|#39|#\d+|#x[0-9a-f]+);/gi,m=>{const k=m.slice(1,-1).toLowerCase();if(k.startsWith('#')){const n=k[1]==='x'?parseInt(k.slice(2),16):Number(k.slice(1));return n>0&&n<=0x10ffff?String.fromCodePoint(n):m;}return {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:'\u00a0'}[k]||m;});}
function phpMarkupClasses(value){return value.trim().split(/\s+/).filter(x=>x&&!x.startsWith('__vwb_')).sort().join(' ');}
function phpMarkupText(value){return phpMarkupDecode(value).replace(/\s+/g,' ').trim();}
async function phpMarkupReveal(payload,session){
  try{
    const raw=payload?.page,tag=payload?.tag,attrs=payload?.attrs;
    if(typeof raw!=='string'||raw.length>2048||!raw.startsWith('/')||typeof tag!=='string'||!/^[a-z][a-z0-9:-]{0,80}$/.test(tag)||!attrs||typeof attrs!=='object'||Array.isArray(attrs))throw Error('Sélection source invalide.');
    for(const k of PHP_MARKUP_ATTRS)if(attrs[k]!==null&&attrs[k]!==undefined&&(typeof attrs[k]!=='string'||attrs[k].length>2048))throw Error('Attribut source invalide.');
    const segments=decodeURIComponent(raw).split('/').filter(Boolean);
    if(raw.includes('?')||raw.includes('#')||raw.startsWith('//')||segments.some(x=>x.startsWith('.')||x.includes('\\')||x.includes('\0')||x.includes(':')))throw Error('Route source non autorisée.');
    const workspace=fs.realpathSync(session.rootDir),webRoot=fs.realpathSync(session.phpDocumentRoot);
    if(!isInside(workspace,webRoot))throw Error('Racine source non autorisée.');
    const validFile=(file)=>{
      if(!isInside(workspace,file))return null;
      const real=fs.realpathSync(file);
      if(!isInside(workspace,real)||!fs.statSync(real).isFile()||! /\.(?:php|phtml|inc|html?)$/i.test(real)||path.relative(workspace,real).split(path.sep).some(x=>x.startsWith('.')||['node_modules','vendor'].includes(x.toLowerCase())))return null;
      return real;
    };
    // Docker's Main DocumentRoot can be the bind mount (www), although the
    // active virtual host serves www/public. Preserve explicit configuration;
    // otherwise consider only bounded public roots related to this preview.
    const roots=new Set([webRoot]);
    const explicit=String(vscode.workspace.getConfiguration('visualWebBuilderDev',vscode.Uri.file(session.entryHtml)).get('phpDocumentRoot','')||'').trim();
    if(session.phpBackend?.existing&&!explicit){
      const addRoot=candidate=>{try{const real=fs.realpathSync(candidate);if(isInside(webRoot,real)&&isInside(workspace,real)&&fs.statSync(real).isDirectory())roots.add(real);}catch(_){}};
      addRoot(path.join(webRoot,'public'));
      for(let dir=path.dirname(fs.realpathSync(session.entryHtml));isInside(webRoot,dir);dir=path.dirname(dir)){
        if(path.basename(dir).toLowerCase()==='public')addRoot(dir);
        if(dir===webRoot)break;
      }
    }
    const routedFiles=new Set();
    for(const root of roots){
      let routed=path.join(root,...segments);
      try{
        if(fs.statSync(routed).isDirectory())routed=path.join(routed,'index.php');
        const candidate=validFile(routed);
        if(candidate&&isInside(root,candidate))routedFiles.add(candidate);
      }catch(error){if(!['ENOENT','ENOTDIR'].includes(error.code))throw error;}
    }
    if(routedFiles.size!==1)throw Error(routedFiles.size?'Plusieurs racines PHP correspondent à cette route : configure phpDocumentRoot.':'Page PHP locale introuvable pour cette route : vérifie phpDocumentRoot (ex. www/public).');
    const page=[...routedFiles][0];
    const seen=new Set(),matches=[];let size=0;
    const ancestors=Array.isArray(payload.ancestors)&&payload.ancestors.length<=8&&payload.ancestors.every(t=>typeof t==='string'&&/^[a-z][a-z0-9:-]{0,80}$/.test(t))?payload.ancestors:[];
    // Existing servers can serve a front controller at another URL. A fallback
    // must have much stronger evidence than a normal route match.
    const strongIdentity=typeof payload.text==='string'&&payload.text.trim().length>=4&&payload.text.length<=512&&!!(attrs.id||attrs.class)&&ancestors.length>=2;
    let fallback=false;
    function visit(file,depth){
      if(seen.has(file))return;
      if(depth>12||seen.size>=64)throw Error('Arborescence des modèles trop complexe.');
      seen.add(file);
      const bytes=fs.statSync(file).size;size+=bytes;if(bytes>512000||size>2000000)throw Error('Modèles trop volumineux.');
      // Strip BOM exactly as VS Code does; keep offsets for the editor.
      const source=fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'');
      const {html,includes}=phpMarkupMask(source);
      const scan=scanHtml(html);
      for(const rec of scan.records){
        if(rec.tagName!==tag)continue;
        const opening=html.slice(rec.start,rec.end);
        let compatible=true,staticIdentity=false;
        for(const name of PHP_MARKUP_ATTRS){
          const value=getAttributeValue(opening,name),actual=attrs[name]??null;
          if(value!==null&&value.includes(PHP_MARKUP_MASK))continue;
          if(value===null&&opening.includes(PHP_MARKUP_MASK))continue;
          const left=value===null?null:phpMarkupDecode(value);
          if(name==='class'){if(phpMarkupClasses(left||'')!==phpMarkupClasses(actual||'')){compatible=false;break;}}
          else if(left!==actual){compatible=false;break;}
          if((name==='class'||name==='id')&&left&&actual)staticIdentity=true;
        }
        if(!compatible)continue;
        // A rewritten route can only be resolved by a unique literal text,
        // identity and at least two consecutive source ancestor tags.
        let staticText=false;
        if(typeof payload.text==='string'&&payload.text.length<=512&&rec.closeStart!==null&&!rec.children.length){
          const body=html.slice(rec.end,rec.closeStart);
          if(!body.includes(PHP_MARKUP_MASK)&&!body.includes('<')){
            if(phpMarkupText(body)!==payload.text.replace(/\s+/g,' ').trim())continue;
            staticText=true;
          }
        }
        const parent=scan.byId.get(rec.parentId),chain=[];
        for(let p=parent;p&&chain.length<8;p=scan.byId.get(p.parentId))chain.push(p.tagName);
        if(fallback&&(!staticIdentity||!staticText||chain.length<2||!chain.every((t,i)=>i>=ancestors.length||t===ancestors[i])))continue;
        matches.push({file,source,start:rec.start,end:rec.end,parentTag:parent?.tagName||null});
      }
      for(const inc of includes){
        const base=inc.base&&/^dirname/i.test(inc.base)?path.dirname(path.dirname(file)):path.dirname(file);
        const candidate=inc.base?path.resolve(base,'.'+(inc.value.startsWith('/')?inc.value:'/'+inc.value)):path.resolve(base,inc.value);
        if(!isInside(workspace,candidate))continue;
        let next;try{next=validFile(candidate);}catch(_){continue;}
        if(next)visit(next,depth+1);
      }
    }
    visit(page,0);
    // A front controller may render the homepage at a different route (for
    // example an Apache rewrite). Try only known index/entry templates in the
    // allowed roots, not an unrestricted workspace search. Never override an
    // ambiguous match on the requested route.
    if(!matches.length&&session.phpBackend?.existing&&strongIdentity){
      fallback=true;
      const fallbackFiles=new Set();
      for(const root of roots){
        for(const candidate of [path.join(root,'index.php'),session.entryHtml]){
          if(!isInside(root,candidate))continue;
          try{const real=validFile(candidate);if(real&&isInside(root,real)&&!seen.has(real))fallbackFiles.add(real);}catch(error){if(!['ENOENT','ENOTDIR'].includes(error.code))throw error;}
        }
      }
      for(const candidate of fallbackFiles)visit(candidate,0);
    }
    // Use the immediate parent only to disambiguate known source hierarchies.
    // An included fragment may not contain the rendered parent at all.
    const candidates=matches.length>1&&typeof payload.parentTag==='string'&&matches.every(x=>x.parentTag)?matches.filter(x=>x.parentTag===payload.parentTag):matches;
    if(candidates.length!==1)return {ok:false,code:'unresolved',error:matches.length?'Plusieurs balises source possibles.':'Balise PHP/HTML source non identifiable.'};
    const match=candidates[0],doc=await vscode.workspace.openTextDocument(vscode.Uri.file(match.file));
    if(doc.isDirty||doc.getText()!==match.source)return {ok:false,code:'stale',error:'Enregistre les modifications du modèle puis actualise l’aperçu.'};
    const ok=await revealChangeLocation({filePath:match.file,highlightStart:match.start,highlightEnd:match.end});
    return {ok,location:'selection',file:toWebPath(path.relative(workspace,match.file)),line:doc.positionAt(match.start).line+1,error:ok?'':'Impossible d’ouvrir le modèle source.'};
  }catch(error){return {ok:false,code:'unresolved',error:String(error.message||error)};}
}

// Source Sync DEV.38 — an explicit, read-only reverse lookup against the
// exact document rendered in an open preview. No PHP execution/instrumentation,
// editor text or paths are sent to the browser. Snapshot tokens identify renders.
const SOURCE_SYNC_MAX=120;
const SOURCE_SYNC_VOID=new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
const SOURCE_SYNC_NONVISUAL=new Set(['head','title','meta','link','base','style','script','template','noscript']);
function sourceSyncHash(s){return crypto.createHash('sha256').update(s).digest('hex');}
function sourceSyncVisibleRecord(r,scan){
  if(SOURCE_SYNC_NONVISUAL.has(r.tagName))return false;
  for(let p=scan.byId.get(r.parentId);p;p=scan.byId.get(p.parentId))if(SOURCE_SYNC_NONVISUAL.has(p.tagName))return false;
  return true;
}
function sourceSyncMaskComments(text){return text.replace(/<!--[\s\S]*?(?:-->|$)/g,m=>m.replace(/[^\r\n]/g,' '));}
function sourceSyncRecords(text,phpMode){
  const masked=sourceSyncMaskComments(phpMode?phpMarkupMask(text).html:text);
  const scan=scanHtml(masked);
  return {masked,scan,records:scan.records.filter(r=>sourceSyncVisibleRecord(r,scan)&&
    (r.closeEnd!==null||SOURCE_SYNC_VOID.has(r.tagName)||/\/\s*>$/.test(masked.slice(r.start,r.end))))};
}
// An empty VS Code selection denotes a caret. If it is on indentation or
// after a tag, use the nearest actual tag on that SAME line, not a parent
// merely spanning the line. Never expand an explicit nonempty selection.
function sourceSyncCaretLine(parsed,offset){
  const {masked,records}=parsed;
  const start=masked.lastIndexOf('\n',Math.max(-1,offset-1))+1;
  let end=masked.indexOf('\n',offset);if(end<0)end=masked.length;
  if(!masked.slice(start,end).trim()||/[\uE000]/.test(masked[offset]||''))return null;
  if(offset<end&&!/\s/.test(masked[offset]||' '))return null;
  const candidates=[];
  for(const r of records){
    let distance=Infinity;
    for(const [a,b] of [[r.start,r.end],[r.closeStart,r.closeEnd]]){
      if(a===null||b===null||a>=end||b<=start)continue;
      const left=Math.max(a,start),right=Math.min(b,end);
      const gap=offset<left?masked.slice(offset,left):offset>=right?masked.slice(right,offset):'';
      if(gap.trim())continue;
      distance=Math.min(distance,offset<left?left-offset:offset>=right?offset-right:0);
    }
    if(Number.isFinite(distance))candidates.push({r,distance});
  }
  candidates.sort((a,b)=>a.distance-b.distance);
  return candidates.length&&(!candidates[1]||candidates[0].distance<candidates[1].distance)?candidates[0].r:null;
}
function sourceSyncTouched(parsed,ranges){
  const {masked,scan,records}=parsed,chosen=new Map();
  const intersects=(a,b,r)=>r.start===r.end?a<=r.start&&r.start<b:a<r.end&&r.start<b;
  const textHit=(a,b,r)=>{
    if(b<=a||!intersects(a,b,r))return false;
    if(r.start===r.end)return !/[\s\uE000]/.test(masked[r.start]||' ');
    return /[^\s\uE000]/.test(masked.slice(Math.max(a,r.start),Math.min(b,r.end)));
  };
  for(const r of records){
    const hits=ranges.some(range=>{
      if(intersects(r.start,r.end,range)||r.closeStart!==null&&intersects(r.closeStart,r.closeEnd,range))return true;
      if(r.closeStart===null)return false;
      // Only direct text, not descendants, comments or pure PHP statements.
      let at=r.end;
      for(const id of r.children){
        const child=scan.byId.get(id);if(!child)continue;
        if(textHit(at,child.start,range))return true;
        at=Math.max(at,child.closeEnd??child.end);
      }
      return textHit(at,r.closeStart,range);
    });
    if(hits)chosen.set(r.id,r);
  }
  // Evaluate empty ranges independently so a multicursor on indentation
  // is not lost when another cursor already found an element.
  for(const range of ranges)if(range.start===range.end){
    const exact=sourceSyncExactCaret(parsed,range.start);
    if(!exact){const nearby=sourceSyncCaretLine(parsed,range.start);if(nearby)chosen.set(nearby.id,nearby);}
  }
  return [...chosen.values()];
}
function sourceSyncExactCaret(parsed,offset){
  const {masked,scan,records}=parsed;
  for(const r of records){
    if(offset>=r.start&&offset<r.end||r.closeStart!==null&&offset>=r.closeStart&&offset<r.closeEnd)return true;
    if(r.closeStart===null||offset<r.end||offset>=r.closeStart||/[\s\uE000]/.test(masked[offset]||' '))continue;
    if(!r.children.some(id=>{const c=scan.byId.get(id);return c&&offset>=c.start&&offset<(c.closeEnd??c.end);}))return true;
  }
  return false;
}
function sourceSyncReadGraph(session,route,rendered){
  const workspace=fs.realpathSync(session.rootDir);
  const root=fs.realpathSync(session.phpMode?session.phpDocumentRoot:session.rootDir);
  if(!isInside(workspace,root)||typeof route!=='string'||!route.startsWith('/')||route.startsWith('//'))return null;
  const segments=decodeURIComponent(route).split('/').filter(Boolean);
  if(segments.some(s=>s.startsWith('.')||s.includes('\\')||s.includes('\0')||s.includes(':')))return null;
  const valid=file=>{
    try{const real=fs.realpathSync(file),rel=path.relative(workspace,real);
      if(!isInside(workspace,real)||!fs.statSync(real).isFile()||!/\.(?:php|phtml|inc|html?)$/i.test(real)||rel.split(path.sep).some(s=>s.startsWith('.')||['vendor','node_modules'].includes(s.toLowerCase())))return null;
      return real;
    }catch(_){return null;}
  };
  const roots=new Set([root]);
  if(session.phpMode&&session.phpBackend?.existing){
    const explicit=String(vscode.workspace.getConfiguration('visualWebBuilderDev',vscode.Uri.file(session.entryHtml)).get('phpDocumentRoot','')||'').trim();
    if(!explicit){try{const candidate=fs.realpathSync(path.join(root,'public'));if(isInside(root,candidate)&&fs.statSync(candidate).isDirectory())roots.add(candidate);}catch(_){}}
  }
  const pages=new Set();
  for(const dir of roots){
    let target=path.join(dir,...segments);
    try{if(fs.statSync(target).isDirectory())target=path.join(target,session.phpMode?'index.php':'index.html');}catch(_){}
    const file=valid(target);if(file&&isInside(dir,file))pages.add(file);
  }
  if(pages.size!==1)return null;
  const page=[...pages][0],files=new Map();let total=0;
  function visit(file,depth){
    if(files.has(file))return;
    if(depth>10||files.size>=32)throw Error('Modèles trop complexes pour Source Sync.');
    const bytes=fs.statSync(file).size;total+=bytes;if(bytes>512000||total>1000000)throw Error('Modèles trop volumineux.');
    const text=fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'');
    files.set(file,{text,hash:sourceSyncHash(text)});
    if(!session.phpMode)return;
    const {includes}=phpMarkupMask(text);
    for(const inc of includes){
      const base=inc.base&&/^dirname/i.test(inc.base)?path.dirname(path.dirname(file)):path.dirname(file);
      const candidate=inc.base?path.resolve(base,'.'+(inc.value.startsWith('/')?inc.value:'/'+inc.value)):path.resolve(base,inc.value);
      if(!isInside(workspace,candidate))continue;
      const next=valid(candidate);if(next)visit(next,depth+1);
    }
  }
  visit(page,0);
  if(!session.phpMode&&files.get(page).text!==rendered.replace(/^\uFEFF/,''))return null;
  return {page,files};
}
function sourceSyncCapture(session,html,route){
  if(!session||session.disposed||typeof html!=='string'||html.length>512000||!route)return null;
  try{
    const graph=sourceSyncReadGraph(session,route,html);if(!graph)return null;
    const token=crypto.randomBytes(16).toString('hex');
    const renders=session.sourceSyncRenders??=new Map();
    renders.set(token,{...graph,token,html,phpMode:session.phpMode});
    while(renders.size>4){const key=[...renders.keys()].find(k=>k!==session.sourceSyncActive);if(!key)break;renders.delete(key);}
    return token;
  }catch(_){return null;}
}
function sourceSyncAttributes(parsed,r){
  const opening=parsed.masked.slice(r.start,r.end),values={};
  for(const name of PHP_MARKUP_ATTRS){
    const value=getAttributeValue(opening,name);
    values[name]=value!==null&&value!==undefined?value:null;
  }
  let literal=null;
  if(r.closeStart!==null&&!r.children.length){
    const body=parsed.masked.slice(r.end,r.closeStart);
    if(!body.includes(PHP_MARKUP_MASK)&&!body.includes('<'))literal=phpMarkupText(body);
  }
  return {tag:r.tagName,opening,values,literal};
}
function sourceSyncCompatible(source,actual){
  if(source.tag!==actual.tag)return false;
  for(const name of PHP_MARKUP_ATTRS){
    const a=source.values[name],b=actual.values[name];
    if(a?.includes(PHP_MARKUP_MASK)||a===null&&source.opening.includes(PHP_MARKUP_MASK))continue;
    const left=a===null?null:phpMarkupDecode(a),right=b===null?null:phpMarkupDecode(b);
    if(name==='class'){if(phpMarkupClasses(left||'')!==phpMarkupClasses(right||''))return false;}
    else if(left!==right)return false;
  }
  return source.literal===null||source.literal===actual.literal;
}
function sourceSyncIdentity(d){
  return PHP_MARKUP_ATTRS.some(k=>d.values[k]&&!d.values[k].includes(PHP_MARKUP_MASK))||!!d.literal;
}
function sourceSyncDescribe(parsed,r){
  const chain=[];let p=r;
  while(p&&chain.length<10){chain.push(sourceSyncAttributes(parsed,p));p=parsed.scan.byId.get(p.parentId);}
  return {id:r.id,chain};
}
function sourceSyncPhpMatch(template,actual){
  if(template.chain.length>actual.chain.length)return false;
  if(!template.chain.every((p,i)=>sourceSyncCompatible(p,actual.chain[i])))return false;
  // Dynamic leaf markup (e.g. foreach links) must have a literal anchor in
  // its source ancestry or a full, at least two-level document chain.
  return template.chain.some(sourceSyncIdentity)||template.chain.length>=3;
}
function sourceSyncFileEntry(snapshot,file){
  const key=previewFileKey(file);
  for(const [name,entry] of snapshot.files)if(previewFileKey(name)===key)return {name,entry};
  return null;
}
function sourceSyncResolve(snapshot,file,ranges){
  const match=sourceSyncFileEntry(snapshot,file);if(match)file=match.name;
  const selected=match?.entry;if(!selected)return {ids:[],reason:'Ce fichier ne participe pas à cet aperçu.'};
  for(const [name,entry] of snapshot.files){
    try{if(sourceSyncHash(fs.readFileSync(name,'utf8').replace(/^\uFEFF/,''))!==entry.hash)return {ids:[],reason:'Le code a changé : actualise l’aperçu puis réessaie.'};}
    catch(_){return {ids:[],reason:'Un fichier source a disparu : actualise l’aperçu.'};}
  }
  if(!Array.isArray(ranges)||!ranges.length||ranges.length>64||ranges.some(r=>!Number.isInteger(r.start)||!Number.isInteger(r.end)||r.start<0||r.end<r.start||r.end>selected.text.length))return {ids:[],reason:'Sélection source invalide.'};
  const parsed=sourceSyncRecords(selected.text,snapshot.phpMode),targets=sourceSyncTouched(parsed,ranges);
  if(!targets.length)return {ids:[],reason:'Aucune balise HTML complète et identifiable dans cette sélection.'};
  if(targets.length>SOURCE_SYNC_MAX)return {ids:[],reason:'Sélection trop grande : limite de 120 éléments.'};
  if(!snapshot.phpMode)return {ids:targets.map(r=>r.id),sourceCount:targets.length,missing:0};
  const templates=[];
  for(const [name,entry] of snapshot.files){
    const p=name===file?parsed:sourceSyncRecords(entry.text,true);
    for(const r of p.records)templates.push({...sourceSyncDescribe(p,r),file:name});
    if(templates.length>1800)return {ids:[],reason:'Trop de balises PHP à comparer de façon fiable.'};
  }
  const rendered=sourceSyncRecords(snapshot.html,false);
  if(rendered.records.length>1800)return {ids:[],reason:'DOM PHP trop volumineux pour cette version de Source Sync.'};
  const wanted=new Set(targets.map(r=>r.id)),found=new Set(),ids=[];
  const byTag=new Map();for(const t of templates){const tag=t.chain[0].tag;if(!byTag.has(tag))byTag.set(tag,[]);byTag.get(tag).push(t);}
  for(const r of rendered.records){
    const actual=sourceSyncDescribe(rendered,r),matches=(byTag.get(r.tagName)||[]).filter(t=>sourceSyncPhpMatch(t,actual));
    if(matches.length!==1)continue;
    const match=matches[0];
    if(match.file===file&&wanted.has(match.id)){ids.push(r.id);found.add(match.id);}
    if(ids.length>SOURCE_SYNC_MAX)return {ids:[],reason:'Plus de 120 occurrences : réduis ta sélection.'};
  }
  return {ids,sourceCount:targets.length,missing:targets.length-found.size,reason:ids.length?'':'Aucune occurrence PHP rendue et non ambiguë n’a été identifiée.'};
}
function sourceSyncCandidates(file,text,ranges){
  const candidates=[],related=[];let reason='Aucun aperçu correspondant.';
  for(const session of previewSessions.values()){
    if(session.disposed||!session.panel)continue;
    const snapshot=session.sourceSyncRenders?.get(session.sourceSyncActive);
    const match=snapshot&&sourceSyncFileEntry(snapshot,file);
    const entryMatches=previewFileKey(session.entryHtml)===previewFileKey(file);
    if(!match&&!entryMatches)continue;
    related.push({session,snapshot,match,entryMatches});
    if(!match){reason='Aperçu en cours de chargement ou autre page affichée.';continue;}
    if(match.entry.text!==text){reason='Le code ne correspond plus au rendu.';continue;}
    const result=sourceSyncResolve(snapshot,file,ranges);
    if(result.ids.length)candidates.push({session,snapshot,result});else if(result.reason)reason=result.reason;
  }
  return {candidates,related,reason};
}
async function sourceSyncWait(session,file,previous=null,timeout=12000){
  const deadline=Date.now()+timeout;
  while(!session.disposed&&Date.now()<deadline){
    const token=session.sourceSyncActive,snapshot=session.sourceSyncRenders?.get(token);
    if(token&&token!==previous&&snapshot&&sourceSyncFileEntry(snapshot,file))return snapshot;
    await new Promise(resolve=>setTimeout(resolve,80));
  }
  return null;
}
let sourceSyncEditorSerial=0;
async function sourceSyncFromEditor(){
  const warn=message=>vscode.window.showWarningMessage('VWB Source Sync · '+message);
  try{
    if(!vscode.workspace.isTrusted)return warn('Le workspace doit être approuvé.');
    const editor=vscode.window.activeTextEditor,doc=editor?.document;
    if(!doc||doc.uri.scheme!=='file'||!/\.(?:php|phtml|inc|html?)$/i.test(doc.uri.fsPath))return warn('Ouvre un fichier HTML ou PHP.');
    if(doc.isDirty)return warn('Enregistre le fichier puis actualise l’aperçu.');
    const file=fs.realpathSync(doc.uri.fsPath),text=doc.getText();
    const ranges=editor.selections.map(s=>({start:doc.offsetAt(s.start),end:doc.offsetAt(s.end)}));
    const serial=++sourceSyncEditorSerial;
    const current=()=>serial===sourceSyncEditorSerial&&!doc.isDirty&&doc.getText()===text;
    const parsed=sourceSyncRecords(text,/\.(?:php|phtml|inc)$/i.test(file));
    if(!sourceSyncTouched(parsed,ranges).length)return warn('Aucune balise HTML complète et identifiable à cet emplacement.');
    let lookup=sourceSyncCandidates(file,text,ranges);
    if(!lookup.candidates.length){
      // A stale existing view is refreshed once. A source file that is not
      // part of any open view gets its own normal VWB preview automatically.
      const related=lookup.related.find(x=>x.entryMatches)||lookup.related.find(x=>x.match&&(!x.snapshot||x.match.entry.text!==text||lookup.reason.includes('actualise')));
      if(related){
        const {session,snapshot,entryMatches,match}=related;
        if(!session.panel.visible)session.panel.reveal(undefined,true);
        const previous=session.sourceSyncActive;
        if(!match||match.entry.text!==text||lookup.reason.includes('actualise')){
          const sent=await session.panel.webview.postMessage({command:'source-sync-refresh',entry:entryMatches&&!match});
          if(!sent)return warn('Aperçu indisponible.');
          vscode.window.setStatusBarMessage('VWB Source Sync · actualisation de l’aperçu…',4000);
          await sourceSyncWait(session,file,previous);
        }
      }else if(!lookup.related.length&&/\.(?:html?|php)$/i.test(file)){
        vscode.window.setStatusBarMessage('VWB Source Sync · ouverture de l’aperçu…',4000);
        const session=await openPreviewForUri(doc.uri,{viewColumn:vscode.ViewColumn.Beside,preserveFocus:true});
        await sourceSyncWait(session,file);
      }
      if(!current())return;
      lookup=sourceSyncCandidates(file,text,ranges);
    }
    const {candidates,reason}=lookup;
    if(!candidates.length)return warn(reason==='Aucun aperçu correspondant.'?'Impossible de retrouver ce fichier dans un aperçu VWB.':reason);
    let chosen=candidates[0];
    if(candidates.length>1){
      const rows=candidates.map(c=>({label:c.session.panel.title||path.basename(c.session.entryHtml),description:c.session.id===activeSessionId?'Aperçu actif':path.basename(c.snapshot.page),detail:c.result.ids.length+' occurrence(s) · '+path.relative(c.session.rootDir,c.snapshot.page),candidate:c}));
      const picked=await vscode.window.showQuickPick(rows,{placeHolder:'Dans quel aperçu localiser la sélection ?'});if(!picked)return;chosen=picked.candidate;
    }
    const {session,snapshot,result}=chosen;
    if(!current())return;
    if(session.disposed||session.sourceSyncActive!==snapshot.token)return warn('Le document a changé : recommence la localisation.');
    const panel=session.panel;
    // Explicit navigation to the preview, not automatic activation on a DM edit.
    if(!panel.visible||!session.detached)panel.reveal(undefined,false);
    const id=crypto.randomBytes(12).toString('hex');session.sourceSyncRequest={id,token:snapshot.token,at:Date.now()};
    const sent=await panel.webview.postMessage({command:'source-sync-select',id,token:snapshot.token,ids:result.ids,missing:result.missing});
    if(!sent){session.sourceSyncRequest=null;return warn('Aperçu indisponible : ouvre-le puis réessaie.');}
    vscode.window.setStatusBarMessage('VWB Source Sync · localisation de '+result.ids.length+' élément(s)…',2500);
  }catch(error){return warn(String(error.message||error));}
}
