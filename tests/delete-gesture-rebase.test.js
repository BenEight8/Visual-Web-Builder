'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {scanHtml}=require('../src/server/html-scanner');
const source=fs.readFileSync(path.join(__dirname,'../src/server/html/20-delete-validation.part.js'),'utf8');
const ctx={scanHtml,crypto:require('node:crypto')};
vm.createContext(ctx);vm.runInContext(source+';this.validate=validatedHtmlDeleteTargets;this.rebase=rebaseGestureStylesForDeletion;',ctx);
function example(css,body){return '<!doctype html><html><head><style data-vwb-gesture-rules="1">\n'+css+'\n</style></head><body>'+body+'</body></html>';}
function run(html, ids){
 const scan=scanHtml(html);
 const ranges=ids.map(id=>{
  const r=scan.byId.get(id);assert.ok(r,'missing '+id);return {start:r.start,end:r.closeEnd??r.end};
 });
 return ctx.rebase(html,scan,ranges,null);
}
function apply(html,edits){let out=html;for(const edit of [...edits].sort((a,b)=>b.start-a.start))out=out.slice(0,edit.start)+edit.text+out.slice(edit.end);return out;}
let checks=0;
function check(name,fn){fn();checks++;console.log('PASS',name);}
check('supprimer h1 sous section.hero avec sélecteur VWB nth',()=>{
 const html=example('section.hero > h1:nth-of-type(1) { width: 1199px; }','<section class="hero"><h1>Bonjour</h1></section>');
 const result=run(html,['html:1/body:1/section:1/h1:1']);assert.equal(result.ok,true,result.error);
 const next=apply(html,result.edits);assert.doesNotMatch(next,/1199px/);
});
check('décaler nth-of-type des h1 restants sans toucher à leurs styles',()=>{
 const css='section.hero > h1:nth-of-type(1) { width: 111px; }\nsection.hero > h1:nth-of-type(2) { width: 222px; }';
 const html=example(css,'<section class="hero"><h1>Premier</h1><h1>Second</h1></section>');
 const result=run(html,['html:1/body:1/section:1/h1:1']);assert.equal(result.ok,true,result.error);
 const next=apply(html,result.edits);assert.doesNotMatch(next,/111px/);assert.match(next,/h1:nth-of-type\(1\) \{ width: 222px/);
});
check('sélecteur id/classe du parent conservé et ordinal de section recalé',()=>{
 const html=example('#landing > section:nth-of-type(2) > h1 {width: 77px}',
  '<main id="landing"><section class="hero"><h1>Autre</h1></section><section class="hero"><h1>Cible</h1></section></main>');
 const result=run(html,['html:1/body:1/main:1/section:1']);assert.equal(result.ok,true,result.error);
 const next=apply(html,result.edits);assert.match(next,/#landing > section:nth-of-type\(1\) > h1 \{width: 77px\}/);
});
check('supprimer élément sans lien avec nth conserve règle identique',()=>{
 const css='section.hero > h1:nth-of-type(2) {height:44px}';
 const html=example(css,'<p>Retirer</p><section class="hero"><h1>A</h1><h1>B</h1></section>');
 const result=run(html,['html:1/body:1/p:1']);assert.equal(result.ok,true,result.error);assert.equal(result.edits.length,0);
});
check('sélecteur réellement non reconnu refuse sans modification',()=>{
 const html=example('section:is(.hero) > h1:nth-of-type(1) {width:10px}','<section class="hero"><h1>A</h1></section>');
 const result=run(html,['html:1/body:1/section:1/h1:1']);assert.equal(result.ok,false);assert.equal(result.edits,undefined);
});
check('sélecteur ambigu refuse sans modification',()=>{
 const html=example('section > h1:nth-of-type(1) {width:10px}',
 '<section><h1>A</h1></section><section><h1>B</h1></section>');
 const result=run(html,['html:1/body:1/section:1/h1:1']);assert.equal(result.ok,false);
});
check('plusieurs h1 supprimés, ordinal du troisième correctement décalé',()=>{
 const html=example('section.hero > h1:nth-of-type(3) {width:30px}',
 '<section class="hero"><h1>A</h1><h1>B</h1><h1>C</h1></section>');
 const result=run(html,['html:1/body:1/section:1/h1:1','html:1/body:1/section:1/h1:2']);
 assert.equal(result.ok,true,result.error);assert.match(apply(html,result.edits),/nth-of-type\(1\) \{width:30px\}/);
});
check('images directes body : conserver position visualisée ou bloquer sans snapshot',()=>{
 const html=example('body > img:nth-of-type(2) {width:60px}',
 '<img src="a.png"><img src="b.png">');
 const scan=scanHtml(html),first='html:1/body:1/img:1',second='html:1/body:1/img:2';
 const a=scan.byId.get(first);const ranges=[{start:a.start,end:a.end}];
 const without=ctx.rebase(html,scan,ranges,null);assert.equal(without.ok,false);
 const result=ctx.rebase(html,scan,ranges,{mode:'initial-containing-block',zoom:100,items:[{nodeId:second,x:12,y:40,width:60,height:50}]});
 assert.equal(result.ok,true,result.error);const next=apply(html,result.edits);
 assert.match(next,/img:nth-of-type\(1\)/);assert.match(next,/position: absolute/);assert.match(next,/left: 12\.000px/);
});
console.log('PASS '+checks+' deletion CSS rebase regressions');
