'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),Module=require('node:module');
const file=path.resolve(__dirname,'../dist/extension.bundle.js'),vscode=require('./php-vscode-stub')();
const mod=new Module(file,module);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));const orig=mod.require.bind(mod);mod.require=id=>id==='vscode'?vscode:orig(id);
mod._compile(fs.readFileSync(file,'utf8')+'\nmodule.exports.test={sourceSyncRecords,sourceSyncTouched,sourceSyncCapture,sourceSyncResolve};',file);
const t=mod.exports.test;
const range=(s,needle)=>{const start=s.indexOf(needle);assert.ok(start>=0,needle);return {start,end:start+needle.length};};
test('HTML: partial attributes, multiline, multiple cursors, direct text, comments and incomplete tags',()=>{
 const s='<html><body><button\n class="btn"\n id="x">Envoyer</button>\n<!-- ignored -->\n<p>Texte</p><img src="a.png"><div>incomplete';
 const p=t.sourceSyncRecords(s,false);
 assert.deepEqual(t.sourceSyncTouched(p,[range(s,'class="btn"')]).map(r=>r.tagName),['button']);
 assert.deepEqual(t.sourceSyncTouched(p,[range(s,'id="x">Envoyer</button>\n<!-- ignored -->\n<p>')]).map(r=>r.tagName),['button','p']);
 assert.deepEqual(t.sourceSyncTouched(p,[range(s,'Texte'),range(s,'src="a.png"')]).map(r=>r.tagName),['p','img']);
 assert.deepEqual(t.sourceSyncTouched(p,[range(s,'ignored')]),[]);
 assert.deepEqual(t.sourceSyncTouched(p,[range(s,'incomplete')]),[]);
 const n=s.indexOf('Envoyer')+2;assert.deepEqual(t.sourceSyncTouched(p,[{start:n,end:n}]).map(r=>r.tagName),['button']);
});
test('PHP: literal included template and repeated dynamic anchors, stale renders and ambiguity',()=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'vwb-source-sync-'));
 try{
 const page=path.join(root,'index.php'),header=path.join(root,'header.php');
 const source='<div class="links">\n<?php foreach ($links as $url => $label): ?>\n<a class="<?= $currentPage === $url ? "active" : "" ?>" href="<?= $url ?>"><?= $label ?></a>\n<?php endforeach; ?>\n</div>';
 fs.writeFileSync(page,'<html><body><?php require __DIR__ . "/header.php"; ?></body></html>');fs.writeFileSync(header,source);
 const session={phpMode:true,rootDir:root,phpDocumentRoot:root,entryHtml:page};
 const rendered='<html><body><div class="links"><a class="active" href="/">Accueil</a><a class="" href="/about">À propos</a><a class="" href="/contact">Contact</a></div><div class="other"><a href="/else">Autre</a></div></body></html>';
 const token=t.sourceSyncCapture(session,rendered,'/index.php');assert.ok(token);
 const snap=session.sourceSyncRenders.get(token),selected=range(source,'$label): ?>\n<a class="<?= $currentPage === $url ? "active" : "" ?>" href="<?= $url ?>"><?= $label ?></a>\n<?php endforeach;');
 const result=t.sourceSyncResolve(snap,header,[selected]);assert.deepEqual(result.ids,['html:1/body:1/div:1/a:1','html:1/body:1/div:1/a:2','html:1/body:1/div:1/a:3']);
 assert.deepEqual(t.sourceSyncResolve(snap,header,[range(source,'foreach ($links')]).ids,[]);
 fs.appendFileSync(header,'\n');assert.match(t.sourceSyncResolve(snap,header,[selected]).reason,/actualise/);
 fs.writeFileSync(header,source+source);const next=session.sourceSyncRenders.get(t.sourceSyncCapture(session,rendered,'/index.php'));assert.deepEqual(t.sourceSyncResolve(next,header,[selected]).ids,[]);
 }finally{fs.rmSync(root,{recursive:true,force:true});}
});
test('manifest command available from code editor context, bridge selects only current snapshot',()=>{
 const root=path.resolve(__dirname,'..'),p=require('../package.json'),host=fs.readFileSync(path.join(root,'src/extension/40-panel-lifecycle.part.js'),'utf8'),client=fs.readFileSync(path.join(root,'src/client/runtime/18-context-menu-and-boot.part.jsfrag'),'utf8');
 assert.ok(p.contributes.menus['editor/context'].some(x=>x.command==='visualWebBuilderDev.sourceSync'));
 assert.ok(host.includes('d.token!==currentSourceSyncToken'));assert.ok(host.includes('syncSourceToken(pendingSourceSyncToken)'));
 assert.ok(client.includes('data.token!==CONFIG.sourceSyncToken'));assert.ok(client.includes('setSelectionElements(elements,{primary:elements[0]})'));
});