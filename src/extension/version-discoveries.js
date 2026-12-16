'use strict';
// A single queue shared by normal previews and detached controllers in this extension host.
const KEY='visualWebBuilderDev.versionDiscoveries';
let pending=Promise.resolve();
function recordVersionDiscovery(state){
 const task=pending.then(async()=>{
   if(!state||typeof state.get!=='function'||typeof state.update!=='function')throw Error('Global state unavailable');
   const stored=state.get(KEY,0);
   const count=Number.isSafeInteger(stored)&&stored>=0?Math.min(stored+1,Number.MAX_SAFE_INTEGER):1;
   await state.update(KEY,count);
   return count;
 });
 pending=task.catch(()=>{});
 return task;
}
function validDiscoveryId(id){return typeof id==='string'&&/^[a-z0-9-]{1,80}$/.test(id);}
module.exports={KEY,recordVersionDiscovery,validDiscoveryId};
