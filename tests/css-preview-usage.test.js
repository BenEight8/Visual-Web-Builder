'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const {collectCssUsage,literalUsage,phpSource}=require('../src/server/css-preview-usage');
test('literal counts include static PHP echo but exclude comments, dynamic code and scripts',()=>{
 const source='<link rel="stylesheet" href="../style.css">\n<div class="foo foo foobar" id="test">A</div>\n<!-- <div class="foo"> -->\n<?php echo \'<div class="foo">\'; ?>\n<script>const a="<div class=foo>";</script>\n<p class=foo data-a="1">B</p>\n<?php echo "<div class=$dynamic>"; ?>';
 const result=literalUsage(source,'sub/index.php','style.css'),m=new Map(result.tokens.map(([token,count,line])=>[token,[count,line]]));
 assert.equal(result.linked,true);assert.deepEqual(m.get('.foo'),[3,2]);assert.deepEqual(m.get('.foobar'),[1,2]);assert.deepEqual(m.get('#test'),[1,2]);assert.deepEqual(m.get('[data-a]'),[1,6]);assert.deepEqual(m.get('div'),[2,2]);
 assert.deepEqual(phpSource("<?php require_once __DIR__ . '/header.php'; include dirname(__DIR__) . '/common/footer.php'; ?>",'sub/index.php').includes,['sub/header.php','common/footer.php']);
 const php=literalUsage('<?php echo \'<link href="/css/style.css" rel="stylesheet">\'; ?>','header.php','public/css/style.css');
 assert.deepEqual(php.links,['/css/style.css']);
 assert.deepEqual(literalUsage('<link rel="stylesheet" href="<?= \'style.css\' ?>">','index.php','style.css').links,['style.css']);
 assert.deepEqual(literalUsage('<link rel="stylesheet" href="<?= $base ?>/style.css">','index.php','style.css').links,[]);
});
test('only exact stylesheet links and their PHP include graph count; ignore other projects and shared footer callers',async()=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'vwb-css-usage-'));
 const put=async(name,source)=>{const file=path.join(root,name);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,source);};
 try{
  await put('project-a/public/css/style.css','.foo{}');
  await put('project-a/public/index.php',"<?php require __DIR__ . '/../includes/header.php'; include __DIR__ . '/../includes/footer.php'; ?>\n<div class=foo></div>");
  await put('project-a/includes/header.php',"<?php echo '<link rel=\"stylesheet\" href=\"/css/style.css\">'; ?>");
  await put('project-a/includes/footer.php','<span class=foo></span>');
  await put('project-a/public/unrelated.php',"<?php include __DIR__ . '/../includes/footer.php'; ?>\n<div class=foo></div>");
  await put('project-a/public/not-linked.html','<div class=foo></div>');
  await put('project-a/public/wrong.html','<link rel="stylesheet" href="other/style.css"><div class=foo></div>');
  await put('project-a/node_modules/hidden.html','<link rel="stylesheet" href="/css/style.css"><div class=foo></div>');
  await put('project-b/public/css/style.css','.foo{}');
  await put('project-b/public/index.html','<link rel="stylesheet" href="css/style.css"><div class=foo></div>');
  const {data,targets}=await collectCssUsage(root,path.join(root,'project-a/public/css/style.css'));
  assert.equal(data.scope,'project-a');assert.equal(data.scanned,6);assert.equal(targets.size,3);
  assert.deepEqual(data.files.map(f=>f.path),['project-a/includes/footer.php','project-a/includes/header.php','project-a/public/index.php']);
  assert(data.files.find(f=>f.path.endsWith('header.php')).linked);
  assert(data.files.find(f=>f.path.endsWith('index.php')).inherited);
  assert(data.files.every(f=>targets.has(f.id)));
  const other=await collectCssUsage(root,path.join(root,'project-b/public/css/style.css'));
  assert.deepEqual(other.data.files.map(f=>f.path),['project-b/public/index.html']);
  await put('project-a/public/css/unused.css','.foo{}');
  assert.equal((await collectCssUsage(root,path.join(root,'project-a/public/css/unused.css'))).data.files.length,0);
 }finally{await fs.rm(root,{recursive:true,force:true});}
});
test('relative CSS in shared PHP header is resolved from the including page, not merely the basename',async()=>{
 const root=await fs.mkdtemp(path.join(os.tmpdir(),'vwb-css-relative-'));
 const put=async(name,source)=>{const file=path.join(root,name);await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,source);};
 try{
  await put('public/css/style.css','.foo{}');await put('includes/head.php','<link rel="stylesheet" href="css/style.css">');
  await put('public/index.php',"<?php include __DIR__ . '/../includes/head.php'; ?>");
  await put('admin/index.php',"<?php include __DIR__ . '/../includes/head.php'; ?>");
  const {data}=await collectCssUsage(root,path.join(root,'public/css/style.css'));
  assert.deepEqual(data.files.map(f=>f.path),['includes/head.php','public/index.php']);
 }finally{await fs.rm(root,{recursive:true,force:true});}
});
