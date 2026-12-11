'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'../src/extension/40-panel-lifecycle.part.js'),'utf8');
test('explicit duplicate open reveals the existing native panel, notifies once and provides retry action',async()=>{
 const uri={scheme:'file',fsPath:path.resolve('/project/index.php')},sessions=new Map(),reveals=[],notices=[];
 let choose;const panel={visible:true,active:false,reveal(...args){reveals.push(args);}};
 const session={id:'a',entryHtml:uri.fsPath,panel,disposed:false};sessions.set('a',session);
 const window={state:{focused:true},showInformationMessage:(...args)=>{notices.push(args);return new Promise(r=>choose=r);}};
 const ctx=vm.createContext({path,process,Date,Promise,vscode:{window,Uri:{file:fsPath=>({scheme:'file',fsPath})}},previewSessions:sessions,activeSessionId:null});
 vm.runInContext(src.slice(src.indexOf('const previewOpeningByFile='),src.indexOf('// A single SSE connection'))+'\nthis.open=openPreview;this.direct=openPreviewForUri;',ctx);
 assert.equal(await ctx.open(uri),session);assert.deepEqual(reveals[0],[undefined,false]);assert.equal(ctx.activeSessionId,'a');assert.match(notices[0][0],/index\.php.*déjà ouvert/);
 assert.equal(await ctx.open(uri),session);assert.equal(notices.length,1);assert.equal(reveals.length,2);
 panel.visible=false;assert.equal(await ctx.open(uri),session);assert.equal(reveals.length,3);
 choose('Afficher l’aperçu');await Promise.resolve();await Promise.resolve();assert.equal(reveals.length,4);
 window.state.focused=false;assert.equal(await ctx.open(uri),session);assert.equal(reveals.length,5);
 assert.equal(await ctx.open(),session);assert.equal(reveals.length,5);
 assert.equal(await ctx.direct(uri,{viewColumn:2,preserveFocus:true}),session);assert.equal(reveals.length,5);
 assert.equal(await ctx.direct(uri),session);assert.equal(reveals.length,6);assert.equal(sessions.size,1);
});
