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
test('update tooltip is suppressed on click and blur; native focus cannot resurrect it',()=>{
 const s=read('src/client/runtime/04-floating-panel.part.jsfrag');
 assert.ok(s.includes("updateTipButton.addEventListener('click',()=>{updateTipNeedsMove=true;hideActionTooltip();},true)"));
 assert.ok(s.includes('b!==opacityToggle&&b!==updateTipButton&&!actionTipBlocked(b)'));
 assert.ok(s.includes('target===updateTipButton&&(updateTipNeedsMove||!vwbUiHovered(target))'));
 const a=s.indexOf('  const updateTipButton='),b=s.indexOf("  actionTipScope.querySelectorAll('[title]')",a);
 assert.ok(a>=0&&b>a);
 const handlers={},windowHandlers={};let hide=0,activate=0;
 const button={addEventListener:(type,fn)=>handlers[type]=fn};
 const ctx={root:{querySelector:()=>button},window:{addEventListener:(type,fn)=>windowHandlers[type]=fn},actionTipTarget:button,hideActionTooltip:()=>hide++,activateActionTooltip:()=>activate++};
 vm.createContext(ctx);vm.runInContext(s.slice(a,b),ctx);
 handlers.click();assert.equal(hide,1);handlers.pointermove({isTrusted:false,pointerType:'mouse'});assert.equal(activate,0);
 handlers.pointermove({isTrusted:true,pointerType:'mouse'});assert.equal(activate,1);
 windowHandlers.blur();assert.equal(hide,2);handlers.pointermove({isTrusted:true,pointerType:'touch'});assert.equal(activate,1);
 handlers.pointermove({isTrusted:true,pointerType:'mouse'});assert.equal(activate,2);
});
