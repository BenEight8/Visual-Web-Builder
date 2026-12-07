// PHP DEV.2: only explicit, unambiguous rules in local plain CSS files.
// No generic HTML/style/gesture endpoints are enabled for PHP sessions.
function phpCssCanonicalFile(filePath) {
  const realRoot=fs.realpathSync(rootDir), realFile=fs.realpathSync(filePath);
  const relative=path.relative(realRoot,realFile);
  if(!isInside(realRoot,realFile)||!isInside(rootDir,filePath)||!/^.+\.css$/i.test(relative)||PHP_SOURCE_RE.test(realFile)||relative.split(path.sep).some(s=>s.startsWith('.'))||!fs.statSync(realFile).isFile())throw new Error('Seule une feuille CSS locale du projet est modifiable.');
  return realFile;
}
function phpCssUrl(href) {
  const expected='http://127.0.0.1:'+serverPort;
  const url=new URL(String(href||''),expected);
  if(url.origin!==expected||url.username||url.password)throw new Error('Feuille externe protégée.');
  const segments=decodeURIComponent(url.pathname).split('/').filter(Boolean);
  if(!segments.length||segments.some(s=>s.startsWith('.')||s.includes('\\')||s.includes('\0'))||!/^.+\.css$/i.test(segments.at(-1)))throw new Error('Chemin CSS non autorisé.');
  for(const key of ['__vwb_live','__vwb_soft','__vwbv'])url.searchParams.delete(key);
  return {url,segments};
}
// A broken relative stylesheet on an included PHP fragment may retain the
// fragment directory in its URL. Only remove leading directories, keep the
// complete asset subpath, and refuse ambiguous or out-of-root candidates.
function phpCssRelativeFallback(documentRoot,segments) {
  const root=fs.realpathSync(documentRoot);
  if(!Array.isArray(segments)||segments.length<3||segments.length>12||segments.some(s=>!s||s.startsWith('.')||s.includes('\\')||s.includes('/')||s.includes('\0'))||!/^.+\.css$/i.test(segments.at(-1)))return null;
  try{fs.lstatSync(path.join(root,...segments));return null;}catch(e){if(!['ENOENT','ENOTDIR'].includes(e.code))return null;}
  const matches=new Map();
  for(let i=1;i<=segments.length-2;i++){
    const parts=segments.slice(i);
    try{const file=phpCssCanonicalFile(path.join(root,...parts));if(isInside(root,file))matches.set(file,{file,pathname:'/'+parts.map(encodeURIComponent).join('/')});}catch(_){}
  }
  return matches.size===1?[...matches.values()][0]:null;
}
async function phpCssResolve(href,documentRoot,backend) {
  const {url,segments}=phpCssUrl(href);
  const primary=fs.realpathSync(documentRoot);
  const roots=new Set([primary]);
  // Apache DUMP_RUN_CFG reports the main root, not necessarily a vhost's
  // DocumentRoot. Only consider bounded, conventional local roots; never
  // search the entire project or guess a match by its filename alone.
  if(backend?.existing){
    const workspace=fs.realpathSync(rootDir);
    const explicit=String(vscode.workspace.getConfiguration('visualWebBuilderDev',vscode.Uri.file(entryHtml)).get('phpDocumentRoot','')||'').trim();
    const permitted=dir=>isInside(workspace,dir)&&(!explicit||isInside(primary,dir));
    for(const candidate of [path.join(primary,'public'),path.join(workspace,'www','public'),path.join(workspace,'public')]){
      try{const real=fs.realpathSync(candidate);if(permitted(real)&&fs.statSync(real).isDirectory())roots.add(real);}catch(_){}
    }
    for(let dir=path.dirname(fs.realpathSync(entryHtml));isInside(workspace,dir);dir=path.dirname(dir)){
      if(path.basename(dir).toLowerCase()==='public'&&permitted(dir))roots.add(dir);
      if(dir===workspace)break;
    }
  }
  const candidates=new Set();
  for(const root of roots){
    try{const file=phpCssCanonicalFile(path.join(root,...segments));if(isInside(root,file))candidates.add(file);}catch(_){}
  }
  if(!candidates.size&&!backend?.existing){const fallback=phpCssRelativeFallback(primary,segments);if(fallback)candidates.add(fallback.file);}
  if(!candidates.size)throw new Error('Feuille CSS locale introuvable : '+url.pathname+'. Vérifie le chemin relatif du lien CSS et la racine web (phpDocumentRoot, par ex. www/public).');
  if(!backend?.existing)return phpCssOpen([...candidates][0]).then(result=>({...result,file:[...candidates][0]}));
  const served=await phpGatewayRequest(backend,url.pathname+url.search,{host:'127.0.0.1:'+backend.port,accept:'text/css','cache-control':'no-cache','pragma':'no-cache'});
  if(served.status!==200||!/^text\/css(?:;|$)/i.test(String(served.headers['content-type']||'')))throw new Error('Apache ne renvoie pas une feuille CSS valide : '+url.pathname+'.');
  const matches=[...candidates].filter(file=>fs.statSync(file).size<=8000000&&fs.readFileSync(file).equals(served.body));
  if(matches.length!==1)throw new Error(matches.length?'Plusieurs fichiers CSS locaux identiques : configure la racine web exacte.':'CSS servi différent du fichier local : vérifie phpDocumentRoot, le cache ou le pipeline de compilation.');
  const file=matches[0],result=await phpCssOpen(file);
  // VS Code can hold a stale buffer: never edit if its text differs from
  // the fresh upstream response (except a UTF-8 BOM stripped by VS Code).
  if(result.css!==served.body.toString('utf8').replace(/^\uFEFF/,''))throw new Error('Le document CSS ouvert diffère du fichier servi. Recharge le fichier dans VS Code.');
  return {...result,file};
}
async function phpCssOpen(file) {
  const doc=await vscode.workspace.openTextDocument(vscode.Uri.file(file));
  if(doc.isDirty)throw new Error('Enregistre d’abord cette feuille CSS dans VS Code.');
  const css=doc.getText();
  if(css.length>2000000||/<\?(?:php|=)?/i.test(css))throw new Error('Feuille CSS trop volumineuse ou contenant du PHP.');
  return {doc,css};
}
function phpCssDigest(css){return crypto.createHash('sha256').update(css).digest('hex');}
function phpCssRule(css,selector,ancestors,ordinal,occurrences) {
  if(typeof selector!=='string'||!selector.trim()||selector.length>1500||!Array.isArray(ancestors)||ancestors.length>8||ancestors.some(a=>typeof a!=='string'||!/^@(media|supports|layer|container)\b/i.test(a)))throw new Error('Sélecteur ou contexte CSS non pris en charge.');
  const rules=scanCssRules(css).filter(r=>normalizeSelectorKey(r.selector)===normalizeSelectorKey(selector)&&sameStringArray(r.ancestors,ancestors.map(normalizeCssHeader)));
  if(!rules.length)throw new Error('Règle CSS absente dans la feuille locale : recharge la page ou vérifie le sélecteur.');
  const explicit=Number.isInteger(ordinal)&&Number.isInteger(occurrences)&&occurrences===rules.length&&ordinal>=0&&ordinal<occurrences;
  if((ordinal!==undefined||occurrences!==undefined)&&!explicit)throw new Error('Occurrences CSS différentes du navigateur : recharge la feuille avant de modifier.');
  if(rules.length!==1&&!explicit)throw new Error('Plusieurs règles CSS identiques : sélectionne une occurrence précise.');
  const rule=rules[explicit?ordinal:0],body=css.slice(rule.bodyStart,rule.bodyEnd);
  // CSS nesting and exotic constructs require a full parser, not a heuristic.
  if(/[{}]/.test(body))throw new Error('Règle imbriquée ou complexe : édition protégée.');
  return {rule,body};
}
function phpCssValidateValue(value) {
  if(typeof value!=='string'||!value.trim()||value.length>1500||/[{};\\\r\n\0]/.test(value)||/\/\*|\*\//.test(value))throw new Error('Valeur CSS vide ou complexe : utilise l’éditeur de code.');
  let quote='',depth=0;
  for(const c of value){if(quote){if(c===quote)quote='';continue;}if(c==='"'||c==="'"){quote=c;continue;}if(c==='(')depth++;if(c===')'&&--depth<0)throw new Error('Parenthèses CSS invalides.');}
  if(quote||depth!==0)throw new Error('Valeur CSS incomplète.');
}
async function phpCssRequest(payload,write,reveal=false,documentRoot=rootDir,backend=null) {
  try {
    if(vscode.workspace.isTrusted!==true||!PHP_ENTRY_RE.test(entryHtml||''))throw new Error('Session PHP non autorisée.');
    const {file,doc,css}=await phpCssResolve(payload.href,documentRoot,backend);
    if(payload.createRule===true){
      // Explicitly create a new top-level rule, never write PHP or invent a DOM mapping.
      const selector=String(payload.selector||'');
      if(!/^(?:#[A-Za-z_][A-Za-z0-9_-]*|\.[A-Za-z_][A-Za-z0-9_-]*|[a-z][a-z0-9-]*)$/.test(selector)||reveal)throw new Error('Sélecteur simple et stable nécessaire.');
      if(scanCssRules(css).some(r=>normalizeSelectorKey(r.selector)===normalizeSelectorKey(selector)))throw new Error('Cette règle existe déjà : sélectionne-la après actualisation.');
      if(!write)return {ok:true,file:toWebPath(path.relative(fs.realpathSync(rootDir),file)),digest:phpCssDigest(css)};
      if(payload.digest!==phpCssDigest(css))throw new Error('La feuille CSS a changé : relis-la avant de créer la règle.');
      // Only append to a balanced plain stylesheet. Do not repair malformed CSS.
      let depth=0,quote='',comment=false,escape=false;
      for(let i=0;i<css.length;i++){const c=css[i],n=css[i+1];if(comment){if(c==='*'&&n==='/'){comment=false;i++;}continue;}if(escape){escape=false;continue;}if(c==='\\'){escape=true;continue;}if(quote){if(c===quote)quote='';continue;}if(c==='"'||c==="'"){quote=c;continue;}if(c==='/'&&n==='*'){comment=true;i++;continue;}if(c==='{')depth++;if(c==='}'&&--depth<0)throw new Error('Feuille CSS non équilibrée.');}
      if(depth||quote||comment||escape)throw new Error('Feuille CSS non équilibrée.');
      const prefix=css.endsWith('\n')?'\n':'\n\n',next=css+prefix+selector+' {\n}\n';
      return await applyDocumentMutation(file,next,{label:'CSS PHP · création de règle',detail:selector,highlightStart:css.length+prefix.length,highlightEnd:css.length+prefix.length+selector.length},{expectedBefore:css,minimalEdit:true,requireClean:true});
    }
    const {rule,body}=phpCssRule(css,payload.selector,payload.ancestors||[],payload.ordinal,payload.occurrences);
    const declarations=scanCssDeclarations(body);
    const props=declarations.map(d=>({property:d.property,value:body.slice(d.valueStart,d.valueEnd)}));
    const line=doc.positionAt(rule.start).line+1;
    if(reveal){if(payload.digest!==phpCssDigest(css))throw new Error('La feuille CSS a changé. Relis la règle avant d’ouvrir sa source.');
      const ok=await revealChangeLocation({filePath:file,highlightStart:rule.start,highlightEnd:rule.open});
      return {ok,file:path.basename(file),line,error:ok?'':'Impossible d’ouvrir la règle dans VS Code.'};}
    if(!write)return {ok:true,file:toWebPath(path.relative(fs.realpathSync(rootDir),file)),line,digest:phpCssDigest(css),properties:props};
    if(payload.digest!==phpCssDigest(css))throw new Error('La feuille CSS a changé. Recharge la règle avant de l’éditer.');
    const changes=Array.isArray(payload.changes)?payload.changes:[{property:payload.property,value:payload.value}];
    if(!changes.length||changes.length>40)throw new Error('Lot CSS invalide.');
    let nextBody=body,highlight=0;const seen=new Set();
    for(const change of changes){
      const property=String(change?.property||''),value=String(change?.value??'').trim();
      if(!isSafeCssProperty(property)||seen.has(property.toLowerCase()))throw new Error('Propriété CSS invalide ou dupliquée.');seen.add(property.toLowerCase());
      if(value)phpCssValidateValue(value);
      const decl=scanCssDeclarations(nextBody),matches=decl.filter(d=>d.property.toLowerCase()===property.toLowerCase());
      if(matches.length>1)throw new Error('Déclaration dupliquée : édite-la directement dans le code.');
      if(matches.length){const d=matches[0];if(/\/\*/.test(nextBody.slice(d.propertyStart,d.valueEnd)))throw new Error('Déclaration commentée : édition protégée.');highlight=d.propertyStart;if(value)nextBody=nextBody.slice(0,d.valueStart)+value+nextBody.slice(d.valueEnd);else{let end=d.valueEnd;while(/[ \t]/.test(nextBody[end]||''))end++;if(nextBody[end]===';')end++;nextBody=nextBody.slice(0,d.propertyStart)+nextBody.slice(end);}}
      else if(value){const end=nextBody.trimEnd().length,core=nextBody.slice(0,end),tail=nextBody.slice(end);if(core.trim()&&!core.endsWith(';')&&!decl.length)throw new Error('Corps CSS complexe : ajout protégé.');const separator=core.trim()&&!core.endsWith(';')?';':'';const insertion=separator+'\n'+inferDeclarationIndent(nextBody)+property+': '+value+';';nextBody=core+insertion+(tail.includes('\n')?tail:'\n'+tail);highlight=end+separator.length+1+inferDeclarationIndent(nextBody).length;}
    }
    const next=css.slice(0,rule.bodyStart)+nextBody+css.slice(rule.bodyEnd);
    const detail=changes.map(c=>c.property+': '+c.value).join(' · ');
    return await applyDocumentMutation(file,next,{label:changes.length===1?'CSS PHP · '+changes[0].property:'CSS PHP · modification groupée',detail:payload.selector+' · '+detail,highlightStart:rule.bodyStart+highlight,highlightEnd:rule.bodyStart+highlight+String(changes.at(-1).property).length},{expectedBefore:css,minimalEdit:true,requireClean:true});
  } catch(error){return {ok:false,error:String(error.message||error),version:changeVersion,...historyState()};}
}
async function phpCssHistoryPatch(item,direction) {
  try {
    const file=phpCssCanonicalFile(item.filePath);if(file!==item.filePath)throw new Error('Chemin CSS modifié.');
    const {css}=await phpCssOpen(file);
    const expected=direction==='undo'?item.after:item.before,next=direction==='undo'?item.before:item.after;
    if(css!==expected)throw new Error('La feuille CSS a changé depuis cette action. Annulation/rétablissement protégé : rien n’a été écrasé.');
    return await applyDocumentMutation(file,next,{label:(direction==='undo'?'Annulation':'Rétablissement')+' · '+item.label,detail:item.detail,highlightStart:item.highlightStart,highlightEnd:item.highlightEnd},{record:false,expectedBefore:css,minimalEdit:true,requireClean:true});
  }catch(error){return {ok:false,error:String(error.message||error),version:changeVersion,...historyState()};}
}
