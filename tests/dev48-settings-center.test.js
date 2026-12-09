'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {schemaFrom,settingsGroups,validate,register}=require('../src/extension/settings-center');
const schema=schemaFrom(require('../package.json'));
test('all declared configuration keys appear exactly once',()=>{const keys=settingsGroups(schema).flatMap(x=>x.keys);assert.equal(new Set(keys).size,keys.length);assert.deepEqual(keys.slice().sort(),Object.keys(schema).sort());});
test('settings validation is typed, bounded and local PHP only',()=>{assert(validate('panelWidth',1480,schema));assert(!validate('panelWidth',99999,schema));assert(!validate('showHints','true',schema));assert(!validate('cssCategoryHoldDelay',51,schema));assert(validate('phpExistingServerUrl','http://127.0.0.1:8080',schema));assert(!validate('phpExistingServerUrl','https://example.com',schema));assert(!validate('__proto__',1,schema));});
test('only active trusted panel with current nonce can apply allowlisted settings',async()=>{
 const writes=[],messages=[],commands=new Map(),context={extension:{packageJSON:require('../package.json')},subscriptions:[]};
 const cfg={get:(k,d)=>d,update:async(...a)=>writes.push(a)},vscode={workspace:{isTrusted:true,workspaceFolders:[{}],getConfiguration:()=>cfg,getWorkspaceFolder:()=>({})},ConfigurationTarget:{Global:1,Workspace:2,WorkspaceFolder:3},commands:{registerCommand:(k,f)=>(commands.set(k,f),{}),executeCommand:async()=>{}},window:{}};
 let changed=[];const service=register(vscode,context,keys=>{changed=keys;});const panel={visible:true,active:true,webview:{postMessage:m=>messages.push(m)},onDidDispose(){}};
 service.open(panel,'classic',null,{});const id=messages[0].instance;assert.equal(messages[0].state.groups.flatMap(x=>x.items).length,Object.keys(schema).length);
 await service.action(panel,'bad','apply',[{key:'panelWidth',value:900}]);assert.equal(writes.length,0);
 await service.action(panel,id,'apply',[{key:'panelWidth',value:900},{key:'port',value:99999}]);assert.equal(writes.length,0);
 panel.active=false;await service.action(panel,id,'apply',[{key:'panelWidth',value:900}]);assert.equal(writes.length,0);panel.active=true;
 await service.action(panel,id,'apply',[{key:'panelWidth',value:900},{key:'phpExecutable',value:'php'},{key:'phpDocumentRoot',value:'public'}]);assert.deepEqual(writes,[['panelWidth',900,2],['phpExecutable','php',1],['phpDocumentRoot','public',3]]);assert.equal(changed.length,3);
 vscode.workspace.isTrusted=false;await service.action(panel,id,'apply',[{key:'panelWidth',value:800}]);assert.equal(writes.length,3);
 service.open(panel,'classic');assert.equal(messages.at(-1).open,false);await service.action(panel,id,'apply',[{key:'panelWidth',value:800}]);assert.equal(writes.length,3);
});
