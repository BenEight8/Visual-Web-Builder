'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'../src/server/history/10-history-and-edits.part.js'),'utf8');
const start=code.indexOf('async function applyDocumentMutation(filePath, newText, meta = {}, options = {}) {');
const stop=code.indexOf('  const uri = vscode.Uri.file(filePath);',start);
assert(start>=0&&stop>start);
const prefix=code.slice(start,stop)+'  return {ok:true};\n}';
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'vwb-rc-test-'));
const project=path.join(folder,'project'), outside=path.join(folder,'outside');
fs.mkdirSync(project);fs.mkdirSync(outside);
fs.writeFileSync(path.join(project,'ok.css'),'h1{}');
fs.writeFileSync(path.join(outside,'secret.css'),'body{}');
fs.symlinkSync(path.join(outside,'secret.css'),path.join(project,'link.css'));
const ctx={fs,path,rootDir:project,vscode:{workspace:{isTrusted:true}},isInside(root,candidate){const r=path.relative(root,candidate);return !r.startsWith('..')&&!path.isAbsolute(r);}};
vm.createContext(ctx);vm.runInContext(prefix+';this.mutate=applyDocumentMutation;',ctx);
(async()=>{
 try{
  assert.equal((await ctx.mutate(path.join(project,'ok.css'),'' )).ok,true);
  assert.equal((await ctx.mutate(path.join(outside,'secret.css'),'' )).ok,false);
  assert.equal((await ctx.mutate(path.join(project,'link.css'),'' )).ok,false);
  ctx.vscode.workspace.isTrusted=false;
  assert.equal((await ctx.mutate(path.join(project,'ok.css'),'' )).ok,false);
  console.log('PASS 4 workspace/write-target boundary checks');
 } finally {fs.rmSync(folder,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
