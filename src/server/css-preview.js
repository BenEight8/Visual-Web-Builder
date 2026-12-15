'use strict';
// A synthetic document only. CSS is parsed by Chromium, not interpolated into
// HTML, and each visual specimen has an independent shadow tree.
function cssPreviewClient(source,usage){
  const grid=document.getElementById('css-preview-rules'),summary=document.getElementById('css-preview-summary');
  const sheet=new CSSStyleSheet();
  try{sheet.replaceSync(source);}catch(_){summary.textContent='Impossible de lire la feuille CSS.';return;}
  const rows=[],keyframes=[],variables=[],MAX=180;
  const normalize=s=>s.trim().replace(/\s+/g,' ').replace(/\s*,\s*/g,',');
  // Find source lines where the exact normalized rule header can be recognized.
  // Ignore comments and strings while scanning block boundaries.
  const headers=new Map(),headerParser=new CSSStyleSheet();let start=0,quote='',comment=false,escape=false,depth=0;
  const canonicalHeader=raw=>{
    const value=raw.trim();if(!value)return '';
    try{
      headerParser.insertRule(value+'{}',0);
      const rule=headerParser.cssRules[0],key=rule.selectorText||rule.cssText.slice(0,rule.cssText.indexOf('{')).trim();
      headerParser.deleteRule(0);return normalize(key||value);
    }catch(_){return normalize(value);}
  };
  const takeLine=header=>headers.get(normalize(header))?.shift();
  for(let i=0;i<source.length;i++){
    const c=source[i],n=source[i+1];
    if(comment){if(c==='*'&&n==='/'){comment=false;i++;}continue;}
    if(quote){if(escape){escape=false;continue;}if(c==='\\'){escape=true;continue;}if(c===quote)quote='';continue;}
    if(c==='/'&&n==='*'){comment=true;i++;continue;}
    if(c==='"'||c==="'"){quote=c;continue;}
    if(c==='\\'){i++;continue;}if(c==='('||c==='['){depth++;continue;}if(c===')'||c===']'){depth=Math.max(0,depth-1);continue;}if(depth)continue;
    if(c==='{'){
      const raw=source.slice(start,i).replace(/\/\*[\s\S]*?\*\//g,m=>m.replace(/[^\n]/g,' '));
      const first=raw.search(/\S/),name=canonicalHeader(raw);
      if(name&&first>=0){const line=1+(source.slice(0,start+first).match(/\n/g)||[]).length;if(!headers.has(name))headers.set(name,[]);headers.get(name).push(line);}
      start=i+1;
    }else if(c==='}'||c===';')start=i+1;
  }
  function visit(rules,contexts=[]){
    for(const rule of rules){
      if(rule.type===CSSRule.KEYFRAMES_RULE){keyframes.push(rule.cssText);rows.push({kind:'keyframes',selector:'@keyframes '+rule.name,style:null,contexts,animation:rule.name,line:takeLine('@keyframes '+rule.name)});continue;}
      if(rule.selectorText&&rule.style){
        const selector=rule.selectorText,entry={kind:'rule',selector,style:rule.style,contexts,line:takeLine(selector)};
        rows.push(entry);
        if(/^(?:\s*:root\s*|\s*html\s*)$/.test(selector)&&!contexts.length)variables.push(rule.style);
        if(rule.cssRules?.length)visit(rule.cssRules,[...contexts,selector]);
        continue;
      }
      if(rule.cssRules){const label=rule.cssText.slice(0,rule.cssText.indexOf('{')).trim();visit(rule.cssRules,[...contexts,label]);}
      else {const header=rule.cssText.split('{')[0].trim();rows.push({kind:'other',selector:header.slice(0,180),contexts,style:rule.style||null,line:takeLine(header)});}
    }
  }
  visit(sheet.cssRules);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
  // Match literal selector components, not runtime PHP or a complete DOM cascade.
  // Never confuse a count of a class with a count of full complex selector matches.
  const fileRows=Array.isArray(usage?.files)?usage.files:[];
  const byToken=new Map(),fileById=new Map(fileRows.map(f=>[f.id,f]));
  for(const file of fileRows)for(const [token,count,line] of file.tokens||[]){
    if(!byToken.has(token))byToken.set(token,[]);
    byToken.get(token).push({file,count,line});
  }
  const matchedFiles=new Set(fileRows.map(f=>f.id));
  const selectorTokens=selector=>{
    const tokens=new Set();
    // Attributes are counted by presence; value constraints are not inferred.
    const input=selector.replace(/\[\s*([a-z_:][\w:.-]*)[^\]]*\]/gi,(_,name)=>{tokens.add('['+name.toLowerCase()+']');return ' ';})
      .replace(/::?[\w-]+/g,' ').replace(/\\[\s\S]/g,' ');
    for(const m of input.matchAll(/([.#][\w-]+)|(?:^|[\s>+~,(])([a-z][\w-]*|\*)/gi)){
      const token=m[1]||m[2]?.toLowerCase();if(token)tokens.add(token);
    }
    if(/(^|[,\s]):root\b/.test(selector))tokens.add('html');
    return [...tokens];
  };
  let currentPopover=null;
  function usagePopover(label,entries,summaryText,top=false,token=''){
    const wrap=el('span','css-usage-wrap'),button=el('button','css-usage-trigger',label),panel=el('div','css-usage-popover');
    button.type='button';button.setAttribute('aria-expanded','false');button.setAttribute('aria-label',summaryText);panel.inert=true;
    if(token)panel.append(el('div','css-usage-token',token));
    panel.append(el('div','css-usage-title',summaryText));
    if(!entries.length)panel.append(el('div','css-usage-empty','Aucune occurrence statique trouvée.'));
    for(const entry of entries){
      const link=el('button','css-usage-file');link.type='button';
      link.append(el('span','css-usage-path',entry.file.path),el('span','css-usage-count',entry.count!=null?entry.count+' ×':entry.file.linked?'CSS chargé':entry.file.inherited?'Via inclusion':'Fichier inclus'));
      link.title=entry.file.path;
      link.addEventListener('click',()=>window.parent.postMessage({__vwbHost:'css-preview-source',fileId:entry.file.id,line:entry.line||1},'*'));
      panel.append(link);
    }
    let timer=0,fadeTimer=0,open=false;
    const close=()=>{clearTimeout(timer);if(!open)return;open=false;button.setAttribute('aria-expanded','false');panel.inert=true;
      // Preserve the stacking context until the last frame of the exit fade.
      wrap.classList.add('closing');wrap.classList.remove('open');clearTimeout(fadeTimer);
      fadeTimer=setTimeout(()=>{if(!open)wrap.classList.remove('closing');},210);
      if(currentPopover===close)currentPopover=null;
    };
    const show=()=>{clearTimeout(timer);clearTimeout(fadeTimer);if(open)return;if(currentPopover)currentPopover();currentPopover=close;open=true;button.setAttribute('aria-expanded','true');panel.inert=false;
      wrap.classList.remove('closing');wrap.classList.add('open');panel.style.left='0px';
      const r=panel.getBoundingClientRect(),right=Math.min(innerWidth,document.documentElement.clientWidth||innerWidth);
      if(r.right>right-8){const scale=wrap.getBoundingClientRect().width/Math.max(1,wrap.offsetWidth);panel.style.left=(-Math.max(0,Math.min(r.left-8,r.right-right+8))/Math.max(.1,scale))+'px';}
    };
    const schedule=()=>{clearTimeout(timer);timer=setTimeout(()=>{if(!wrap.matches(':hover')&&!wrap.querySelector(':focus-visible'))close();},120);};
    wrap.addEventListener('pointerenter',show);wrap.addEventListener('pointerleave',schedule);
    wrap.addEventListener('focusin',show);wrap.addEventListener('focusout',schedule);
    button.addEventListener('click',show);
    wrap.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();button.blur();}});
    wrap.append(button,panel);return wrap;
  }
  document.addEventListener('pointerdown',e=>{if(currentPopover&&!e.target.closest?.('.css-usage-wrap'))currentPopover();});
  function addUsage(identity,row){
    if(row.kind!=='rule')return;
    const tokens=selectorTokens(row.selector);if(!tokens.length)return;
    const group=el('div','css-usage-tokens');
    for(const token of tokens){
      const entries=byToken.get(token)||[],count=entries.reduce((n,e)=>n+e.count,0);
      const chip=usagePopover(count+' ×',entries,entries.length+' fichier'+(entries.length===1?'':'s')+' · '+count+' occurrence'+(count===1?'':'s'),false,token);chip.querySelector('button').setAttribute('aria-label',token+' : '+count+' occurrences');group.append(chip);
    }
    identity.append(group);
  }
  function animatedProperties(style){
    const details=el('div','css-preview-properties'),button=el('button','css-props-toggle','Propriétés CSS'),slide=el('div','css-props-slide'),inner=el('div','css-props-inner');
    button.type='button';button.setAttribute('aria-expanded','false');slide.inert=true;
    inner.append(el('pre','',style.cssText));slide.append(inner);details.append(button,slide);
    button.addEventListener('click',()=>{const open=!details.classList.contains('open');details.classList.toggle('open',open);button.setAttribute('aria-expanded',String(open));slide.inert=!open;});
    return details;
  }
  const declarations=(target,style)=>{
    if(!style)return;
    // Preserve shorthands containing var(), whose individual longhands can be empty in CSSOM.
    target.cssText=target.cssText+';'+style.cssText;
  };
  const neutral=s=>s.replace(/::(?:before|after|first-letter|first-line|marker|placeholder)\b/g,'').replace(/:(?:hover|focus-visible|focus-within|focus|active|visited|link|disabled|checked|enabled|target)\b/g,'').trim();
  const pickTag=selector=>{
    const tail=neutral(selector.split(',')[0]).split(/\s+|[>+~]/).filter(Boolean).pop()||'';
    const match=tail.match(/^[a-z][a-z0-9-]*/i),tag=match?.[0].toLowerCase();
    if(['button','a','input','textarea','select','label','p','span','h1','h2','h3','ul','ol','li','table','blockquote','article','section','nav','header','footer','div'].includes(tag))return tag;
    if(/button|btn/i.test(tail))return 'button';if(/title|heading/i.test(tail))return 'h2';return 'div';
  };
  function createCard(row,index){
    const article=el('article','css-preview-card');article.dataset.cssRule=String(index);
    const heading=el('div','css-preview-card-head'),identity=el('div','css-preview-identity');identity.append(el('code','css-preview-selector',row.selector));addUsage(identity,row);heading.append(identity);
    if(row.line){const go=el('button','css-preview-source','Ligne '+row.line);go.type='button';go.addEventListener('click',()=>window.parent.postMessage({__vwbHost:'css-preview-source',line:row.line},'*'));heading.append(go);}
    article.append(heading);
    if(row.contexts.length)article.append(el('div','css-preview-context',row.contexts.join(' · ')+' · contexte simulé'));
    const stage=el('div','css-preview-stage');article.append(stage);
    if(row.kind==='other'){stage.append(el('div','css-preview-muted','Règle déclarative : aucun élément visuel autonome.'));grid.append(article);return article;}
    const shadow=stage.attachShadow({mode:'open'}),baseStyle=el('style');
    baseStyle.textContent=':host{display:block;color:#182230;font:16px/1.5 system-ui} .canvas{min-height:84px;display:flow-root;position:relative;contain:layout paint;overflow:auto;padding:16px;box-sizing:border-box} .dummy{box-sizing:border-box;min-width:0} .child{padding:9px 12px;border:1px solid #9aafc9;background:#dce8f8;color:#182230;border-radius:4px} button,input,select,textarea{font:inherit}';
    shadow.append(baseStyle);
    const canvas=el('div','canvas');shadow.append(canvas);
    for(const vars of variables)declarations(canvas.style,vars);
    const tag=pickTag(row.selector),dummy=el(tag,'dummy');
    if(tag==='input'){dummy.placeholder='Exemple de champ';dummy.value='Texte exemple';}
    else if(tag==='textarea'){dummy.value='Texte exemple';}
    else if(tag==='select'){dummy.append(el('option','','Option exemple'));}
    else if(tag==='ul'||tag==='ol'){for(const v of ['Premier élément','Deuxième élément','Troisième élément'])dummy.append(el('li','',v));}
    else if(tag==='table'){const tr=el('tr');tr.append(el('td','','Cellule A'),el('td','','Cellule B'));dummy.append(tr);}
    else if(tag==='a'){dummy.href='#';dummy.addEventListener('click',e=>e.preventDefault());dummy.textContent='Lien exemple';}
    else dummy.textContent=tag==='button'?'Bouton exemple':/^h[1-3]$/.test(tag)?'Titre exemple':'Exemple de contenu';
    canvas.append(dummy);
    const base=neutral(row.selector);
    // Apply the matching normal rule before a simulated pseudo state.
    if(row.kind==='rule'&&base!==row.selector.trim())for(const other of rows){if(other.kind==='rule'&&normalize(other.selector)===normalize(base))declarations(dummy.style,other.style);}
    const pseudo=row.selector.match(/::(before|after|first-letter|first-line|marker|placeholder)\b/);
    if(pseudo){
      const ps=el('style');ps.textContent='.dummy::'+pseudo[1]+'{'+row.style.cssText+'}';shadow.append(ps);
      article.append(el('div','css-preview-context','Pseudo-élément simulé : ::'+pseudo[1]));
    }else if(row.kind==='rule')declarations(dummy.style,row.style);
    if(/:(?:hover|focus|active|disabled|checked|visited)\b/.test(row.selector))article.append(el('div','css-preview-context','État simulé · rendu permanent'));
    if(row.kind==='keyframes'){dummy.textContent='Animation exemple';dummy.style.cssText='display:inline-block;background:#2563eb;color:white;padding:12px 18px;border-radius:8px;animation-duration:2s;animation-iteration-count:infinite;animation-name:'+CSS.escape(row.animation);}
    if(keyframes.length){const animations=el('style');animations.textContent=keyframes.join('\n');shadow.append(animations);}
    grid.append(article);
    const display=getComputedStyle(dummy).display;
    if(/(?:flex|grid)/.test(display)&&!['input','select','textarea','table','ul','ol'].includes(tag)){
      dummy.replaceChildren(...['A','B','C'].map(v=>el('div','child',v)));
    }
    if(display==='none')article.append(el('div','css-preview-context','display: none · élément volontairement invisible'));
    if(row.style)article.append(animatedProperties(row.style));
    return article;
  }
  const input=document.getElementById('css-preview-search'),result=document.getElementById('css-preview-results');
  const cards=new Map();
  function filterRules(){
    if(currentPopover)currentPopover();
    const query=normalize(input.value);
    const matches=rows.map((row,index)=>({row,index})).filter(({row})=>!query||normalize(row.selector).includes(query));
    const visible=matches.slice(0,MAX),wanted=new Set(visible.map(x=>x.index));
    for(const child of [...grid.children])if(!wanted.has(Number(child.dataset.cssRule))||!child.hasAttribute('data-css-rule'))child.remove();
    for(const {row,index} of visible){
      let card=cards.get(index);if(!card){card=createCard(row,index);cards.set(index,card);}
      grid.append(card);
    }
    result.textContent=matches.length+' règle'+(matches.length===1?'':'s')+(matches.length>MAX?' · '+MAX+' premières affichées':'')+(query?' trouvée'+(matches.length===1?'':'s'):'');
    if(!matches.length){const empty=el('p','css-preview-empty','Aucune règle correspondante.');grid.append(empty);}
  }
  input.addEventListener('input',filterRules);filterRules();
  summary.textContent=rows.length?rows.length+' règle'+(rows.length>1?'s':'')+(rows.length>MAX?' · '+MAX+' premières affichées':'')+' · exemples isolés, contexte HTML simulé.':'Aucune règle CSS exploitable.';
  if(/@import\b/i.test(source))summary.textContent+=' Les imports ne sont pas chargés.';
  const top=document.getElementById('css-preview-usage');
  const entries=[...matchedFiles].map(id=>({file:fileById.get(id),line:1})).filter(x=>x.file).sort((a,b)=>a.file.path.localeCompare(b.file.path));
  top.append(usagePopover(entries.length+' fichier'+(entries.length===1?'':'s')+' repéré'+(entries.length===1?'':'s'),entries,'Fichiers chargeant ce CSS ou liés par inclusion',true),el('span','css-usage-note','Analyse statique · '+(usage?.scanned||0)+' fichiers examinés'+(usage?.limited?' · analyse limitée':'')+' · liens et inclusions PHP résolubles'+(usage?.unresolved?' · certains liens dynamiques non résolus':'')+'.'));
}
function renderCssPreview(source,name,usage={files:[],scanned:0,limited:false}){
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // JSON escaping prevents </script> and HTML injection, including CSS comments.
  const safe=JSON.stringify(String(source).slice(0,500000)).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  const safeUsage=JSON.stringify(usage).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(name)+' · CSS Preview</title><style>'+
  'body{margin:0;background:#f3f5f8;color:#172131;font:14px/1.5 system-ui,sans-serif}main{max-width:1180px;margin:auto;padding:30px 22px 220px}h1{font-size:25px;margin:0 0 4px}#css-preview-summary{color:#5d6b7b;margin:0 0 20px}#css-preview-rules{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:14px}.css-preview-card{background:white;border:1px solid #d5dce6;border-radius:12px;padding:12px;min-width:0;box-shadow:0 2px 6px #1721310b}.css-preview-card-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:9px}.css-preview-selector{font-size:13px;font-weight:650;overflow-wrap:anywhere;color:#273d5b}.css-preview-source{white-space:nowrap;cursor:pointer;border:1px solid #c5d5e8;background:#edf4fc;color:#244b78;padding:4px 8px;border-radius:6px}.css-preview-stage{min-height:84px;border:1px dashed #cbd6e3;border-radius:7px;overflow:hidden;background:#fafbfc;contain:layout paint}.css-preview-context,.css-preview-muted{font-size:11px;color:#64748b;margin:6px 0}.css-preview-muted{padding:12px}.css-preview-properties{margin-top:8px;color:#536579;font-size:12px}.css-preview-properties summary{cursor:pointer}.css-preview-properties pre{white-space:pre-wrap;overflow-wrap:anywhere;margin:6px 0 0;font:12px/1.5 monospace}.css-preview-card{align-self:start;position:relative}.css-preview-card:has(.css-usage-wrap.closing){z-index:4}.css-preview-card:has(.css-usage-wrap.open){z-index:5}.css-preview-identity{display:flex;flex:1;min-width:0;align-items:center;flex-wrap:wrap;gap:7px}.css-preview-selector{max-width:100%;min-width:0}.css-preview-source{flex-shrink:0;align-self:start}.css-usage-tokens{display:flex;flex-wrap:wrap;gap:5px;margin:0;max-width:100%}.css-usage-wrap{position:relative;display:inline-flex;max-width:100%}.css-usage-wrap.closing{z-index:5}.css-usage-wrap.open{z-index:6}.css-usage-trigger{font:600 11px/1.4 system-ui;color:#36587d;background:#edf3fa;border:1px solid #d3deeb;padding:3px 7px;border-radius:6px;cursor:pointer;overflow-wrap:anywhere;max-width:100%}.css-usage-trigger:hover,.css-usage-trigger:focus-visible{background:#dce9f8;border-color:#94b1d3}.css-usage-popover{position:absolute;top:calc(100% + 5px);left:0;min-width:190px;width:max-content;max-width:min(330px,80vw);max-height:250px;overflow:auto;background:#202936;color:#e9f1fb;border:1px solid #526780;border-radius:9px;padding:8px;box-shadow:0 9px 24px #17213145;opacity:0;visibility:hidden;transform:translateY(6px);pointer-events:none;transition:opacity .17s ease,transform .17s ease}.css-usage-wrap.closing>.css-usage-popover{visibility:visible;pointer-events:none}.css-usage-wrap.open>.css-usage-popover{opacity:1;visibility:visible;transform:translateY(0);pointer-events:auto}.css-usage-token{font:600 12px/1.4 monospace;color:#e9f1fb;padding:3px 4px 5px;overflow-wrap:anywhere;border-bottom:1px solid #526780;margin-bottom:3px}.css-usage-title{font:600 11px/1.4 system-ui;padding:3px 4px 6px;color:#c6d7ed}.css-usage-file{display:flex;width:100%;justify-content:space-between;align-items:center;gap:10px;text-align:left;background:transparent;border:0;color:inherit;padding:6px 5px;border-radius:5px;cursor:pointer;font:12px system-ui}.css-usage-file:hover,.css-usage-file:focus-visible{background:#36516e}.css-usage-path{overflow-wrap:anywhere;min-width:0}.css-usage-count{white-space:nowrap;color:#a8c9ef;font-size:11px}.css-usage-empty{font:12px system-ui;padding:5px;color:#b5c5d8}.css-usage-note{font:12px system-ui;color:#64748b}#css-preview-usage{display:flex;flex-wrap:wrap;align-items:center;gap:9px;margin:-8px 0 20px;position:relative;z-index:7}.css-preview-searchbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin:0 0 16px}.css-preview-searchbar input{flex:1;min-width:0;width:100%;max-width:520px;box-sizing:border-box;font:14px system-ui;padding:9px 12px;border:1px solid #c5d5e8;border-radius:8px;background:white;color:#172131}.css-preview-searchbar input:focus{outline:2px solid #8bb9f0;outline-offset:1px}#css-preview-results,.css-preview-empty{color:#64748b;font:12px system-ui}.css-preview-empty{grid-column:1/-1;padding:20px;text-align:center}.css-props-toggle{width:100%;text-align:left;border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;padding:0;display:flex;align-items:center;gap:5px}.css-props-toggle:before{content:"▸";transition:transform .2s ease}.css-preview-properties.open .css-props-toggle:before{transform:rotate(90deg)}.css-props-slide{display:grid;grid-template-rows:0fr;opacity:0;transform:translateY(-4px);transition:grid-template-rows .23s ease,opacity .18s ease,transform .23s ease}.css-preview-properties.open .css-props-slide{grid-template-rows:1fr;opacity:1;transform:translateY(0)}.css-props-inner{min-height:0;overflow:hidden}@media(prefers-reduced-motion:reduce){.css-props-slide,.css-usage-popover,.css-props-toggle:before{transition:none}}'+
  '</style></head><body><main><h1>CSS Preview · '+escape(name)+'</h1><p id="css-preview-summary" role="status">Analyse des règles CSS…</p><div id="css-preview-usage"></div><div class="css-preview-searchbar"><input id="css-preview-search" type="search" placeholder="Rechercher une règle CSS…" aria-label="Rechercher une règle CSS" autocomplete="off" spellcheck="false"><span id="css-preview-results" role="status"></span></div><div id="css-preview-rules"></div></main><script>('+cssPreviewClient.toString()+')('+safe+','+safeUsage+');</script></body></html>';
}
module.exports={renderCssPreview,cssPreviewClient};
