'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const pkg=require('../package.json');
const manifest=require('../tools/parts.json');
const {selectRelease,channelFor}=require('../src/extension/update-manager');
test('current development manifest, preserved extension identity and checked source baseline',()=>{
 assert.equal(pkg.version,'1.1.7-dev.1');
 assert.equal(pkg.publisher+'.'+pkg.name,'local-ben.visual-web-builder-dev');
 assert.equal(manifest.targetVersion,pkg.version);
 assert.equal(manifest.profile,'public-dev');
 const source=manifest.parts.map(p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8')).join('');
 assert.equal(crypto.createHash('sha256').update(source).digest('hex'),manifest.baselineSha256);
 assert.equal(channelFor(pkg.version),'dev');
});
test('1.1.4 stable asset is visible to Public and isolated from DEV',()=>{
 const asset={id:1,name:'visual-web-builder-1.1.4.vsix',size:100,state:'uploaded',digest:'sha256:'+'a'.repeat(64)};
 const release={tag_name:'v1.1.4',draft:false,prerelease:false,assets:[asset]};
 assert.equal(selectRelease([release],'1.1.3').version,'1.1.4');
 assert.equal(selectRelease([release],'1.1.4-dev.49'),null);
 assert.equal(selectRelease([release],'1.1.4'),null);
});

test('1.1.5 upgrades Public 1.1.4 and DEV.3, rejects all older DEV builds and accepts a future DEV only by explicit selection',()=>{
 const {selectPublicTransition,selectDevTransition,eligibleUpdate}=require('../src/extension/update-manager');
 const row=version=>({tag_name:'v'+version,draft:false,prerelease:version.includes('-dev.'),assets:[{id:1,name:'visual-web-builder-'+(version.includes('-dev.')?'dev-':'')+version+'.vsix',state:'uploaded',size:100,digest:'sha256:'+'a'.repeat(64)}]});
 const rows=[row('1.1.4'),row('1.1.5-dev.1'),row('1.1.5-dev.2'),row('1.1.5-dev.3'),row('1.1.5')];
 assert.equal(selectRelease(rows,'1.1.4').version,'1.1.5');
 assert.equal(selectPublicTransition(rows,'1.1.5-dev.3').version,'1.1.5');
 assert.equal(selectRelease(rows,'1.1.5'),null);
 assert.equal(selectDevTransition(rows,'1.1.5'),null);
 assert.equal(selectDevTransition([...rows,row('1.1.6-dev.1')],'1.1.5').version,'1.1.6-dev.1');
 assert(eligibleUpdate('1.1.5-dev.3','1.1.5'));assert(!eligibleUpdate('1.1.5','1.1.5-dev.3'));assert(!eligibleUpdate('1.1.5','1.1.4'));
});

test('1.1.6 Public upgrades stable 1.1.5 and DEV.13, without offering old DEV builds',()=>{
 const {selectPublicTransition,selectDevTransition}=require('../src/extension/update-manager');
 const stable={tag_name:'v1.1.6',draft:false,prerelease:false,assets:[{id:1,name:'visual-web-builder-1.1.6.vsix',size:100,state:'uploaded',digest:'sha256:'+'a'.repeat(64)}]};
 const dev={tag_name:'v1.1.6-dev.13',draft:false,prerelease:true,assets:[{id:2,name:'visual-web-builder-dev-1.1.6-dev.13.vsix',size:100,state:'uploaded',digest:'sha256:'+'b'.repeat(64)}]};
 assert.equal(selectRelease([stable,dev],'1.1.5').version,'1.1.6');
 assert.equal(selectPublicTransition([stable,dev],'1.1.6-dev.13').version,'1.1.6');
 assert.equal(selectRelease([stable,dev],'1.1.6'),null);
 assert.equal(selectDevTransition([stable,dev],'1.1.6'),null);
});
