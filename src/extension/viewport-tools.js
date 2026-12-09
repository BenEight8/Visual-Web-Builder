'use strict';
// A real iframe viewport, not CSS zoom or a screenshot. No page re-execution.
function mountViewportTools(onChange){
 if(typeof document.createElement!=='function'||!document.head||!document.body)return null;
 const host=document.createElement('div');host.id='vwb-viewport-tools';const css=document.createElement('style');
 css.textContent='#vwb-viewport-tools{position:fixed;left:12px;top:12px;z-index:2147483645;color:#e9edf4;font:12px/1.45 system-ui;user-select:none}#vwb-viewport-tools button,#vwb-viewport-tools select,#vwb-viewport-tools input{box-sizing:border-box;font:inherit;background:#222d3c;color:#e9edf4;border:1px solid #46566b;border-radius:7px;padding:7px 9px}#vwb-viewport-tools button{cursor:pointer;transition:background .16s,border-color .16s,transform .12s}#vwb-viewport-tools button:hover{background:#30445c;border-color:#7199c9}#vwb-viewport-tools button:active{transform:scale(.985)}#vwb-viewport-tools button:focus-visible,#vwb-viewport-tools input:focus-visible,#vwb-viewport-tools select:focus-visible{outline:2px solid #83b9ff}#vwb-viewport-tools .vwb-vp-card{margin-top:7px;width:min(320px,calc(100vw - 24px));padding:12px;background:linear-gradient(145deg,#1b2432,#181f2a);border:1px solid #46566b;border-radius:12px;box-shadow:0 12px 40px #0008;box-sizing:border-box;display:grid;gap:8px;animation:vwbViewportEnter .18s ease both}#vwb-viewport-tools .vwb-vp-card[hidden]{display:none}#vwb-viewport-tools .vwb-vp-row{display:flex;gap:6px;align-items:center}#vwb-viewport-tools .vwb-vp-row input{width:0;flex:1;min-width:0;user-select:text}#vwb-viewport-tools small{color:#aab8ca}#vwb-viewport-tools .vwb-vp-card select{width:100%}@keyframes vwbViewportEnter{from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:translateY(0)}}@media(prefers-reduced-motion:reduce){#vwb-viewport-tools *{animation:none!important;transition:none!important}}';
 document.head.appendChild(css);
 function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n;}
 const launcher=node('button','','Responsive');launcher.type='button';launcher.setAttribute('aria-expanded','false');
 const card=node('section','vwb-vp-card');card.hidden=true;card.setAttribute('aria-label','Dimensions de la prévisualisation');
 const presets=node('select');presets.setAttribute('aria-label','Format de prévisualisation');
 for(const [key,label] of [['full','Fenêtre entière'],['390x844','Smartphone · 390 × 844'],['768x1024','Tablette · 768 × 1024'],['1280x800','Ordinateur · 1280 × 800'],['custom','Personnalisé']]){const opt=node('option','',label);opt.value=key;presets.appendChild(opt);}
 const row=node('div','vwb-vp-row'),width=node('input'),height=node('input'),rotate=node('button','','↔');
 for(const [n,label] of [[width,'Largeur CSS'],[height,'Hauteur CSS']]){n.type='number';n.min='240';n.max='3840';n.step='1';n.setAttribute('aria-label',label);}
 rotate.type='button';rotate.title='Inverser largeur et hauteur';row.append(width,height,rotate);
 const apply=node('button','','Appliquer'),status=node('small','','Fenêtre entière'),note=node('small','','Le viewport est limité par la place disponible. Pas de simulation tactile ni de changement du user-agent.');
 apply.type='button';card.append(presets,row,apply,status,note);host.append(launcher,card);document.body.appendChild(host);
 let wanted=null;
 const bound=v=>Math.max(240,Math.min(3840,Math.round(Number(v)||240)));
 function set(w,h){wanted={width:bound(w),height:bound(h)};width.value=String(wanted.width);height.value=String(wanted.height);launcher.textContent='Responsive · '+wanted.width+'×'+wanted.height;onChange();}
 launcher.onclick=e=>{if(!e.isTrusted)return;card.hidden=!card.hidden;launcher.setAttribute('aria-expanded',String(!card.hidden));};
 presets.onchange=()=>{if(presets.value==='full'){wanted=null;launcher.textContent='Responsive';onChange();return;}if(presets.value==='custom')return;const [w,h]=presets.value.split('x').map(Number);set(w,h);};
 apply.onclick=e=>{if(!e.isTrusted)return;presets.value='custom';set(width.value,height.value);};
 rotate.onclick=e=>{if(!e.isTrusted)return;presets.value='custom';set(height.value,width.value);};
 width.value='390';height.value='844';
 return {fit(w,h){const size=wanted?{width:Math.min(w,wanted.width),height:Math.min(h,wanted.height)}:{width:w,height:h};status.textContent='Viewport réel : '+size.width+' × '+size.height+' px'+(wanted&&(size.width!==wanted.width||size.height!==wanted.height)?' (limité par VS Code)':'');return size;}};
}
module.exports={mountViewportTools};
