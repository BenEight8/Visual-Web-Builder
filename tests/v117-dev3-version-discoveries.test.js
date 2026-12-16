'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {KEY,recordVersionDiscovery,validDiscoveryId}=require('../src/extension/version-discoveries');
test('version discovery increments are durable, serialized and recover from failed writes',async()=>{
 const stored=new Map();
 const make=()=>({get:(k,d)=>stored.get(k)??d,update:async(k,v)=>{await new Promise(r=>setTimeout(r,5));stored.set(k,v);}});
 const state=make();
 assert.deepEqual(await Promise.all([recordVersionDiscovery(state),recordVersionDiscovery(state),recordVersionDiscovery(state)]),[1,2,3]);
 assert.equal(stored.get(KEY),3);
 assert.equal(await recordVersionDiscovery(make()),4);
 await assert.rejects(recordVersionDiscovery({get:()=>4,update:async()=>{throw Error('disk');}}));
 assert.equal(await recordVersionDiscovery(make()),5);
 stored.set(KEY,'invalid');assert.equal(await recordVersionDiscovery(make()),1);
 assert(validDiscoveryId('abc-123'));assert(!validDiscoveryId({}));assert(!validDiscoveryId('a'.repeat(81)));
});
