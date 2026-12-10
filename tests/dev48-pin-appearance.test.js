'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('PIN incomplete submissions never verify or decrement; 3 complete wrong PINs trigger terminal, with bounded spam',async()=>{
 const src=read('src/client/runtime/04-floating-panel.part.jsfrag');
 const start=src.indexOf('    const pinCard=pinOverlay.querySelector'),end=src.indexOf("    for(const key of ['1','2','3'",start);assert.ok(start>=0&&end>start);
 let verify=0,clock=1000,animations=0,notice={textContent:''},timers=new Map(),seq=0;
 const make=()=>({children:[],dataset:{},style:{setProperty(){},removeProperty(){}},classList:{add(){},remove(){}},setAttribute(){},addEventListener(){},replaceChildren(){this.children=[];},appendChild(n){this.children.push(n);},animate(){animations++;return {cancel(){}};}});
 const card=make(),attempts=make(),terminal=make(),pinDots=make(),pinError=make(),pinOverlay={...make(),querySelector:s=>s==='.vwb-pin-card'?card:s==='.vwb-pin-attempts'?attempts:terminal,querySelectorAll:()=>[]};
 const context={pinOverlay,pinDots,pinError,document:{createElement:make},developerPinLength:4,developerPinOpen:true,developerPinValue:'',developerPinAttempt:0,developerPinChecking:false,developerPinFailures:0,developerPinTerminal:false,pinEndTimer:0,pinShake:null,pinEnergy:0,pinLastEnter:0,pinLastPaint:0,pinCalmTimer:0,performance:{now:()=>clock},Date:{now:()=>clock},matchMedia:()=>({matches:false}),verifyDeveloperPin:async()=>{verify++;return false;},setTimeout:f=>{timers.set(++seq,f);return seq;},clearTimeout:id=>timers.delete(id),notice};
 vm.createContext(context);vm.runInContext(src.slice(start,end),context);
 for(let i=0;i<100;i++){clock+=10;await context.pinAction('confirm');}
 assert.equal(verify,0);assert.equal(context.developerPinFailures,0);assert.equal(context.pinEnergy,12);assert(animations<20);
 for(let i=1;i<=3;i++){context.developerPinValue='1234';await context.pinAction('confirm');assert.equal(context.developerPinFailures,i);}
 assert.equal(verify,3);assert.equal(context.developerPinTerminal,true);assert.equal(pinDots.children.length,4);assert.match(attempts.textContent,/0 tentative/);
 await context.pinAction('confirm');assert.equal(verify,3);
 assert.doesNotMatch(src,/developerPinLockedUntil/);assert.match(src,/function openPin\(\)\{developerPinFailures=0;/);assert.match(src,/developerPinTerminal=false;developerPinFailures=0/);
});
test('accent is used by moving hover dashes, PIN dots are equally sized and search result text cannot be selected',()=>{
 const css=read('src/client/overlay.css'),ins=read('src/client/runtime/09-inspector-tabs.part.jsfrag');
 assert.match(css,/#__vwb_hover_box::after,#__vwb_preview_box::after\{--vwb-moving-dash:var\(--vwb-accent/);
 assert.match(css,/\.vwb-pin-dot\{[^}]*width:14px;height:14px;flex:0 0 14px/);
 assert.match(css,/#__vwb_search_panel \*,#__vwb_dom_search_panel,#__vwb_dom_search_panel \*\{-webkit-user-select:none!important/);
 assert.match(ins,/\^#\[0-9a-f\]\{6\}\$/);
});
