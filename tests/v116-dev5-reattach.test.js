'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
test('reattach reveals exact existing preview only on explicit Shift request',()=>{
 const code=read('src/extension/45-detached-mode.part.js');const events=[],ctx={releaseDmBinding:()=>events.push('release'),detachedSend:()=>events.push('disable')};
 const close=vm.runInNewContext(code.slice(code.indexOf('function closeDetachedController('),code.indexOf('function acceptDetachedSnapshot('))+'\ncloseDetachedController',ctx);
 const session={panel:{reveal:(column,preserve)=>events.push(['reveal',column,preserve])},detached:{panel:{dispose:()=>events.push('dispose')},channel:'x'}};
 close(session);assert.deepEqual(events,['release','disable','dispose']);events.length=0;
 close(session,true);assert.deepEqual(events,['release','disable','dispose',['reveal',undefined,false]]);
});
test('favorite hit testing is scoped to the isolated UI and ordering preserves animation',()=>{
 const s=read('src/client/runtime/09-inspector-tabs.part.jsfrag'),f=read('src/client/runtime/03-external-navigation.part.jsfrag'),css=read('src/client/overlay.css');
 assert(s.includes('vwbUiMount.elementFromPoint?.(x,y)'));assert(s.includes('insertion-(from<insertion?1:0)'));
 assert(f.includes("row.animate?.("));assert(css.includes('label.__vwb_field_inactive{opacity:1!important}'));assert(css.includes('__vwb_favorite_drop_before'));
});