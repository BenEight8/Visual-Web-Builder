/* Build-only assembler. Run: node tools/build.js
 * All source fragments are ordered and concatenated unchanged. In particular,
 * client .jsfrag files share ONE browser closure, so moving their order is unsafe.
 * The generated dist/extension.bundle.js must not be edited manually.
 */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const manifest=require('./parts.json');
const source=manifest.parts.map(name=>fs.readFileSync(path.join(root,name),'utf8')).join('');
const sha=crypto.createHash('sha256').update(source).digest('hex');
if(sha!==manifest.baselineSha256)throw Error('VWB: source changed without updating and validating build manifest: '+sha);
// The generated bundle executes one folder below the root. Only root-relative
// Node imports and these three disk asset lookups need the parent-folder prefix.
const replacements=[
  ["require('./src/server/html-scanner')","require('../src/server/html-scanner')",1],
  ["require('./src/server/docker-preview')","require('../src/server/docker-preview')",1],
  ["require('./src/server/docker-offline-preview')","require('../src/server/docker-offline-preview')",1],
  ["require('./dynamic-duplicate')","require('../dynamic-duplicate')",4],
  ["require('./package.json')","require('../package.json')",1],
  ["path.join(__dirname, 'src/client/overlay.css')","path.join(__dirname, '..', 'src/client/overlay.css')",1],
  ["path.join(__dirname, 'src/client/version-easter-egg.js')","path.join(__dirname, '..', 'src/client/version-easter-egg.js')",1],
];
let code=source;
for(const [before,after,expected] of replacements){
  const count=code.split(before).length-1;
  if(count!==expected)throw Error('VWB unexpected path pattern: '+before+' ('+count+')');
  code=code.split(before).join(after);
}
const output=path.join(root,'dist','extension.bundle.js');
fs.mkdirSync(path.dirname(output),{recursive:true});
fs.writeFileSync(output,code,'utf8');
console.log('VWB bundle built:',manifest.parts.length,'fragments',code.length,'chars');
