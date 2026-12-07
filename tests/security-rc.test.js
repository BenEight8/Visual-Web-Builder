'use strict';
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const http=require('node:http');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'src/server/requests/10-router.part.js'),'utf8');
const head=source.slice(0,source.indexOf('async function handleRequest('));
const ctx={Buffer,URL,crypto,vscode:{workspace:{isTrusted:true}},sendJson(res,code,obj){res.writeHead(code,{'content-type':'application/json'});res.end(JSON.stringify(obj));}};
vm.createContext(ctx);vm.runInContext(head+';this.auth=authorizePreviewRequest;',ctx);
const token=crypto.randomBytes(32).toString('hex');
const session={serverPort:0,requestToken:token};
const origin=()=>`http://127.0.0.1:${session.serverPort}`;
let tests=0;
const server=http.createServer((req,res)=>{
 if(!ctx.auth(req,res,session))return;
 res.writeHead(200,{'content-type':'application/json'});res.end('{"ok":true}');
});
function req(method,pathname,options={}) {return new Promise((resolve,reject)=>{
 const url=new URL(pathname,origin());
 const request=http.request(url,{method,headers:{...(options.host?{Host:options.host}:{}),...(options.origin?{Origin:options.origin}:{}),...(options.type?{'Content-Type':options.type}:{}),...(options.token?{'X-VWB-Session':options.token}:{}),...(options.site?{'Sec-Fetch-Site':options.site}:{})}},response=>{
 let data='';response.on('data',c=>data+=c);response.on('end',()=>resolve({status:response.statusCode,body:data}));
 });request.on('error',reject);request.end(method==='POST'?'{}':undefined);
});}
async function check(name,method,expected,opts={},route='/__vwb/style') {const result=await req(method,route,opts);tests++; assert.equal(result.status,expected,`${name}: ${result.status} ${result.body}`);}
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 session.serverPort=server.address().port;
 try {
  await check('missing capability','POST',403,{type:'application/json'});
  await check('wrong capability','POST',403,{type:'application/json',token:crypto.randomBytes(32).toString('hex')});
  await check('form post','POST',415,{type:'application/x-www-form-urlencoded'});
  await check('cross origin','POST',403,{type:'application/json',token,origin:'https://evil.example'});
  await check('null origin','POST',403,{type:'application/json',token,origin:'null'});
  await check('cross-site fetch','POST',403,{type:'application/json',token,site:'cross-site'});
  await check('host rebinding','POST',403,{type:'application/json',token,host:`evil.example:${session.serverPort}`});
  await check('non-vwb POST','POST',405,{type:'application/json',token},'/index.html');
  await check('valid request','POST',200,{type:'application/json',token,origin:origin(),site:'same-origin'});
  await check('GET page','GET',200,{},'/index.html');
  ctx.vscode.workspace.isTrusted=false;
  await check('untrusted workspace','POST',403,{type:'application/json',token});
  ctx.vscode.workspace.isTrusted=true;
  session.requestToken=crypto.randomBytes(32).toString('hex');
  await check('rotated token rejects previous','POST',403,{type:'application/json',token});
  await check('new token works','POST',200,{type:'application/json',token:session.requestToken});
  console.log(`PASS ${tests} HTTP authorization integration cases`);
 } finally {server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
