'use strict';
// A real iframe viewport, not CSS zoom or a screenshot. No page re-execution.
function mountViewportTools(onChange){
 if(typeof document.createElement!=='function'||!document.head||!document.body)return null;
 const host=document.createElement('div');host.id='vwb-viewport-tools';const css=document.createElement('style');
 css.textContent='#vwb-viewport-tools{position:fixed;left:12px;top:12px;z-index:2147483645;color:#e9edf4;font:12px/1.45 system-ui;user-select:none}#vwb-viewport-tools button,#vwb-viewport-tools select,#vwb-viewport-tools input{box-sizing:border-box;font:inherit;background:#222d3c;color:#e9edf4;border:1px solid #46566b;border-radius:7px;padding:7px 9px}#vwb-viewport-tools button{cursor:pointer;transition:background .16s,border-color .16s,transform .12s}#vwb-viewport-tools button:hover{background:#30445c;border-color:#7199c9}#vwb-viewport-tools button:active{transform:scale(.985)}#vwb-viewport-tools button:focus-visible,#vwb-viewport-tools input:focus-visible,#vwb-viewport-tools select:focus-visible{outline:2px solid #83b9ff}#vwb-viewport-tools .vwb-vp-card{margin-top:7px;width:min(320px,calc(100vw - 24px));padding:12px;background:linear-gradient(145deg,#1b2432,#181f2a);border:1px solid #46566b;border-radius:12px;box-shadow:0 12px 40px #0008;box-sizing:border-box;display:grid;gap:8px;animation:vwbViewportEnter .18s ease both}#vwb-viewport-tools .vwb-vp-card[hidden]{display:none}#vwb-viewport-tools .vwb-vp-row{display:flex;gap:6px;align-items:center}#vwb-viewport-tools .vwb-vp-row input{width:0;flex:1;min-width:0;user-select:text}#vwb-viewport-tools small{color:#aab8ca}#vwb-viewport-tools .vwb-vp-card select{width:100%}@keyframes vwbViewportEnter{from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:translateY(0)}}@media(prefers-reduced-motion:reduce){#vwb-viewport-tools *{animation:none!important;transition:none!important}}';
 css.textContent+='#vwb-viewport-tools .vwb-vp-card{max-height:calc(100vh - 60px);overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;transform-origin:top left}#vwb-viewport-tools .vwb-vp-card.leaving{animation:vwbViewportLeave .16s ease both;pointer-events:none}#vwb-viewport-tools .vwb-vp-choice{position:relative;display:grid;gap:4px}#vwb-viewport-tools .vwb-vp-choice>button{display:flex;justify-content:space-between;align-items:center;text-align:left;width:100%}#vwb-viewport-tools .vwb-vp-choice .chevron{display:inline-block;transition:transform .18s ease;color:#9ac9ff}#vwb-viewport-tools .vwb-vp-choice>button[aria-expanded=true] .chevron{transform:rotate(180deg)}#vwb-viewport-tools .vwb-vp-options{display:grid;gap:3px;padding:5px;border:1px solid #46566b;border-radius:8px;background:#141c27;animation:vwbViewportEnter .18s cubic-bezier(.16,1,.3,1) both;max-height:190px;overflow:auto;scrollbar-width:thin}#vwb-viewport-tools .vwb-vp-options[hidden]{display:none}#vwb-viewport-tools .vwb-vp-options.leaving{animation:vwbViewportLeave .16s ease both;pointer-events:none}#vwb-viewport-tools .vwb-vp-options button{text-align:left;background:transparent;border-color:transparent;transition:background .16s,color .16s,transform .16s}#vwb-viewport-tools .vwb-vp-options button:hover,#vwb-viewport-tools .vwb-vp-options button:focus-visible{background:#30445c;color:#b8d7ff;transform:translateX(2px)}#vwb-viewport-tools .vwb-vp-options button[aria-selected=true]{background:#26364b;color:#9ac9ff;border-color:#46566b}@keyframes vwbViewportLeave{to{opacity:0;transform:translateY(-5px)}}@media(prefers-reduced-motion:reduce){#vwb-viewport-tools *{animation:none!important;transition:none!important}}';
 document.head.appendChild(css);
 function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;}
 const launcher=node('button','','Responsive');launcher.type='button';launcher.setAttribute('aria-expanded','false');
 const card=node('section','vwb-vp-card');card.hidden=true;card.setAttribute('aria-label','Dimensions de la prévisualisation');
 const presets=node('div','vwb-vp-choice'),trigger=node('button','',''),label=node('span','','Fenêtre entière'),chevron=node('span','chevron','⌄'),options=node('div','vwb-vp-options');
 trigger.type='button';trigger.append(label,chevron);trigger.setAttribute('aria-label','Format de prévisualisation');trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');options.setAttribute('role','listbox');options.id='vwb-viewport-presets';trigger.setAttribute('aria-controls',options.id);options.hidden=true;presets.append(trigger,options);
 const choices=[['full','Fenêtre entière'],['390x844','Smartphone · 390 × 844'],['768x1024','Tablette · 768 × 1024'],['1280x800','Ordinateur · 1280 × 800'],['custom','Personnalisé']];
 let preset='full',menuOpen=false,listOpen=false,menuTimer=0,listTimer=0;
 const reduced=()=>typeof window!=='undefined'&&!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 function show(el,open,setTimer,getTimer){clearTimeout(getTimer());setTimer(0);el.classList.remove('leaving');if(open){el.hidden=false;return;}if(el.hidden)return;if(reduced()){el.hidden=true;return;}el.classList.add('leaving');setTimer(setTimeout(()=>{el.hidden=true;el.classList.remove('leaving');setTimer(0);},160));}
 function toggleList(open,focus=false){listOpen=open;trigger.setAttribute('aria-expanded',String(open));show(options,open,v=>listTimer=v,()=>listTimer);if(open&&focus)([...options.children].find(b=>b.dataset.value===preset)||options.children[0])?.focus();}
 function toggleMenu(open){menuOpen=open;launcher.setAttribute('aria-expanded',String(open));if(!open)toggleList(false);show(card,open,v=>menuTimer=v,()=>menuTimer);layoutTools();}
 function choose(key,applyPreset=true){if(!choices.some(c=>c[0]===key))return;preset=key;label.textContent=choices.find(c=>c[0]===key)[1];for(const b of options.children)b.setAttribute('aria-selected',String(b.dataset.value===key));if(!applyPreset)return;if(key==='full'){wanted=null;launcher.textContent='Responsive';onChange();}else if(key!=='custom'){const [w,h]=key.split('x').map(Number);set(w,h);}}
 for(const [key,name] of choices){const b=node('button','',name);b.type='button';b.dataset.value=key;b.setAttribute('role','option');b.setAttribute('aria-selected',String(key===preset));b.tabIndex=-1;b.onclick=e=>{if(!e.isTrusted)return;choose(key);toggleList(false);trigger.focus();};options.appendChild(b);}
 trigger.onclick=e=>{if(e.isTrusted)toggleList(!listOpen,false);};
 trigger.onkeydown=e=>{if(e.isTrusted&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();toggleList(true,true);}};
 options.onkeydown=e=>{if(!e.isTrusted)return;const all=[...options.children],i=all.indexOf(e.target);let next;if(e.key==='ArrowDown')next=all[(i+1)%all.length];else if(e.key==='ArrowUp')next=all[(i+all.length-1)%all.length];else if(e.key==='Home')next=all[0];else if(e.key==='End')next=all.at(-1);if(next){e.preventDefault();next.focus();}};
 const row=node('div','vwb-vp-row'),width=node('input'),height=node('input'),rotate=node('button','','↔');
 for(const [n,label] of [[width,'Largeur CSS'],[height,'Hauteur CSS']]){n.type='number';n.min='240';n.max='3840';n.step='1';n.setAttribute('aria-label',label);}
 rotate.type='button';rotate.title='Inverser largeur et hauteur';row.append(width,height,rotate);
 const apply=node('button','','Appliquer'),status=node('small','','Fenêtre entière'),note=node('small','','Le viewport est limité par la place disponible. Pas de simulation tactile ni de changement du user-agent.');
 apply.type='button';card.append(presets,row,apply,status,note);host.append(launcher,card);document.body.appendChild(host);
 let wanted=null;
 const bound=v=>Math.max(240,Math.min(3840,Math.round(Number(v)||240)));
 function set(w,h){wanted={width:bound(w),height:bound(h)};width.value=String(wanted.width);height.value=String(wanted.height);launcher.textContent='Responsive';launcher.title='Responsive · '+wanted.width+'×'+wanted.height;onChange();}
 launcher.onclick=e=>{if(e.isTrusted)toggleMenu(!menuOpen);};
 apply.onclick=e=>{if(!e.isTrusted)return;choose('custom',false);set(width.value,height.value);};
 rotate.onclick=e=>{if(!e.isTrusted)return;choose('custom',false);set(height.value,width.value);};
 host.addEventListener('keydown',e=>{if(!e.isTrusted||e.key!=='Escape')return;if(listOpen){e.preventDefault();toggleList(false);trigger.focus();}else if(menuOpen){e.preventDefault();toggleMenu(false);launcher.focus();}});
 document.addEventListener('pointerdown',e=>{if(!e.isTrusted||!menuOpen)return;if(listOpen&&!presets.contains(e.target))toggleList(false);},true);
 // A single, unobtrusive reveal control. Both tools stay in this trusted
 // outer webview, and their open states are deliberately independent.
 let rail=null,railOpen=false,railTimer=0,logsLauncher=null,logsPopup=null;
 function layoutTools(){
  if(!rail)return;
  const logsOpen=logsLauncher?.getAttribute('aria-expanded')==='true';
  const w=Math.max(1,window.innerWidth),h=Math.max(1,window.innerHeight),both=menuOpen&&logsOpen;
  const anchor=launcher.getBoundingClientRect(),cardWidth=Math.min(320,Math.max(1,w-24));
  const top=Math.max(8,Math.round(anchor.bottom+10)),left=Math.max(12,Math.min(w-cardWidth-12,Math.round(anchor.left+(anchor.width-cardWidth)/2)));
  host.style.left=left+'px';host.style.top=top+'px';
  const remaining=w-left-cardWidth-20;
  const stacked=both&&(w<720||remaining<360);
  const available=Math.max(1,h-top-12);
  const cardCap=stacked?Math.max(1,Math.floor(available*.46)):available;
  card.style.maxHeight=cardCap+'px';
  const logsTop=stacked?top+Math.min(cardCap,card.getBoundingClientRect().height)+8:top;
  const logWidth=both&&!stacked?Math.max(1,remaining):Math.max(1,w-24);
  const logHeight=Math.max(1,h-logsTop-12);
  if(logsPopup){logsPopup.style.top=logsTop+'px';logsPopup.style.maxWidth=logWidth+'px';logsPopup.style.maxHeight=logHeight+'px';}
  window.__vwbAuxToolsBounds=()=>({width:logWidth,height:logHeight});
  if(logsOpen)window.dispatchEvent(new Event('vwb-aux-tools-layout'));
  rail.classList.toggle('has-open',menuOpen||logsOpen);
  if(menuOpen||logsOpen)showRail(true);
  else if(!rail.matches(':hover')&&!rail.contains(document.activeElement))scheduleHideRail();
 }
 function showRail(open){
  if(!rail)return;clearTimeout(railTimer);railOpen=open;
  rail.classList.toggle('revealed',open);rail.querySelector('.vwb-tools-handle').setAttribute('aria-expanded',String(open));
  rail.querySelector('.vwb-tools-actions').inert=!open;
 }
 function scheduleHideRail(){clearTimeout(railTimer);railTimer=setTimeout(()=>{if(!menuOpen&&logsLauncher?.getAttribute('aria-expanded')!=='true'&&!rail.matches(':hover')&&!rail.contains(document.activeElement))showRail(false);},260);}
 if(typeof document.getElementById==='function'&&typeof window!=='undefined'){
  logsLauncher=document.getElementById('vwb-php-logs-launcher');logsPopup=document.getElementById('vwb-php-logs-popup');
  rail=node('div','vwb-tools-rail');rail.id='vwb-tools-rail';
  const handle=node('button','vwb-tools-handle','⋯');handle.type='button';handle.title='Outils de prévisualisation VWB';handle.setAttribute('aria-label','Afficher les outils de prévisualisation');handle.setAttribute('aria-expanded','false');
  const actions=node('div','vwb-tools-actions');actions.inert=true;actions.appendChild(launcher);
  if(logsLauncher){logsLauncher.textContent='Logs PHP';actions.appendChild(logsLauncher);}
  rail.append(handle,actions);document.body.appendChild(rail);
  css.textContent+='#vwb-tools-rail{position:fixed;top:3px;left:50%;transform:translateX(-50%);z-index:2147483647;display:flex;align-items:center;gap:4px;padding:3px;max-width:calc(100vw - 16px);border:1px solid transparent;border-radius:9px;font:12px/1.3 system-ui;user-select:none;transition:background .18s,border-color .18s,opacity .18s;opacity:.38}#vwb-tools-rail.revealed,#vwb-tools-rail:focus-within{opacity:1;background:#1b2432;border-color:#46566b;box-shadow:0 6px 20px #0005}#vwb-tools-rail button{position:static!important;box-shadow:none!important;font:inherit!important;font-weight:600!important;padding:5px 8px!important;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis;border:1px solid #46566b;background:#222d3c;color:#e9edf4;border-radius:6px;cursor:pointer;transition:background .16s,border-color .16s,color .16s}#vwb-tools-rail button:hover,#vwb-tools-rail button[aria-expanded=true]{background:#30445c;border-color:#7199c9;color:#b8d7ff}#vwb-tools-rail button:focus-visible{outline:2px solid #83b9ff;outline-offset:1px}#vwb-tools-rail .vwb-tools-handle{font-size:16px!important;line-height:1!important;min-width:25px;padding:3px 6px!important;background:transparent;border-color:transparent}#vwb-tools-rail .vwb-tools-actions{display:flex;gap:4px;max-width:0;opacity:0;overflow:hidden;pointer-events:none;transition:max-width .2s ease,opacity .15s ease}#vwb-tools-rail.revealed .vwb-tools-actions{max-width:min(420px,calc(100vw - 60px));opacity:1;pointer-events:auto}#vwb-viewport-tools{top:48px;left:12px}#vwb-viewport-tools .vwb-vp-card{margin-top:0;width:min(320px,calc(100vw - 24px))}@media(prefers-reduced-motion:reduce){#vwb-tools-rail,#vwb-tools-rail *{transition:none!important}}';
  rail.addEventListener('pointerenter',()=>showRail(true));rail.addEventListener('pointerleave',scheduleHideRail);
  rail.addEventListener('focusin',()=>showRail(true));rail.addEventListener('focusout',scheduleHideRail);
  handle.onclick=e=>{if(!e.isTrusted)return;if(!menuOpen&&logsLauncher?.getAttribute('aria-expanded')!=='true')showRail(!railOpen);};
  // Click into the page or the other tool without dismissing either panel.
  window.addEventListener('resize',layoutTools,{passive:true});
  if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(layoutTools);observer.observe(card);observer.observe(rail);}
  if(logsLauncher&&typeof MutationObserver==='function'){const observer=new MutationObserver(layoutTools);observer.observe(logsLauncher,{attributes:true,attributeFilter:['aria-expanded']});}
  layoutTools();
 }
 width.value='390';height.value='844';
 return {fit(w,h){const size=wanted?{width:Math.min(w,wanted.width),height:Math.min(h,wanted.height)}:{width:w,height:h};status.textContent='Viewport réel : '+size.width+' × '+size.height+' px'+(wanted&&(size.width!==wanted.width||size.height!==wanted.height)?' (limité par VS Code)':'');return size;}};
}
module.exports={mountViewportTools};
