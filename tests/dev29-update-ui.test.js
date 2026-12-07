'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('Update is placed in the brand row between version and environment exactly once',()=>{
 const html=read('src/client/runtime/00-bootstrap.part.jsfrag');
 assert.equal(html.split('id="__vwb_update"').length-1,1);
 const version=html.indexOf('id="__vwb_brand_version"'),update=html.indexOf('id="__vwb_update"'),env=html.indexOf('id="__vwb_environment"'),actions=html.indexOf('id="__vwb_actions"');
 assert.ok(version<update&&update<env&&env<actions);
});
test('all popup triggers have explicit active state and a shared hover restoration path',()=>{
 const tip=read('src/client/runtime/04-floating-panel.part.jsfrag');
 const dom=read('src/client/runtime/15-selection-state.part.jsfrag');
 const css=read('src/client/overlay.css');
 assert.ok(tip.includes('target===opacityToggle||target===searchToggle||target===domSearchButton'));
 assert.ok(tip.includes('setTimeout(()=>attempt(false),130)'));
 assert.ok(dom.includes("new MutationObserver(syncDomSearchExpanded)"));
 for(const selector of ['#__vwb_search_control.open #__vwb_search_toggle','#__vwb_family_row #__vwb_dom_search[aria-expanded="true"]','#__vwb_actions #__vwb_opacity_toggle[aria-expanded="true"]'])assert.ok(css.includes(selector));
});
