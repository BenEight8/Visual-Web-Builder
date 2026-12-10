'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {schemaFrom,settingsGroups,validate,register}=require('../src/extension/settings-center');
const schema=schemaFrom(require('../package.json'));
test('all declared configuration keys appear exactly once',()=>{const keys=settingsGroups(schema).flatMap(x=>x.keys);assert.equal(new Set(keys).size,keys.length);assert.deepEqual(keys.slice().sort(),Object.keys(schema).filter(k=>!['appearanceRadius','panelOpacity','panelWidth','panelHeight'].includes(k)).sort());});
test('settings validation is typed, bounded and local PHP only',()=>{assert(validate('panelWidth',1480,schema));assert(!validate('panelWidth',99999,schema));assert(!validate('showHints','true',schema));assert(!validate('cssCategoryHoldDelay',51,schema));assert(validate('phpExistingServerUrl','http://127.0.0.1:8080',schema));assert(!validate('phpExistingServerUrl','https://example.com',schema));assert(!validate('__proto__',1,schema));});
test('only active trusted panel with current nonce can apply allowlisted settings',async()=>{
 const writes=[],messages=[],commands=new Map(),context={extension:{packageJSON:require('../package.json')},subscriptions:[]};
 const cfg={get:(k,d)=>d,update:async(...a)=>writes.push(a)},vscode={workspace:{isTrusted:true,workspaceFolders:[{},{}],getConfiguration:()=>cfg,getWorkspaceFolder:()=>({})},ConfigurationTarget:{Global:1,Workspace:2,WorkspaceFolder:3},commands:{registerCommand:(k,f)=>(commands.set(k,f),{}),executeCommand:async()=>{}},window:{}};
 let changed=[];const service=register(vscode,context,keys=>{changed=keys;});const panel={visible:true,active:true,webview:{postMessage:m=>messages.push(m)},onDidDispose(){}};
 service.open(panel,'classic',null,{});const id=messages[0].instance;assert.equal(messages[0].state.groups.flatMap(x=>x.items).length,Object.keys(schema).length-4);
 await service.action(panel,'bad','apply',[{key:'panelWidth',value:900}]);assert.equal(writes.length,0);
 await service.action(panel,id,'apply',[{key:'panelWidth',value:900},{key:'port',value:99999}]);assert.equal(writes.length,0);
 panel.active=false;await service.action(panel,id,'apply',[{key:'panelWidth',value:900}]);assert.equal(writes.length,0);panel.active=true;
 await service.action(panel,id,'apply',[{key:'panelWidth',value:900},{key:'phpExecutable',value:'php'},{key:'phpDocumentRoot',value:'public'}]);assert.deepEqual(writes,[['panelWidth',900,2],['phpExecutable','php',1],['phpDocumentRoot','public',3]]);assert.equal(changed.length,3);
 vscode.workspace.isTrusted=false;await service.action(panel,id,'apply',[{key:'panelWidth',value:800}]);assert.equal(writes.length,3);
 service.open(panel,'classic');assert.equal(messages.at(-1).open,false);await service.action(panel,id,'apply',[{key:'panelWidth',value:800}]);assert.equal(writes.length,3);
});

test('settings launcher is between update and environment; only the outer host sends actions',()=>{
 const fs=require('node:fs'),path=require('node:path'),read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
 const child=read('src/client/runtime/00-bootstrap.part.jsfrag'),classic=read('src/extension/40-panel-lifecycle.part.js'),dm=read('src/extension/45-detached-mode.part.js');
 assert.match(child,/<button id="__vwb_update"[^>]*>[\s\S]*?<\/button><button id="__vwb_settings"[^>]*>[\s\S]*?<\/button><span id="__vwb_environment"/);
 assert.ok(!child.includes('vwb-settings-action'));
 assert.match(classic,/if\(e\.data\?\.command==='vwb-settings-popup'\)\{\s*if\(!isTrustedHostMessage\(e\)\)return;/);
 assert.match(dm,/if\(d\.command==='vwb-settings-popup'\)\{if\(e\.source!==window&&e\.origin===window\.origin\)/);
 assert.match(classic,/executeCommand\('visualWebBuilderDev.settingsCenterAction',panel,message.instance,message.action,message.payload\)/);
 assert.match(read('src/extension/10-lifecycle.part.js'),/registerCommand\('visualWebBuilderDev.openSettings',[\s\S]*?executeCommand\('visualWebBuilderDev.settingsCenterOpen'/);
 assert.doesNotMatch(read('src/client/runtime/09-inspector-tabs.part.jsfrag'),/renderVwbAppearance\(/);
});

test('settings use one tab at a time with directional transitions and a bounded scroll area',()=>{
 const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/extension/settings-center.js'),'utf8');
 assert.match(src,/setAttribute\('role','tablist'\)/);assert.match(src,/g\.el\.hidden=!on/);assert.match(src,/next>prev\?'in-right':'in-left'/);assert.match(src,/height:min\(430px,calc\(100% - 16px\)\)/);assert.match(src,/\.content\{flex:1 1 0;min-height:0;overflow:auto/);assert.doesNotMatch(src,/node\('details','group'\)/);
});

test('appearance only contains accent, with validated custom colors and all layout options retained in Interface',()=>{
 const groups=settingsGroups(schema);assert.deepEqual(groups[0].keys,['appearanceAccent']);assert(!groups.flatMap(g=>g.keys).some(k=>['appearanceRadius','panelOpacity','panelWidth','panelHeight'].includes(k)));assert(validate('appearanceAccent','#12aBef',schema));assert(validate('appearanceAccent','violet',schema));assert(!validate('appearanceAccent','red;url(https://example.com)',schema));
});

test('reset to an already saved default is not dirty and footer buttons share tooltips without press transform',()=>{
 const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../src/extension/settings-center.js'),'utf8');
 assert.match(src,/Object\.is\(reset\?item\.default:value,item\.value\)\)pending\.delete/);
 assert.match(src,/wrapFooterTip\(native,[\s\S]*?wrapFooterTip\(discard,[\s\S]*?wrapFooterTip\(apply,/);
 assert.match(src,/button:active:not\(:disabled\)\{transform:none\}/);
});
