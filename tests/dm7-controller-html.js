const fs=require('node:fs'),path=require('node:path'),Module=require('node:module');
const file=path.resolve(__dirname,'../dist/extension.bundle.js');
const vscode=require('./php-vscode-stub')();
const mod=new Module(file,module);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));const orig=mod.require.bind(mod);mod.require=id=>id==='vscode'?vscode:orig(id);
mod._compile(fs.readFileSync(file,'utf8')+'\nmodule.exports.nativeHtml=detachedNativeHtml;',file);
process.stdout.write(mod.exports.nativeHtml({phpMode:process.argv.includes('--php'),dmIdle:process.argv.includes('--idle')}));
