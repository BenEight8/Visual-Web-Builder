'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('BODY is a general page context in both modes and selected BODY has neutral heading',()=>{
 const s=read('src/client/runtime/18-context-menu-and-boot.part.jsfrag');
 assert.match(s,/const emptyCanvas=!target\|\|target===document.documentElement\|\|bodyContext/);
 assert.match(s,/selectedBody=STATE.selected===document.body/);assert.match(s,/restrictedContext\?\(selectedBody\|\|bodyContext\|\|STATE\.selected\|\|phpStaticEditLocked\(\)\|\|!\(STATE\.edit\|\|INSPECT_ONLY\)\?'Commandes générales'/);
});
test('context tools only open in visible current preview with exact origin and PHP availability',()=>{
 const s=read('src/client/runtime/18-context-menu-and-boot.part.jsfrag'),h=read('src/extension/40-panel-lifecycle.part.js');
 assert.match(s,/readAction\('▣','Responsive'/);assert.match(s,/if\(PHP_PREVIEW&&!CONFIG.phpInternalSource\)readAction/);
 assert.match(h,/if\(d.__vwbHost==='preview-tool-open'\)\{if\(e.origin===new URL\(initialUrl\).origin&&!pendingFrame/);
 assert.match(h,/d.tool==='php-logs'&&phpLogsEnabled/);
});
