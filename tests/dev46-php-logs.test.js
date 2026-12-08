'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {boundedPhpLog,readPhpLogSnapshot,mountPhpLogs}=require('../src/extension/php-logs-popup');
(async()=>{
 const diagnostic={at:'2026-12-08T10:00:00Z',reason:'Délai dépassé'};
 const id='a'.repeat(64),session={phpLastDiagnostic:diagnostic,phpBackend:{docker:true,dockerContainerId:id,service:'www'}};
 let count=0;const run=(exe,args,opts,cb)=>{count++;assert.equal(exe,'docker');assert.deepEqual(args,['logs','--tail','200','--timestamps',id]);assert.equal(opts.timeout,6000);assert.equal(opts.maxBuffer,512*1024);cb(null,'access log','PHP Fatal error');};
 let out=await readPhpLogSnapshot(session,run,'linux',()=>false);assert.match(out.text,/access log/);assert.match(out.text,/PHP Fatal error/);assert.match(out.diagnostic,/Délai dépassé/);
 session.phpBackend.dockerContainerId='--help';out=await readPhpLogSnapshot(session,run,'linux',()=>false);assert.match(out.text,/Identifiant/);assert.equal(count,1);
 session.phpBackend={existing:true};assert.match((await readPhpLogSnapshot(session,run,'linux',()=>false)).text,/manuellement/);
 session.phpBackend={logText:'\x1b[31mFatal\x1b[0m\x00'};assert.equal((await readPhpLogSnapshot(session,run,'linux',()=>false)).text,'Fatal');
 assert.equal(boundedPhpLog('x'.repeat(70000)).length,65536);assert.equal(boundedPhpLog(Array(300).fill('line').join('\n')).split('\n').length,200);
 const handlers={},sent=[],nodes={};const make=tag=>({tag,hidden:false,textContent:'',style:{},classList:{add(){},remove(){}},addEventListener(){},contains(){return false;},append(...children){this.children=children;},appendChild(){},setAttribute(){},focus(){},scrollHeight:100,scrollTop:0,clientHeight:100,set id(v){nodes[v]=this;}});
 global.document={createElement:make,head:make('head'),body:make('body'),visibilityState:'visible',addEventListener(){}};
 global.window={innerWidth:1000,innerHeight:800,matchMedia:()=>({matches:true}),addEventListener:(name,fn)=>handlers[name]=fn};
 mountPhpLogs({postMessage:m=>sent.push(m)},e=>e.trusted===true);
 const button=nodes['vwb-php-logs-launcher'],popup=nodes['vwb-php-logs-popup'];
 try{button.onclick({isTrusted:false});assert.equal(sent.length,0);button.onclick({isTrusted:true});assert.equal(sent.length,1);
 const id2=sent[0].id,pre=popup.children[3];handlers.message({trusted:false,data:{command:'vwb-php-logs-result',id:id2,text:'forged'}});assert.notEqual(pre.textContent,'forged');
 handlers.message({trusted:true,data:{command:'vwb-php-logs-result',id:id2,text:'<script>not executable</script>'}});assert.equal(pre.textContent,'<script>not executable</script>');
 }finally{popup.children[0].children[2].onclick({isTrusted:true});delete global.document;delete global.window;}
 assert.equal(popup.hidden,true);
 const host=fs.readFileSync(path.join(__dirname,'../src/extension/40-panel-lifecycle.part.js'),'utf8');assert.match(host,/message.command==='vwb-php-logs-read'/);assert.match(host,/session.panel!==panel\|\|!panel.visible/);
 const server=fs.readFileSync(path.join(__dirname,'../src/server/requests/05-php-preview.part.js'),'utf8');assert.match(server,/dockerContainerId:String\(row.ID\)/);assert.match(server,/backend.logText=/);
 console.log('PASS PHP logs: Docker fixed ID and bounded output, stderr, local/manual modes, trusted outer UI and no forged result');
})().catch(e=>{console.error(e);process.exitCode=1;});
