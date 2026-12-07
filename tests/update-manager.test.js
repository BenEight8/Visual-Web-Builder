'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const {compare,devVersion,stableVersion,channelFor,selectRelease,redirectAllowed,request}=require('../src/extension/update-manager');
const asset={id:123,name:'visual-web-builder-dev-1.1.4-dev.28.vsix',state:'uploaded',size:10,digest:'sha256:'+crypto.createHash('sha256').update('test').digest('hex')};
const release={draft:false,prerelease:true,tag_name:'v1.1.4-dev.28',assets:[asset],body:'Notes'};
test('numeric DEV version ordering and channel isolation',()=>{assert.equal(compare('1.1.4-dev.10','1.1.4-dev.9'),1);assert.equal(compare('1.1.4-dev.27','1.1.4-dev.28'),-1);assert.equal(devVersion('1.1.4'),null);});
test('select only newer verified private DEV releases',()=>{assert.equal(selectRelease([release],'1.1.4-dev.27').version,'1.1.4-dev.28');for(const r of [{...release,draft:true},{...release,prerelease:false},{...release,assets:[{...asset,digest:null}]},{...release,assets:[{...asset,name:'bad.vsix'}]}])assert.equal(selectRelease([r],'1.1.4-dev.27'),null);assert.equal(selectRelease([release],'1.1.4-dev.28'),null);});
test('redirect restricted to HTTPS GitHub asset servers',()=>{assert.equal(redirectAllowed(new URL('https://release-assets.githubusercontent.com/a')),true);for(const u of ['https://evil.example/a','http://release-assets.githubusercontent.com/a','https://release-assets.githubusercontent.com.evil.example/a','https://release-assets.githubusercontent.com:444/a'])assert.equal(redirectAllowed(new URL(u)),false);});
test('download redirect never forwards Authorization',async()=>{const calls=[];const fake=async(url,options)=>{calls.push(options);return calls.length===1?{status:302,headers:{get:()=> 'https://release-assets.githubusercontent.com/a'},body:{cancel:async()=>{}}}:{ok:true,status:200};};await request('https://api.github.com/repos/BenEight8/Visual-Web-Builder/releases/assets/123','fake','application/octet-stream',undefined,fake);assert.equal(calls[0].headers.Authorization,'Bearer fake');assert.equal(calls[1].headers,undefined);});

test('stable channel accepts only stable releases and never DEV assets',()=>{
 const stable={draft:false,prerelease:false,tag_name:'v1.1.5',assets:[{...asset,name:'visual-web-builder-1.1.5.vsix'}]};
 assert.equal(stableVersion('1.1.5-dev.1'),null);
 assert.equal(channelFor('1.1.4'),'stable');
 assert.equal(selectRelease([release,stable],'1.1.4').version,'1.1.5');
 assert.equal(selectRelease([release,stable],'1.1.4-dev.27').version,'1.1.4-dev.28');
 assert.equal(selectRelease([{...stable,assets:[{...asset,name:'visual-web-builder-dev-1.1.5.vsix'}]}],'1.1.4'),null);
 assert.throws(()=>compare('1.1.4','1.1.4-dev.28'));
});
test('anonymous public request omits Authorization',async()=>{
 const fake=async(url,options)=>{assert.equal(Object.hasOwn(options.headers,'Authorization'),false);return {ok:true,status:200};};
 await request('https://api.github.com/repos/BenEight8/Visual-Web-Builder/releases',null,'application/vnd.github+json',undefined,fake);
});
test('public version never prompts for or accesses a secret when repository is private',async()=>{
 let run,errors=[];const {register}=require('../src/extension/update-manager');
 const oldFetch=global.fetch;
 global.fetch=async()=>({ok:false,status:404,body:{cancel:async()=>{}}});
 try{
  const vscode={env:{},commands:{registerCommand:(name,fn)=>{if(name.endsWith('checkUpdates'))run=fn;return {};}},
   ProgressLocation:{Notification:1},window:{showInformationMessage:async()=> 'Vérifier',withProgress:async(o,fn)=>fn({}),showErrorMessage:async msg=>errors.push(msg),showInputBox:async()=>assert.fail('Public token prompt')}};
  const context={extension:{packageJSON:{version:'1.1.4'}},subscriptions:[],secrets:{get:async()=>assert.fail('Public secret read'),store:async()=>assert.fail('Public secret write'),delete:async()=>assert.fail('Public secret delete')}};
  register(vscode,context);await run();assert.equal(errors.length,1);assert.match(errors[0],/404/);
 }finally{global.fetch=oldFetch;}
});
