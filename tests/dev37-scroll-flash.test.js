'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('popup entrance is clipped inside its natural-height frame, not the scrollable notes',()=>{
 const s=read('src/extension/update-popup.js');
 assert.match(s,/\.phase-frame\{display:flow-root;overflow:clip;min-width:0\}/);
 assert.ok(s.includes("frame.appendChild(area);body.appendChild(frame)"));
 assert.match(s,/\.content\{[^}]*overflow-y:auto/);
 assert.match(s,/\.phase\{animation:enter/);
});
test('category entrance clips horizontal scroll in either direction without changing vertical scrolling',()=>{
 const css=read('src/client/overlay.css');
 assert.ok(css.includes('#__vwb_root #__vwb_drawer:has(> #__vwb_fields:is(.__vwb_tab_fields_in_forward,.__vwb_tab_fields_in_backward)){overflow-x:hidden!important;}'));
 assert.match(css,/@keyframes __vwb_tab_fields_in_forward\{/);
 assert.match(css,/@keyframes __vwb_tab_fields_in_backward\{/);
});
