'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const pkg=require('../package.json');
const manifest=require('../tools/parts.json');
const {selectRelease,channelFor}=require('../src/extension/update-manager');
test('1.1.4 stable manifest, preserved extension identity and unmodified DEV.49 source baseline',()=>{
 assert.equal(pkg.version,'1.1.4');
 assert.equal(pkg.publisher+'.'+pkg.name,'local-ben.visual-web-builder-dev');
 assert.equal(manifest.targetVersion,pkg.version);
 assert.equal(manifest.profile,'public-stable');
 const source=manifest.parts.map(p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8')).join('');
 assert.equal(crypto.createHash('sha256').update(source).digest('hex'),'7cd0d3c9993bc4e642b1669df3d011bfff1981f296618ed7a611bc84fbecf3b5');
 assert.equal(channelFor(pkg.version),'stable');
});
test('1.1.4 stable asset is visible to Public and isolated from DEV',()=>{
 const asset={id:1,name:'visual-web-builder-1.1.4.vsix',size:100,state:'uploaded',digest:'sha256:'+'a'.repeat(64)};
 const release={tag_name:'v1.1.4',draft:false,prerelease:false,assets:[asset]};
 assert.equal(selectRelease([release],'1.1.3').version,'1.1.4');
 assert.equal(selectRelease([release],'1.1.4-dev.49'),null);
 assert.equal(selectRelease([release],'1.1.4'),null);
});
