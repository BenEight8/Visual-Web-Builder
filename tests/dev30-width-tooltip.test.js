'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('horizontal resize uses latest sample once per frame without persisting during movement',()=>{
 const source=read('src/client/runtime/05-textbar-and-panel.part.jsfrag');
 const start=source.indexOf('  function persistPanelWidth()'),end=source.indexOf("  widthGrip.addEventListener('pointerdown'",start);
 assert.ok(start>=0&&end>start);
 let stored=0,layouts=0,docks=0,categories=0,marker=0,nextId=0;
 const frames=new Map(),props=new Map([['--vwb-panel-width','800px']]);
 const sandbox={widthDrag:{width:800,x:200},widthDragFrame:0,widthDragPending:null,widthGripPointer:null,panelPreferredWidth:800,
  widthGrip:{setAttribute(){}},root:{style:{getPropertyValue:k=>props.get(k),setProperty:(k,v)=>props.set(k,v)}},
  panelWidthLimit:()=>1600,localStorage:{setItem(){stored++;}},
  positionZoomDock(){docks++;},requestCategoryCenter(){categories++;},syncPanelWidthLayout(){layouts++;},updateWidthGripMarker(){marker++;},
  requestAnimationFrame(fn){frames.set(++nextId,fn);return nextId;}};
 vm.createContext(sandbox);vm.runInContext(source.slice(start,end),sandbox);
 vm.runInContext('queueWidthDrag(190,100);queueWidthDrag(180,101);queueWidthDrag(170,102)',sandbox);
 assert.equal(frames.size,1);assert.equal(stored,0);assert.equal(props.get('--vwb-panel-width'),'800px');
 const first=frames.values().next().value;frames.clear();first();
 assert.equal(props.get('--vwb-panel-width'),'860px');assert.equal(layouts,1);assert.equal(docks,1);assert.equal(categories,0);assert.equal(stored,0);
 vm.runInContext('persistPanelWidth()',sandbox);assert.equal(stored,1);
});
test('update tooltip needs real hover, hides on popup open, click or blur',()=>{
 const s=read('src/client/runtime/04-floating-panel.part.jsfrag');
 assert.ok(s.includes('b!==opacityToggle&&b!==updateTipButton&&!actionTipBlocked(b)'));
 assert.ok(s.includes('target===updateTipButton&&!updateActuallyHovered()'));
 const a=s.indexOf('  const updateTipButton='),b=s.indexOf("  actionTipScope.querySelectorAll('[title]')",a);
 assert.ok(a>=0&&b>a);
 const handlers={},windowHandlers={},docHandlers={};let hide=0,activate=0;
 const button={addEventListener:(type,fn)=>handlers[type]=fn,getBoundingClientRect:()=>({left:10,right:30,top:10,bottom:30}),contains:()=>false};
 const ctx={root:{querySelector:()=>button},window:{parent:{},addEventListener:(type,fn)=>windowHandlers[type]=fn},document:{hidden:false,addEventListener:(type,fn)=>docHandlers[type]=fn},updatePopupOpen:false,actionTipTarget:button,hideActionTooltip:()=>hide++,activateActionTooltip:()=>activate++,vwbUiHitAt:()=>button,vwbUiHovered:()=>true,MutationObserver:class{observe(){}}};
 vm.createContext(ctx);vm.runInContext(s.slice(a,b),ctx);
 const event=(type,opts={})=>({type,isTrusted:true,pointerType:'mouse',clientX:20,clientY:20,...opts});
 handlers.pointerenter(event('pointerenter'));assert.equal(activate,1);
 handlers.click();assert.equal(hide,1);handlers.pointerenter(event('pointerenter'));assert.equal(activate,1);
 handlers.pointermove(event('pointermove',{isTrusted:false}));assert.equal(activate,1);
 handlers.pointermove(event('pointermove',{clientX:90}));assert.equal(activate,1);
 handlers.pointermove(event('pointermove'));assert.equal(activate,2);
 ctx.updatePopupOpen=true;windowHandlers.message({source:ctx.window.parent,data:{__vwbUpdatePopupOpen:true,open:true}});assert.equal(hide,2);
 handlers.pointermove(event('pointermove'));assert.equal(activate,2);
 ctx.updatePopupOpen=false;windowHandlers.message({source:ctx.window.parent,data:{__vwbUpdatePopupOpen:true,open:false}});
 handlers.pointerenter(event('pointerenter'));assert.equal(activate,2);
 handlers.pointermove(event('pointermove'));assert.equal(activate,3);
 windowHandlers.blur();handlers.pointermove(event('pointermove',{pointerType:'touch'}));assert.equal(activate,3);
 handlers.pointermove(event('pointermove'));assert.equal(activate,4);
});
test('update button uses shared tooltip label, popup text is not selectable',()=>{
 const client=read('src/client/runtime/00-bootstrap.part.jsfrag'),popup=read('src/extension/update-popup.js');
 assert.match(client,/id="__vwb_update"[^>]+data-vwb-action-tip="Mises à jour VWB"/);
 assert.ok(client.includes("updateStatusButton.setAttribute('data-vwb-action-tip',label)"));
 assert.ok(popup.includes('-webkit-user-select:none!important;user-select:none!important'));
 assert.ok(popup.includes("card.addEventListener('selectstart',e=>{if(e.target?.tagName!=='INPUT')e.preventDefault();})"));
 assert.ok(popup.includes("e.metaKey||e.ctrlKey"));
 // The DEV.36 card no longer scrolls as a whole: only its central content does.
 assert.match(popup,/\.card\{[^}]*display:flex;flex-direction:column;[^}]*overflow:hidden/);
 assert.match(popup,/\.top,\.meta,\.actions\{flex-shrink:0\}/);
 assert.match(popup,/\.content\{[^}]*min-height:0;overflow-y:auto;overflow-x:hidden/);
 assert.ok(popup.includes("body=node('div','content')"));
 assert.ok(popup.includes('card.append(top,body,actions)'));
});
