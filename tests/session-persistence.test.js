'use strict';
// Real VWB server and serializers with a disk-independent VS Code API stub.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),Module=require('node:module');
const file=path.resolve(__dirname,'../dist/extension.bundle.js'),vscode=require('./php-vscode-stub')();
const mod=new Module(file,module);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));const orig=mod.require.bind(mod);mod.require=id=>id==='vscode'?vscode:orig(id);
mod._compile(fs.readFileSync(file,'utf8')+'\nmodule.exports.test={openPreviewForUri,restorePreviewPanel,restoreDetachedPanel,openDetachedController,closePreviewSession,stopAllPreviews,previewSessions,idleDmSessions,previewPreferenceKey,dmLayoutKey,pendingDmRestores,deactivate,context:c=>{extensionContext=c;extensionShuttingDown=false;}};',file);const t=mod.exports.test;
const root=fs.mkdtempSync(path.join(os.tmpdir(),'vwb-persistence-'));
const state=()=>{const map=new Map();return{get:(k,d)=>map.has(k)?structuredClone(map.get(k)):d,update:async(k,v)=>{map.set(k,structuredClone(v));},map}};
const globalState=state(),workspaceState=state();t.context({globalState,workspaceState});
let restoreOnReload=true;
const originalConfig=vscode.workspace.getConfiguration;vscode.workspace.getConfiguration=(...args)=>{const config=originalConfig(...args);return {...config,get:(key,fallback)=>key==='restoreWebviewsOnReload'?restoreOnReload:config.get(key,fallback)};};
vscode.workspace.getWorkspaceFolder=()=>({uri:{fsPath:root}});vscode.ViewColumn={One:1,Active:-1,Beside:-2};vscode.window.tabGroups={all:[]};
function panelFactory(type,title,placement){const listeners=new Set(),disposeListeners=new Set();const panel={type,title,viewColumn:typeof placement==='object'?placement.viewColumn:type.endsWith('detached')?2:1,active:true,visible:true,disposed:false,listeners,posted:[],webview:{html:'',options:{},postMessage(m){panel.posted.push(m);return Promise.resolve(true);},onDidReceiveMessage(f){listeners.add(f);return{dispose:()=>listeners.delete(f)}}},onDidDispose(f){disposeListeners.add(f);return{dispose:()=>disposeListeners.delete(f)}},onDidChangeViewState(){return{dispose(){}}},dispose(){this.disposed=true;for(const f of [...disposeListeners])f();},reveal(){this.revealed=true;}};return panel;}
vscode.window.createWebviewPanel=panelFactory;vscode.window.showWarningMessage=m=>{throw Error(m)};
const uri=name=>({scheme:'file',fsPath:path.join(root,name)}),recv=(p,m)=>[...p.listeners][0](m);
const patchA={__vwb_panel_width_v1:'1000',__vwb_drawer_height:'315',__vwb_ui_opacity_v1:'85',__vwb_url_side_position_v1:'top-left',__vwb_url_top_width_v1:'680',__vwb_page_zoom_v1:'125',__vwb_tab:'HTML',__vwb_edit_mode:'0',__vwb_collapsed:'1'};
const patchB={__vwb_panel_width_v1:'740',__vwb_drawer_height:'180',__vwb_page_zoom_v1:'80',__vwb_php_inspect:'0',__vwb_tab:'Texte'};
async function post(s,patch,token=s.requestToken){return fetch(`http://127.0.0.1:${s.serverPort}/__vwb/ui-state`,{method:'POST',headers:{'content-type':'application/json','x-vwb-session':token},body:JSON.stringify({previewPreferences:patch})});}
async function read(s){const html=await(await fetch(`http://127.0.0.1:${s.serverPort}/${path.basename(s.entryHtml)}`)).text();const m=/const CONFIG = (.*);\r?\n/.exec(html);assert(m,'injected config');return JSON.parse(m[1]).previewPreferences;}
(async()=>{try{
 fs.writeFileSync(uri('a.html').fsPath,'<title>A</title><p>A</p>');fs.writeFileSync(uri('b.php').fsPath,'<?php echo "<title>B</title><p>B</p>"; ?>');
 let a=await t.openPreviewForUri(uri('a.html')),b=await t.openPreviewForUri(uri('b.php'));
 assert.equal((await post(a,patchA,'0'.repeat(64))).status,403);
 assert.equal((await post(a,{...patchA,__vwb_sel_node:'secret',__vwb_nav:'http://old:1234',__vwb_page_zoom_v1:'125'})).status,200);
 assert.equal((await post(b,patchB)).status,200);
 assert.deepEqual(await read(a),patchA);assert.deepEqual(await read(b),patchB);
 assert.equal((await post(a,{__vwb_page_zoom_v1:'invalid',__vwb_tab:'<script>'})).status,200);assert.deepEqual(await read(a),patchA);
 await t.openDetachedController(a,true);await t.openDetachedController(b,true);
 const da=a.detached.panel,db=b.detached.panel;
 const la={__vwb_panel_width_v1:'1100',__vwb_url_width_v2:'760',__vwb_url_side_position_v1:'top-right',__vwb_tab:'Fond'},lb={__vwb_panel_width_v1:'620',__vwb_url_width_v2:'470',__vwb_url_side_position_v1:'bottom'};
 await recv(da,{type:'layout-save',layout:la});await recv(da,{type:'pin-save',pinned:false});await recv(db,{type:'layout-save',layout:lb});
 await recv(da,{type:'global-ui-save',patch:{cssFavorites:['color','padding','<invalid>'],categoryOrder:['Fond','Essentiel']}});assert.deepEqual(globalState.get('visualWebBuilderDev.globalUiState').cssFavorites,['color','padding']);assert.deepEqual(globalState.get('visualWebBuilderDev.globalUiState').categoryOrder,['Fond','Essentiel']);
 assert.deepEqual(workspaceState.get(t.dmLayoutKey(a)),{...la,__vwb_dm_pinned:'0'});assert.deepEqual(workspaceState.get(t.dmLayoutKey(b)),{...lb,__vwb_dm_pinned:'1'});
 const aToken=a.requestToken,oldA=a.panel,oldB=b.panel;
 await t.deactivate();assert(!da.disposed&&!db.disposed&&!oldA.disposed&&!oldB.disposed,'native tabs survive extension shutdown');assert.equal(t.previewSessions.size,0);
 t.context({globalState,workspaceState});
 const pa=panelFactory('visualWebBuilderDev.preview','A',1),pb=panelFactory('visualWebBuilderDev.preview','B',1),dpa=panelFactory('visualWebBuilderDev.detached','DM A',2),dpb=panelFactory('visualWebBuilderDev.detached','DM B',3);
 const desc=s=>({vwbPanel:{version:1,entryHtml:s.entryHtml,rootDir:root}}),dmDesc=(s,l)=>({vwbDm:{version:1,entry:s.entryHtml,layout:l}});
 await t.restoreDetachedPanel(dpa,dmDesc(a,{...la,__vwb_dm_pinned:'0'}));assert.equal(t.pendingDmRestores.size,1);
 await t.restorePreviewPanel(pa,desc(a));await t.restorePreviewPanel(pb,desc(b));
 await t.restoreDetachedPanel(dpb,dmDesc(b,{...lb,__vwb_dm_pinned:'1'}));
 const sessions=[...t.previewSessions.values()];a=sessions.find(x=>x.entryHtml.endsWith('a.html'));b=sessions.find(x=>x.entryHtml.endsWith('b.php'));
 assert(a.requestToken!==aToken);assert.deepEqual(await read(a),patchA);assert.deepEqual(await read(b),patchB);
 assert.equal(a.detached.panel,dpa);assert.equal(b.detached.panel,dpb);assert.equal(a.detached.layout.__vwb_dm_pinned,'0');assert.equal(a.detached.layout.__vwb_url_width_v2,'760');assert.equal(b.detached.layout.__vwb_panel_width_v1,'620');assert(!dpa.revealed&&!dpb.revealed);assert.equal(t.pendingDmRestores.size,0);
 assert.equal(a.history.length,0);assert.equal(b.history.length,0);
 // Explicit closure does not reopen the preview or detach it again on a manual open.
 dpa.dispose();await t.closePreviewSession(a,true,true);assert(!b.disposed);a=await t.openPreviewForUri(uri('a.html'));assert(!a.detached);assert.deepEqual(await read(a),patchA);
 await t.openDetachedController(a,true);assert.equal(a.detached.layout.__vwb_url_width_v2,'760');assert.equal(a.detached.layout.__vwb_dm_pinned,'0');
 const idle=panelFactory('visualWebBuilderDev.detached','idle',2);await t.restoreDetachedPanel(idle,{vwbDm:{version:1,entry:'',layout:la}});assert.equal(idle.title,'VWB DM · Aucun aperçu');assert.equal(t.idleDmSessions.size,1);
 // Default clean restart must close the actual VWB panels, not just mocked serializers.
 restoreOnReload=false;
 const cleanA=a.panel,cleanB=b.panel,cleanDm=a.detached.panel;
 await t.deactivate();assert(cleanA.disposed&&cleanB.disposed&&cleanDm.disposed&&idle.disposed);assert.equal(t.previewSessions.size,0);assert.equal(t.idleDmSessions.size,0);
 t.context({globalState,workspaceState});
 const stale=panelFactory('visualWebBuilderDev.preview','stale',1),staleDm=panelFactory('visualWebBuilderDev.detached','stale DM',2);
 await t.restorePreviewPanel(stale,desc(a));await t.restoreDetachedPanel(staleDm,dmDesc(a,la));
 assert(stale.disposed&&staleDm.disposed);assert.equal(t.previewSessions.size,0);assert.equal(t.pendingDmRestores.size,0);
 a=await t.openPreviewForUri(uri('a.html'));assert(!a.detached);assert.deepEqual(await read(a),patchA);
 await t.openDetachedController(a,true);assert.equal(a.detached.layout.__vwb_url_width_v2,'760');
 // Different VS Code workspace has no per-file layout state even for same URI.
 t.context({globalState,workspaceState:state()});await t.closePreviewSession(a,true);a=await t.openPreviewForUri(uri('a.html'));assert.deepEqual(await read(a),{});
 console.log('PASS authenticated allowlist, independent HTML/PHP prefs, fresh token, both serializer orders, native tab survival, pin/layout, voluntary closure, idle DM, workspace isolation');
 }finally{await t.stopAllPreviews(true);fs.rmSync(root,{recursive:true,force:true});}})().catch(e=>{console.error(e);process.exitCode=1;});
