'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const src=fs.readFileSync(path.join(root,'src/server/css/10-style-targets.part.js'),'utf8');
const chunk=src.slice(src.indexOf('async function updateGestureStylesAtSource('),src.indexOf('async function migrateLegacyGeneratedCss()'));
let saved='<!doctype html><html><head><title>Test</title></head><body></body></html>';
const ctx={
  entryHtml:'/tmp/index.html',rootDir:'/tmp',path,
  vscode:{Uri:{file:p=>p},workspace:{openTextDocument:async()=>({getText:()=>saved})}},
  isSafeCssProperty:p=>/^(width|height|left|top|position)$/.test(p),
  mutateCssSourceBatch:(css,target,changes)=>({text:css+'\n'+target.selector+' {'+changes.map(c=>c.property+':'+c.value).join(';')+'}',highlightStart:0,highlightEnd:1}),
  applyDocumentMutation:async(file,body)=>{saved=body;return{ok:true,version:42};}
};
vm.createContext(ctx);vm.runInContext(chunk+';this.run=updateGestureStylesAtSource;',ctx);
(async()=>{
 const args={items:[{selector:'#game',changes:[{property:'width',value:'620px'}]}],source:{kind:'html-style'},label:'Resize'};
 let a=await ctx.run(args);
 assert.equal(a.ok,true);assert.match(saved,/data-vwb-gesture-rules="1"/);assert.match(a.gestureCssText,/#game\s*\{/);assert.match(a.gestureCssText,/620px/);
 args.items[0].changes[0].value='680px';
 a=await ctx.run(args);
 assert.equal(a.ok,true);assert.equal((saved.match(/data-vwb-gesture-rules/g)||[]).length,1);assert.match(a.gestureCssText,/680px/);
 assert.equal(a.gestureCssText, saved.match(/<style[^>]*data-vwb-gesture-rules="1"[^>]*>([\s\S]*?)<\/style>/)[1]);
 console.log('PASS html gesture rules are returned after persistence, without needing a reload');
})().catch(e=>{console.error(e);process.exitCode=1;});
