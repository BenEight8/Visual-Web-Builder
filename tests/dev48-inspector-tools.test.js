'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {mountViewportTools}=require('../src/extension/viewport-tools');
test('responsive uses real bounded dimensions, rotation, reset and custom size',()=>{
 const make=tag=>({tag,children:[],style:{},dataset:{},classList:{add(){},remove(){}},setAttribute(){},addEventListener(){},focus(){},append(...a){this.children.push(...a);},appendChild(n){this.children.push(n);}});
 const body=make('body');global.document={createElement:make,head:make('head'),body,addEventListener(){}};let changes=0;
 try{const tool=mountViewportTools(()=>changes++),host=body.children[0],card=host.children[1],select=card.children[0].children[1],row=card.children[1],w=row.children[0],h=row.children[1],rotate=row.children[2],apply=card.children[2];
 assert.deepEqual(tool.fit(1000,800),{width:1000,height:800});
 select.children[1].onclick({isTrusted:true});assert.deepEqual(tool.fit(1000,800),{width:390,height:800});
 rotate.onclick({isTrusted:true});assert.deepEqual(tool.fit(1000,800),{width:844,height:390});
 w.value='600';h.value='500';apply.onclick({isTrusted:true});assert.deepEqual(tool.fit(1000,800),{width:600,height:500});
 select.children[0].onclick({isTrusted:true});assert.deepEqual(tool.fit(1000,800),{width:1000,height:800});assert.equal(changes,4);
 }finally{delete global.document;}
});
test('inspector additions reuse existing CSS commit and avoid active clone',()=>{
 const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8'),s=read('src/client/runtime/09-inspector-tabs.part.jsfrag'),p=read('src/client/runtime/10-field-rendering.part.jsfrag');
 assert.match(s,/commitCss\(prop,value\)/);assert.match(s,/function renderVwbComparison/);assert.match(s,/function vwbSnapshot/);assert.match(s,/__vwb_favorite_filtered/);assert.match(p,/new window.EyeDropper\(\).open\(\)/);assert.match(p,/STATE.selected!==target/);
});
