'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
function section(s,start,end){const a=s.indexOf(start),b=s.indexOf(end,a);assert(a>=0&&b>a);return s.slice(a,b);}
function frames(){let id=0;const pending=new Map();return {pending,requestAnimationFrame(fn){pending.set(++id,fn);return id;},cancelAnimationFrame(id){pending.delete(id);},flush(){const callbacks=[...pending.values()];pending.clear();callbacks.forEach(fn=>fn());}};}
test('dock geometry: duplicate resize notifications share one frame',()=>{
 const f=frames();let calls=0;
 const code=section(read('src/client/runtime/01-page-zoom.part.jsfrag'),'let dockGeometryFrame=0;',"  if(typeof ResizeObserver==='function'){");
 const q=vm.runInNewContext(code+'\nqueueDockGeometry',{requestAnimationFrame:f.requestAnimationFrame,positionZoomDock(){calls++;}});
 for(let i=0;i<100;i++)q();assert.equal(f.pending.size,1);f.flush();assert.equal(calls,1);q();f.flush();assert.equal(calls,2);
});
test('hover: latest coordinate wins; cancellation and gestures prevent stale work',()=>{
 const f=frames(),STATE={},calls=[],document={hidden:false};const target={isConnected:true};
 const code=section(read('src/client/runtime/07-dom-hit-testing.part.jsfrag'),'let hoverMoveFrame=0,','  let nativeHoverWatching=');
 const s={...f,STATE,document,pagePointerInside:true,canInspect:()=>true,syncHoverAt:(...v)=>calls.push(v)};
 const api=vm.runInNewContext(code+'\n({queuePageHover,cancelQueuedPageHover})',s);
 for(let i=0;i<100;i++){STATE.gestureX=i;STATE.gestureY=i;api.queuePageHover(i,i,target);}
 assert.equal(f.pending.size,1);f.flush();assert.deepEqual(calls,[[99,99,target]]);
 api.queuePageHover(99,99,target);api.cancelQueuedPageHover();f.flush();assert.equal(calls.length,1);
 STATE.dragging=true;api.queuePageHover(99,99,target);f.flush();assert.equal(calls.length,1);
 STATE.dragging=false;s.pagePointerInside=false;api.queuePageHover(99,99,target);f.flush();assert.equal(calls.length,1);
});
test('host fit: one frame and no writes when viewport dimensions are unchanged',()=>{
 const f=frames();let writes=0;const style=new Proxy({}, {set(o,k,v){writes++;o[k]=v;return true;}});
 const frame={style};const ctx={...f,raf:0,window:{visualViewport:{width:800,height:600}},document:{documentElement:{}},responsiveTool:null,f:frame,pendingFrame:null};
 const code=section(read('src/extension/40-panel-lifecycle.part.js'),'function fit(){','  // Direct native navigation:');
 const fit=vm.runInNewContext(code+'\nfit',ctx);
 for(let i=0;i<50;i++)fit();assert.equal(f.pending.size,1);f.flush();assert.equal(writes,4);
 fit();f.flush();assert.equal(writes,4);ctx.window.visualViewport.width=700;fit();f.flush();assert.equal(writes,6);
 ctx.pendingFrame={style:{}};fit();f.flush();assert.equal(ctx.pendingFrame.style.width,'700px');
});
