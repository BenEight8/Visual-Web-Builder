'use strict';
const assert=require('node:assert/strict'),{spawn}=require('node:child_process'),path=require('node:path'),vm=require('node:vm');
(async()=>{
 const fixture=spawn(process.execPath,[path.join(__dirname,'dev8-dialog-navigation-server.js')],{stdio:['pipe','pipe','inherit']});
 try{
 const data=await new Promise((resolve,reject)=>{let buf='';fixture.stdout.on('data',c=>{buf+=c;const end=buf.indexOf('\n');if(end>=0)resolve(JSON.parse(buf.slice(0,end)));});fixture.on('error',reject);fixture.on('exit',code=>reject(Error('fixture exit '+code)));});
 const base=new URL(data.url).origin;
 const html=await(await fetch(data.url)).text();const bridge=html.match(/<script id="__vwb_dialog_bridge">([\s\S]*?)<\/script>/)[1];assert(html.indexOf('__vwb_dialog_bridge')<html.indexOf('window.earlyConfirm'));
 async function request(kind,message,value='',override={}){return fetch(base+'/__vwb/javascript-dialog',{method:'POST',headers:{'Content-Type':'application/json','Origin':base,'Sec-Fetch-Site':'same-origin','X-VWB-Session':data.token,...override},body:JSON.stringify({kind,message,value})});}
 for(const [kind,msg,v,result] of [['alert','message','',null],['confirm','refuser','',false],['confirm','accepter','',true],['prompt','question','défaut','défaut accepté']]){const r=await request(kind,msg,v);assert.equal(r.status,200);assert.deepEqual(await r.json(),{ok:true,value:result});}
 assert.equal((await request('confirm','x','',{'X-VWB-Session':'bad'})).status,403);assert.equal((await request('confirm','x','',{Origin:'https://example.com'})).status,403);assert.equal((await request('other','x')).status,400);
 const calls=[];let reply={ok:true,value:true};class XHR{open(method,url,async){calls.push([method,url,async]);}setRequestHeader(k,v){if(k==='X-VWB-Session')assert.equal(v,data.token);}send(body){this.status=200;this.responseText=JSON.stringify(reply);calls.push(JSON.parse(body));}}
 const window={parent:{},XMLHttpRequest:XHR};const ctx={window,document:{currentScript:{remove(){}}},console:{warn(){}}};vm.runInNewContext(bridge,ctx);
 assert.equal(window.confirm('ok'),true);assert.deepEqual(calls[0],['POST','/__vwb/javascript-dialog',false]);reply={ok:true,value:false};assert.equal(window.confirm('cancel'),false);reply={ok:true,value:'typed'};assert.equal(window.prompt('message','default'),'typed');reply={ok:false};assert.equal(window.confirm('error'),false);assert.equal(window.prompt('error'),null);assert.equal(window.alert('error'),undefined);
 console.log('PASS actual HTTP authorization, modal API stub, synchronous confirm/prompt return values and fail-closed behavior');
 }finally{fixture.stdin.end();await new Promise(r=>fixture.once('exit',r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
