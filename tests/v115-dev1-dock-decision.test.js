'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'../src/client/runtime/01-page-zoom.part.jsfrag'),'utf8');
test('the rendered drop decision is committed at unchanged release coordinates and revalidated',()=>{
 let allowed=true,measured=0,moved=0,live={side:'top-left',valid:true};
 const ctx=vm.createContext({dockSlotAllowed:()=>allowed,sampleDockMove:()=>{moved++;measured++;return live;},rememberDockDecision:(d,a)=>{d.dropDecision={side:a?.valid?a.side:null,x:220,y:40};}});
 vm.runInContext(src.slice(src.indexOf('  function dockMoveDestination('),src.indexOf('  // Use physical left/top')),ctx);
 const d={dock:{},dropDecision:{side:'top-right',x:200,y:40}};
 assert.equal(ctx.dockMoveDestination({clientX:200,clientY:40},d),'top-right');assert.equal(measured,0);assert.equal(moved,0);
 assert.equal(ctx.dockMoveDestination({clientX:201,clientY:40},d),'top-right');assert.equal(ctx.dockMoveDestination({clientX:205,clientY:44},d),'top-right');
 allowed=false;assert.equal(ctx.dockMoveDestination({clientX:200,clientY:40},d),null);
 allowed=true;d.dropDecision.side=null;assert.equal(ctx.dockMoveDestination({clientX:200,clientY:40},d),null);assert.equal(measured,0);
 assert.equal(ctx.dockMoveDestination({clientX:220,clientY:40},d),'top-left');assert.equal(measured,1);assert.equal(moved,1);
 live={valid:false};assert.equal(ctx.dockMoveDestination({clientX:230,clientY:40},d),null);assert.equal(measured,2);
});
test('all displayed decisions, including neutral or blocked, replace the previous decision',()=>{
 const dock={classList:{toggle(){}}},ctx=vm.createContext({dockDropTargets:[],updateDockSwapCue(){},dockSlotAllowed:()=>true});
 ctx.rememberDockDecision=vm.runInContext('('+src.slice(src.indexOf('  function rememberDockDecision('),src.indexOf('  // Use the independent rotate')).trim()+')',ctx);
 vm.runInContext(src.slice(src.indexOf('  function showDockDropTargets('),src.indexOf('  // Measure the actual final lanes')),ctx);
 const d={dock,lastX:123,lastY:45};
 ctx.showDockDropTargets(d,{valid:true,side:'top-left'});assert.equal(d.dropDecision.side,'top-left');ctx.showDockDropTargets(d,null,true);assert.equal(d.dropDecision.side,'top-left');
 ctx.showDockDropTargets(d,{valid:false,side:'top-right',blocked:true,occupied:true,contactReady:true});assert.equal(d.dropDecision.side,null);assert.equal(d.dropDecision.blocked,true);
 ctx.showDockDropTargets(d,null);assert.equal(d.dropDecision.side,null);assert.equal(d.dropDecision.blocked,false);
 assert.equal(d.dropDecision.x,123);assert.equal(d.dropDecision.y,45);
});
