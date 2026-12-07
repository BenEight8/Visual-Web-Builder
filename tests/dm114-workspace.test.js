'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),path=require('node:path');
const messages=[],posted=[],saved=new Map(),panels=[];let choice='b',notice='',lastRows=[];
function makePanel(){const listeners=new Set();const panel={title:'',active:true,visible:true,listeners,revealed:0,disposed:false,webview:{html:'',postMessage:m=>{posted.push(m);return Promise.resolve(true)},onDidReceiveMessage:f=>{listeners.add(f);return{dispose:()=>listeners.delete(f)}}},onDidChangeViewState:()=>({dispose(){}}),onDidDispose:()=>({dispose(){}}),dispose(){this.disposed=true;},reveal(){this.revealed++;}};panels.push(panel);return panel;}
function session(id,entryHtml){return {id,entryHtml,panel:{revealed:0,reveal(){this.revealed++;},webview:{postMessage:m=>{messages.push([id,m]);return Promise.resolve(true)}}}};}
const a=session('a','/tmp/index.html'),b=session('b','/tmp/contact.php'),c=session('c','/tmp/about.html');b.phpMode=true;
const state={get:(k,d)=>saved.get(k)??d,update:(k,v)=>{saved.set(k,structuredClone(v));return Promise.resolve()}};
const ctx={require,__dirname:path.resolve(__dirname,'../dist'),previewFileKey:file=>path.resolve(file),crypto,path,Date,Set,Promise,setInterval,clearInterval,overlayCss:()=>'',clientConfiguration:()=>({}),clientScript:()=>'',extensionContext:{globalState:state},previewSessions:new Map([['a',a],['b',b],['c',c]]),activeSessionId:'a',vscode:{workspace:{isTrusted:true},ViewColumn:{Beside:2},window:{createWebviewPanel:makePanel,showQuickPick:async rows=>{lastRows=rows;return rows.find(x=>x.session.id===choice)},showWarningMessage:m=>notice=m,showInformationMessage:m=>notice=m}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/extension/45-detached-mode.part.js'),'utf8')+';this.api={createDmLaunchGate,openDetachedController,acceptDetachedSnapshot,closeDetachedController,detachedAction,dmSafeLayout,dmLayoutState};',ctx);
(async()=>{const t=ctx.api;await t.openDetachedController(a,true);await t.openDetachedController(b,true);try{
 const doc='a'.repeat(32),receive=(p,m)=>[...p.listeners][0](m),snap=(s,document,pageName='')=>t.acceptDetachedSnapshot(s,{channel:s.detached.channel,snapshot:{document,pageName,selection:1,available:true,editable:true,edit:true,values:{width:{value:'100px',active:true}},address:'http://127.0.0.1:1234/index.html'}});const p=panels[0],q=panels[1];
 await receive(p,{type:'ready'});snap(a,doc,'Accueil | MiniSite');assert.equal(p.title,'VWB DM · Accueil | MiniSite');snap(a,doc,'Contact | MiniSite');assert.equal(p.title,'VWB DM · Contact | MiniSite');snap(a,doc);assert.equal(p.title,'VWB DM · index.html');await receive(p,{type:'reveal-preview'});assert.equal(a.panel.revealed,1);
 await receive(p,{type:'layout-save',layout:{__vwb_panel_width_v1:'1000',__vwb_fab_pos:'{"left":0,"top":4}',__vwb_url_side_position_v1:'top-left',secret:'ignored'}});
 assert.equal(saved.get('visualWebBuilderDev.dmLayout').__vwb_panel_width_v1,'1000');assert(!('secret' in saved.get('visualWebBuilderDev.dmLayout')));
 const channel=b.detached.channel;await receive(p,{type:'switch-preview'});assert(a.detached&&b.detached&&!c.detached);assert(posted.at(-1).rows.some(x=>x.id==='b'&&x.detached));assert(posted.at(-1).rows.some(x=>x.id==='a'&&x.current));
 await receive(p,{type:'switch-target',id:'b',mode:'focus'});assert.equal(q.revealed,1);assert.equal(b.detached.channel,channel);assert(!q.disposed&&!p.disposed);
 await receive(p,{type:'switch-target',id:'missing',mode:'reuse'});assert.equal(posted.at(-1).type,'local-notice');
 await receive(q,{type:'ready'});snap(b,'b'.repeat(32));
 await receive(p,{type:'switch-target',id:'b',mode:'reuse'});assert(a.detached&&b.detached&&!q.disposed);assert.equal(posted.at(-1).type,'local-notice');
 await receive(p,{type:'switch-target',id:'b',mode:'merge'});assert(!a.detached&&b.detached&&!c.detached);assert(q.disposed);assert.equal(b.detached.panel,p);assert.equal(b.detached.layout.__vwb_panel_width_v1,'1000');assert.equal(p.listeners.size,1);
 await receive(p,{type:'ready'});snap(b,'b'.repeat(32),'Contact');assert.equal(p.title,'VWB DM · Contact');
 await receive(p,{type:'switch-target',id:'c',mode:'reuse'});assert(!a.detached&&!b.detached&&c.detached);assert.equal(panels.length,2);assert.equal(p.listeners.size,1);assert.equal(c.detached.panel,p);assert.equal(ctx.activeSessionId,'c');assert(messages.some(([id,m])=>id==='a'&&m.command==='dm-control'&&!m.enabled));
 ctx.previewSessions.delete('a');ctx.previewSessions.delete('b');await receive(p,{type:'switch-preview'});assert.equal(posted.at(-1).type,'preview-list');assert.equal(posted.at(-1).rows.length,1);assert(posted.at(-1).rows[0].current);assert.equal(notice,'');
 // One request before VS Code confirms focus is sufficient, duplicate requests are harmless.
 a.panel.active=false;a.panel.visible=true;const gate=t.createDmLaunchGate(a,a.panel);await gate.request();assert(!a.detached);a.panel.active=true;await gate.flush();assert(a.detached);await gate.request();assert.equal(panels.length,3);t.closeDetachedController(a);
 a.panel.active=false;await gate.request();gate.cancel();a.panel.active=true;await gate.flush();assert(!a.detached);
 a.panel.visible=false;await gate.request();assert(!a.detached);
 await receive(p,{type:'ready'});snap(c,'c'.repeat(32));let n=messages.length;await receive(p,{type:'action',action:'css',document:doc,selection:1,property:'width',value:'200px'});assert.equal(messages.length,n,'stale source rejected after switch');
 await receive(p,{type:'action',action:'address',document:'c'.repeat(32),selection:0,value:'contact.php'});assert.equal(messages.at(-1)[1].action.action,'address');
 assert.equal(t.detachedAction({action:'css-preview',document:doc,selection:1,property:'width',value:'20px;bad'},true),null);
 const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../package.json'),'utf8'));assert(!manifest.contributes.keybindings.some(x=>/toggleDm|focusDm/.test(x.command)));assert(!manifest.contributes.configuration.properties['visualWebBuilderDev.dmRestore']);
 console.log('PASS local notice, listed DM, focus, explicit merge, free-target transfer, layout, first-click focus gate, stale-document refusal');
}finally{for(const s of [a,b,c])t.closeDetachedController(s)}})().catch(e=>{console.error(e);process.exitCode=1});
