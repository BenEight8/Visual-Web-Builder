'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const src=fs.readFileSync(path.resolve(__dirname,'../src/client/runtime/01-page-zoom.part.jsfrag'),'utf8');
const contact=src.slice(src.indexOf('  const DOCK_APPROACH_RANGE='),src.indexOf('  function dockMoveApproach('));
const guide=src.slice(src.indexOf('  function dockSwapGuidePath('),src.indexOf('  function updateDockSwapCue('));
const ctx=vm.createContext({innerWidth:1920,innerHeight:1000});vm.runInContext(contact+guide,ctx);
const r=(left,top,width,height=42)=>({left,top,width,height,right:left+width,bottom:top+height});
// Free and occupied slots have exactly the same contact function, regardless of type/width.
for(const w of [43,70,290,460,1600])for(const tw of [43,70,290,460,1600]){
  const a=r(10,12,w),b=r(10+w+35,12,tw),c=r(10+w+36,12,tw);
  assert.equal(ctx.dockContact(a,b).valid,true);assert.equal(ctx.dockContact(a,c).valid,false);
  assert.equal(ctx.dockContact(a,r(10,102,tw)).valid,true);assert.equal(ctx.dockContact(a,r(10,103,tw)).valid,false);
  assert.equal(ctx.dockContact(a,r(10+w+334,12,tw)).proximity>0,true);
  assert.equal(ctx.dockContact(a,r(10+w+335,12,tw)).proximity,0);
  assert.equal(ctx.dockContact(b,a).valid,true);
}
const cases=[
 [r(400,12,290),r(400,280,290),'L','vertical down'],
 [r(400,280,290),r(400,12,290),'L','vertical up'],
 [r(100,300,460),r(40,12,290),'L','diagonal left'],
 [r(40,12,290),r(100,300,460),'L','reverse direction'],
 [r(100,300,290),r(300,12,290),'L','opposite diagonal'],
 [r(300,12,290),r(100,300,290),'L','opposite diagonal reverse'],
 [r(1000,12,290),r(20,12,460),'C','same lane arch'],
 [r(200,40,460),r(500,60,290),'C','overlap arch'],
 [r(1000,200,290),r(20,12,460),'C','shallow diagonal'],
 [r(0,200,100),r(194,0,100),'L','threshold below'],
 [r(0,200,100),r(206,0,100),'C','threshold above'],
];
for(const [a,b,kind,label] of cases){
 const p=ctx.dockSwapGuidePath(a,b);assert.ok(p.includes(' '+kind+' '),label+': '+p);
 const n=p.match(/-?\d+(?:\.\d+)?/g).map(Number);
 assert.equal(n[0],a.left+a.width/2);assert.equal(n.at(-2),b.left+b.width/2);
 assert.ok(n.every(Number.isFinite));
 assert.ok(Math.abs(n[1]-a.top)===3||Math.abs(n[1]-a.bottom)===3,label);
 assert.ok(Math.abs(n.at(-1)-b.top)===3||Math.abs(n.at(-1)-b.bottom)===3,label);
}
// The first cubic must remain nearly collinear just past the threshold.
const almostStraight=ctx.dockSwapGuidePath(r(0,200,100),r(205.2001,0,100));
assert.ok(almostStraight.includes(' C '));
const nums=almostStraight.match(/-?\d+(?:\.\d+)?/g).map(Number);
const [x0,y0,x1,y1,x2,y2,x3,y3]=nums;
const distance=(x,y)=>Math.abs((y3-y0)*x-(x3-x0)*y+x3*y0-y3*x0)/Math.hypot(y3-y0,x3-x0);
assert.ok(distance(x1,y1)<0.001&&distance(x2,y2)<0.001);
console.log('PASS 25 width pairs, same thresholds in both directions, 11 adaptive paths and continuous threshold');
