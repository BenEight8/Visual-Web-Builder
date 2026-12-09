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
test('both popup tooltips require real hover, hide while open and return without pointer movement',()=>{
 const s=read('src/client/runtime/04-floating-panel.part.jsfrag');
 assert.ok(s.includes('b!==opacityToggle&&b!==updateTipButton&&b!==settingsButton&&!actionTipBlocked(b)'));
 assert.ok(s.includes('target===updateTipButton&&!updateActuallyHovered()'));
 const a=s.indexOf('  const updateTipButton='),b=s.indexOf("  actionTipScope.querySelectorAll('[title]')",a);
 assert.ok(a>=0&&b>a);
 const wh={},dh={},timers=[];let hit=null,hide=0,activated=[];
 const make=()=>({handlers:{},addEventListener(type,fn){this.handlers[type]=fn;},getBoundingClientRect:()=>({left:10,right:30,top:10,bottom:30}),contains:()=>false});
 const u=make(),p=make();
 const listen=(store,type,fn)=>(store[type]??=[]).push(fn);
 const ctx={root:{querySelector:()=>u},settingsButton:p,window:{parent:{},addEventListener:(type,fn)=>listen(wh,type,fn)},document:{hidden:false,addEventListener:(type,fn)=>listen(dh,type,fn)},updatePopupOpen:false,settingsPopupOpen:false,actionTipTarget:null,actionTooltip:{classList:{contains:()=>false}},hideActionTooltip(){},activateActionTooltip(){},vwbUiHitAt:()=>hit,vwbUiHovered:()=>false,actionTipBlocked:target=>target===u?ctx.updatePopupOpen:ctx.settingsPopupOpen,MutationObserver:class{observe(){}},setTimeout:fn=>timers.push(fn)};
 ctx.activateActionTooltip=target=>{activated.push(target);ctx.actionTipTarget=target;};ctx.hideActionTooltip=()=>{hide++;ctx.actionTipTarget=null;};
 vm.createContext(ctx);vm.runInContext(s.slice(a,b),ctx);
 const event=(type,opts={})=>({type,isTrusted:true,pointerType:'mouse',clientX:20,clientY:20,...opts});
 const message=(key,open)=>wh.message.forEach(fn=>fn({source:ctx.window.parent,data:{[key]:true,open}}));
 const flush=()=>{while(timers.length)timers.shift()();};
 for(const [button,key,flag] of [[u,'__vwbUpdatePopupOpen','updatePopupOpen'],[p,'__vwbSettingsPopupOpen','settingsPopupOpen']]){
  hit=button;button.handlers.pointerenter(event('pointerenter'));assert.equal(activated.at(-1),button);
  button.handlers.click(event('click'));assert.equal(ctx.actionTipTarget,null);
  ctx[flag]=true;message(key,true);const before=activated.length;
  button.handlers.pointermove(event('pointermove'));assert.equal(activated.length,before);
  button.handlers.click(event('click'));ctx[flag]=false;message(key,false);flush();assert.ok(activated.length>before);assert.equal(activated.at(-1),button);
  button.handlers.pointerleave(event('pointerleave'));const after=activated.length;
  button.handlers.pointermove(event('pointermove',{isTrusted:false}));button.handlers.pointermove(event('pointermove',{clientX:90}));assert.equal(activated.length,after);
  message(key,false);flush();assert.equal(activated.length,after);
  button.handlers.pointermove(event('pointermove'));wh.blur.forEach(fn=>fn());assert.equal(ctx.actionTipTarget,null);
 }
 assert.ok(hide>=4);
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
