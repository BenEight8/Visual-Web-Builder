'use strict';
// A synthetic document only. CSS is parsed by Chromium, not interpolated into
// HTML, and each visual specimen has an independent shadow tree.
function cssPreviewClient(source){
  const grid=document.getElementById('css-preview-rules'),summary=document.getElementById('css-preview-summary');
  const sheet=new CSSStyleSheet();
  try{sheet.replaceSync(source);}catch(_){summary.textContent='Impossible de lire la feuille CSS.';return;}
  const rows=[],keyframes=[],variables=[],MAX=180;
  const normalize=s=>s.trim().replace(/\s+/g,' ').replace(/\s*,\s*/g,',');
  // Find source lines where the exact normalized rule header can be recognized.
  // Ignore comments and strings while scanning block boundaries.
  const headers=new Map();let start=0,quote='',comment=false,escape=false,depth=0;
  for(let i=0;i<source.length;i++){
    const c=source[i],n=source[i+1];
    if(comment){if(c==='*'&&n==='/'){comment=false;i++;}continue;}
    if(quote){if(escape){escape=false;continue;}if(c==='\\'){escape=true;continue;}if(c===quote)quote='';continue;}
    if(c==='/'&&n==='*'){comment=true;i++;continue;}
    if(c==='"'||c==="'"){quote=c;continue;}
    if(c==='('||c==='['){depth++;continue;}if(c===')'||c===']'){depth=Math.max(0,depth-1);continue;}if(depth)continue;
    if(c==='{'){
      const raw=source.slice(start,i).replace(/\/\*[\s\S]*?\*\//g,m=>m.replace(/[^\n]/g,' '));
      const first=raw.search(/\S/),name=normalize(raw);
      if(name&&first>=0){const line=1+(source.slice(0,start+first).match(/\n/g)||[]).length;if(!headers.has(name))headers.set(name,[]);headers.get(name).push(line);}
      start=i+1;
    }else if(c==='}'||c===';')start=i+1;
  }
  function visit(rules,contexts=[]){
    for(const rule of rules){
      if(rule.type===CSSRule.KEYFRAMES_RULE){keyframes.push(rule.cssText);rows.push({kind:'keyframes',selector:'@keyframes '+rule.name,style:null,contexts,animation:rule.name});continue;}
      if(rule.selectorText&&rule.style){
        const selector=rule.selectorText,entry={kind:'rule',selector,style:rule.style,contexts,line:headers.get(normalize(selector))?.shift()};
        rows.push(entry);
        if(/^(?:\s*:root\s*|\s*html\s*)$/.test(selector)&&!contexts.length)variables.push(rule.style);
        if(rule.cssRules?.length)visit(rule.cssRules,[...contexts,selector]);
        continue;
      }
      if(rule.cssRules){const label=rule.cssText.slice(0,rule.cssText.indexOf('{')).trim();visit(rule.cssRules,[...contexts,label]);}
      else rows.push({kind:'other',selector:rule.cssText.split('{')[0].slice(0,180),contexts,style:rule.style||null});
    }
  }
  visit(sheet.cssRules);
  const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;};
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
  for(const [index,row] of rows.slice(0,MAX).entries()){
    const article=el('article','css-preview-card');article.dataset.cssRule=String(index);
    const heading=el('div','css-preview-card-head');heading.append(el('code','css-preview-selector',row.selector));
    if(row.line){const go=el('button','css-preview-source','Ligne '+row.line);go.type='button';go.addEventListener('click',()=>window.parent.postMessage({__vwbHost:'css-preview-source',line:row.line},'*'));heading.append(go);}
    article.append(heading);
    if(row.contexts.length)article.append(el('div','css-preview-context',row.contexts.join(' · ')+' · contexte simulé'));
    const stage=el('div','css-preview-stage');article.append(stage);
    if(row.kind==='other'){stage.append(el('div','css-preview-muted','Règle déclarative : aucun élément visuel autonome.'));grid.append(article);continue;}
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
    if(row.style){const details=el('details','css-preview-properties');details.append(el('summary','','Propriétés CSS'),el('pre','',row.style.cssText));article.append(details);}
  }
  summary.textContent=rows.length?rows.length+' règle'+(rows.length>1?'s':'')+(rows.length>MAX?' · '+MAX+' premières affichées':'')+' · exemples isolés, contexte HTML simulé.':'Aucune règle CSS exploitable.';
  if(/@import\b/i.test(source))summary.textContent+=' Les imports ne sont pas chargés dans cette V1.';
}
function renderCssPreview(source,name){
  const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // JSON escaping prevents </script> and HTML injection, including CSS comments.
  const safe=JSON.stringify(String(source).slice(0,500000)).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  return '<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(name)+' · CSS Preview</title><style>'+
  'body{margin:0;background:#f3f5f8;color:#172131;font:14px/1.5 system-ui,sans-serif}main{max-width:1180px;margin:auto;padding:30px 22px 220px}h1{font-size:25px;margin:0 0 4px}#css-preview-summary{color:#5d6b7b;margin:0 0 20px}#css-preview-rules{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:14px}.css-preview-card{background:white;border:1px solid #d5dce6;border-radius:12px;padding:12px;min-width:0;box-shadow:0 2px 6px #1721310b}.css-preview-card-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:9px}.css-preview-selector{font-size:13px;font-weight:650;overflow-wrap:anywhere;color:#273d5b}.css-preview-source{white-space:nowrap;cursor:pointer;border:1px solid #c5d5e8;background:#edf4fc;color:#244b78;padding:4px 8px;border-radius:6px}.css-preview-stage{min-height:84px;border:1px dashed #cbd6e3;border-radius:7px;overflow:hidden;background:#fafbfc;contain:layout paint}.css-preview-context,.css-preview-muted{font-size:11px;color:#64748b;margin:6px 0}.css-preview-muted{padding:12px}.css-preview-properties{margin-top:8px;color:#536579;font-size:12px}.css-preview-properties summary{cursor:pointer}.css-preview-properties pre{white-space:pre-wrap;overflow-wrap:anywhere;margin:6px 0 0;font:12px/1.5 monospace}'+
  '</style></head><body><main><h1>CSS Preview · '+escape(name)+'</h1><p id="css-preview-summary" role="status">Analyse des règles CSS…</p><div id="css-preview-rules"></div></main><script>('+cssPreviewClient.toString()+')('+safe+');</script></body></html>';
}
module.exports={renderCssPreview,cssPreviewClient};
