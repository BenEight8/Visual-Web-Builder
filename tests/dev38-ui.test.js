'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('restore only one category, preserving relative order of others',()=>{
 const s=read('src/client/runtime/03-external-navigation.part.jsfrag'),a=s.indexOf('  function categoryRestoredOrder('),b=s.indexOf('  function openCategoryMenu(',a);
 const restore=vm.runInNewContext('('+s.slice(a,b).trim()+')');
 const order=['B','C','D','A','E'],defaults=['A','B','C','D','E'];
 assert.equal(JSON.stringify(restore(order,'A',defaults)),JSON.stringify(['A','B','C','D','E']));
 assert.equal(JSON.stringify(restore(['E','C','A','D','B'],'A',defaults)),JSON.stringify(['A','E','C','D','B']));
 assert.equal(JSON.stringify(restore(order,'B',defaults)),JSON.stringify(['C','B','D','A','E']));
 assert.equal(JSON.stringify(order),JSON.stringify(['B','C','D','A','E']));
});
test('external modal backdrop is not removed before click; native DM geometry and focus safeguards',()=>{
 const modal=read('src/client/runtime/07-dom-hit-testing.part.jsfrag'),dm=read('src/extension/45-detached-mode.part.js'),css=read('src/client/overlay.css'),zoom=read('src/client/runtime/01-page-zoom.part.jsfrag'),brand=read('src/client/runtime/04-floating-panel.part.jsfrag');
 assert.match(modal,/externalNavDialog\.addEventListener\('pointerdown',function\(e\)\{if\(e.target===externalNavDialog\)\{e.preventDefault\(\);e.stopPropagation\(\);\}\}\)/);
 assert.ok(modal.includes("e.stopImmediatePropagation();closeExternalNavDialog();"));
 assert.ok(dm.includes("if(!target.panel.visible||target.panel.viewColumn===panel.viewColumn)"));
 assert.ok(dm.includes("if(!panel.active)panel.reveal(undefined,false)"));
 assert.ok(dm.includes("pinSpace=Math.max(22,pinHeight+6)"));
 assert.ok(zoom.includes("(dmPanelZone?.bottom||0)+48"));
 assert.ok(css.includes("--vwb-dm-notice-top"));
 assert.ok(brand.includes("hold.bumped.add(index)"));
 const p=JSON.parse(read('package.json'));assert.ok(!p.contributes.menus['editor/title'].some(x=>x.command==='visualWebBuilderDev.checkUpdates'));assert.ok(p.contributes.commands.some(x=>x.command==='visualWebBuilderDev.checkUpdates'));
});
