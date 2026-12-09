'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {releaseCatalog}=require('../src/extension/update-manager');
const v=n=>'1.1.4-dev.'+n;
const r=(n,body,extra={})=>({tag_name:'v'+v(n),draft:false,prerelease:true,body,published_at:'2026-12-09T10:00:00Z',...extra});
test('catalog includes exact version, date, channel and bounded actual published notes',()=>{
 const rows=[r(47,'Fix 47'),r(48,'# VWB 48\nNew\n## Historique de compatibilité (versions précédentes)\nOld'),r(46,'Fix 46'),r(49,'Draft',{draft:true}),r(50,'Wrong',{prerelease:false}),r(45,'Bad date',{published_at:'bad'})];
 const result=JSON.parse(releaseCatalog(rows,v(45),v(48)));assert.deepEqual(result.map(x=>x.version),[v(48),v(47),v(46)]);assert.equal(result[0].date,'2026-12-09T10:00:00Z');assert.doesNotMatch(result[0].body,/Old/);
 assert.equal(JSON.parse(releaseCatalog(rows,v(48))).length,1);assert.equal(JSON.parse(releaseCatalog(rows,v(45)))[0].date,null);
});
