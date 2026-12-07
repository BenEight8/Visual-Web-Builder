'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
test('manual preview placement ignores orphan native groups but retains live preview groups',()=>{
 const s=fs.readFileSync(path.join(__dirname,'../src/extension/45-detached-mode.part.js'),'utf8'),a=s.indexOf('function preferredPreviewColumn('),b=s.indexOf('function dmPreviewPlacement(',a);
 const tab={input:{viewType:'visualWebBuilderDev.preview'}},groups=[{viewColumn:1,tabs:[]},{viewColumn:2,tabs:[tab,tab]},{viewColumn:3,tabs:[]}];
 const ctx={vscode:{window:{tabGroups:{all:groups,activeTabGroup:groups[0]}}},previewSessions:new Map(),idleDmSessions:new Set()};
 const choose=vm.runInNewContext('('+s.slice(a,b).trim()+')',ctx);
 assert.equal(choose(null,null,false),undefined);assert.equal(choose(),2);
 ctx.previewSessions.set('live',{panel:{viewColumn:3}});assert.equal(choose(null,null,false),3);
 ctx.previewSessions.get('live').disposed=true;assert.equal(choose(null,null,false),undefined);
});