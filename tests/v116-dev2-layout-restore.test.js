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
test('native DM restore never opens a missing controller after a delay',()=>{
 const s=read('src/extension/45-detached-mode.part.js'),life=read('src/extension/10-lifecycle.part.js');
 assert(!s.includes('function scheduleMissingDmRestore('));
 assert(!life.includes('function scheduleNativePreviewBatch('));
 const finish=section(s,'function finishDmRestore(','function restorePendingDmForPreview(');
 assert(!finish.includes('.reveal('));
 assert(finish.includes('openDetachedController(session,session.dmIdle||record.native,panel,record.layout)'));
});
