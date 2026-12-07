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
