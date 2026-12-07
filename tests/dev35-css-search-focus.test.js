'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
test('CSS option search suppresses the native focus outline while retaining its blue focus styling',()=>{
 const css=fs.readFileSync(path.join(__dirname,'../src/client/overlay.css'),'utf8');
 assert.ok(css.includes('#__vwb_root #__vwb_search_input:is(:focus,:focus-visible),\n#__vwb_search_panel #__vwb_search_input:is(:focus,:focus-visible){outline:none!important;}'));
 assert.ok(css.includes('#__vwb_search_input:focus{border-color:var(--vwb-accent)!important;box-shadow:0 0 0 2px rgba(90,162,255,.16)!important}'));
 assert.ok(css.includes('#__vwb_search_panel.__vwb_search_floating_input #__vwb_search_input:focus{border-color:#5aa2ff!important;box-shadow:0 0 0 2px rgba(90,162,255,.16)!important;}'));
});
