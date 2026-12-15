'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
test('literal PHP echo analysis never evaluates code or mistakes comments and interpolation for output',()=>{
 const s=read('src/server/requests/05-php-preview.part.js'),a=s.indexOf('function phpLiteralEchoes('),b=s.indexOf('function phpInternalPreviewHtml(',a);
 const extract=vm.runInNewContext('('+s.slice(a,b).trim()+')');
 const input="<?php\n// echo 'ignored';\nclass Thief { function steal(){ echo \"Le personnage vole.\"; echo ('Autre'); echo \"$message\"; echo 'a'.'b'; /* echo 'ignored'; */ echo '<b>literal</b>'; } }\n";
 assert.equal(JSON.stringify(extract(input)),JSON.stringify([{line:3,text:'Le personnage vole.'},{line:3,text:'Autre'},{line:3,text:'<b>literal</b>'}]));
 assert.equal(extract('<?php interface IWriterDevice { public function write(string $message): void; }').length,0);
 assert.equal(extract('<?php $s="echo fake"; echo $s;').length,0);
});
test('PHP rendered text is included in normal selection, family and DM search paths',()=>{
 const boot=read('src/client/runtime/00-bootstrap.part.jsfrag'),tip=read('src/client/runtime/06-tooltips.part.jsfrag'),sel=read('src/client/runtime/15-selection-state.part.jsfrag'),dm=read('src/client/runtime/18-context-menu-and-boot.part.jsfrag');
 assert.ok(boot.includes("span.setAttribute('data-vwb-php-text','rendered')"));assert.ok(boot.includes('span.appendChild(node)'));assert.ok(tip.includes("?'echo':'texte PHP'"));assert.ok(sel.includes("==='literal'?'<span> · echo':'<span> · texte PHP'"));assert.ok(dm.includes('label:domSearchLabel(el),crumb:crumbLabel(el),text:directText(el)'));
});