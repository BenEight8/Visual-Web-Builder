'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const {collectCssUsage,literalUsage}=require('../src/server/css-preview-usage');
test('literal counts exclude PHP, comments and scripts and deduplicate classes per element',()=>{
 const source='<link rel="stylesheet" href="../style.css">\n<div class="foo foo foobar" id="test">A</div>\n<!-- <div class="foo"> -->\n<?php echo \'<div class="foo">\'; ?>\n<script>const a="<div class=foo>";</script>\n<p class=foo data-a="1">B</p>';
 const result=literalUsage(source,'sub/index.php','style.css'),m=new Map(result.tokens.map(([token,count,line])=>[token,[count,line]]));
 assert.equal(result.linked,true);assert.deepEqual(m.get('.foo'),[2,2]);assert.deepEqual(m.get('.foobar'),[1,2]);assert.deepEqual(m.get('#test'),[1,2]);assert.deepEqual(m.get('[data-a]'),[1,6]);assert.deepEqual(m.get('div'),[1,2]);
});
test('workspace index stays bounded, skips dependencies and stores only validated file IDs',async()=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'vwb-css-usage-'));
 try{
  await fs.writeFile(path.join(root,'style.css'),'.foo{}');
  await fs.writeFile(path.join(root,'index.html'),'<div class=foo></div>');
  await fs.mkdir(path.join(root,'node_modules'));await fs.writeFile(path.join(root,'node_modules','hidden.html'),'<div class=foo></div>');
  await fs.mkdir(path.join(root,'sub'));await fs.writeFile(path.join(root,'sub','page.php'),'<span class=foo></span>');
  const {data,targets}=await collectCssUsage(root,path.join(root,'style.css'));
  assert.equal(data.files.length,2);assert.equal(targets.size,2);
  assert(data.files.every(f=>targets.has(f.id)&&f.tokens.some(([t,c])=>t==='.foo'&&c===1)));
 }finally{await fs.rm(root,{recursive:true,force:true});}
});
