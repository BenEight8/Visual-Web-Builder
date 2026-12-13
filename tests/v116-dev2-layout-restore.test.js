'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
function section(s,start,end){const a=s.indexOf(start),b=s.indexOf(end,a);assert(a>=0&&b>a);return s.slice(a,b);}
test('settings retain usable height even when the main VWB panel is near the top',()=>{
 const card={style:{}},content={style:{}},ctx={card,content,standalone:false,window:{},innerWidth:1000,innerHeight:650,document:{documentElement:{clientWidth:1000,clientHeight:650}},anchor:{left:90,right:130,top:65,panelTop:48,panelBottom:620}};
 const fn=vm.runInNewContext(section(read('src/extension/settings-center.js'),'function position(){if(!card||standalone)return;','\n function finish()')+'\nposition',ctx);
 fn();assert.equal(card.style.height,'430px');assert.equal(card.style.top,'8px');assert.equal(content.style.minHeight,'0');
 ctx.innerHeight=200;ctx.document.documentElement.clientHeight=200;fn();assert.equal(card.style.height,'184px');assert.equal(card.style.overflowY,'auto');assert.equal(content.style.minHeight,'72px');
});
test('restore only creates a missing controller if no native DM tab is waiting',()=>{
 const session={restoreDmIntent:true,disposed:false,panel:{}},tasks=new Map();let id=0,opens=0;
 const groups=[{tabs:[{input:{viewType:'visualWebBuilderDev.detached'}}]}],ctx={extensionShuttingDown:false,restoreWebviewsOnReload:()=>true,vscode:{workspace:{isTrusted:true},window:{tabGroups:{all:groups}}},previewSessions:new Map([['x',session]]),idleDmSessions:new Set(),pendingDmRestores:new Map(),setTimeout:f=>{tasks.set(++id,f);return id;},clearTimeout:n=>tasks.delete(n),openDetachedController:async()=>{opens++;}};
 const schedule=vm.runInNewContext(section(read('src/extension/45-detached-mode.part.js'),'function scheduleMissingDmRestore(session){','async function restoreDetachedPanel')+'\nscheduleMissingDmRestore',ctx);
 function tick(){const [key,fn]=tasks.entries().next().value;tasks.delete(key);fn();}
 schedule(session);tick();assert.equal(opens,0);assert.equal(tasks.size,1);
 groups[0].tabs=[];tick();assert.equal(opens,1);
 session.restoreDmIntent=false;schedule(session);assert.equal(tasks.size,0);
});
