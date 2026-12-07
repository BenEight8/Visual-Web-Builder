'use strict';
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.resolve(__dirname,'../dist/extension.bundle.js'),vscode=require('./php-vscode-stub')();
const mod=new Module(file,module);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));const orig=mod.require.bind(mod);mod.require=id=>id==='vscode'?vscode:orig(id);
mod._compile(fs.readFileSync(file,'utf8')+'\nmodule.exports.test={clientScript,overlayCss,detachedNativeHtml};',file);
const t=mod.exports.test,mode=process.argv[2],prefs=JSON.parse(process.argv[3]||'{}'),php=process.argv.includes('--php');
if(mode==='dm')process.stdout.write(t.detachedNativeHtml({entryHtml:'/tmp/test.'+(php?'php':'html'),phpMode:php,detached:{layout:prefs}}));
else process.stdout.write('<!doctype html><html><head><title>Persistence smoke</title><style>'+t.overlayCss()+'</style></head><body><p id="target">Content</p><script>'+t.clientScript({extensionVersion:'1.1.4-dev.27',panelWidth:1000,panelHeight:400,panelOpacity:.96,phpPreview:php,previewPreferences:prefs,previewHostHandshake:true,__vwbRequestToken:'a'.repeat(64)})+'</script></body></html>');
