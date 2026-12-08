'use strict';
const assert=require('node:assert/strict');
const {mountPhpLogs}=require('../src/extension/php-logs-popup');
(async()=>{
 const nodes={},events={},sent=[],docEvents={},styles=[];
 const make=tag=>{const listeners={},classes=new Set(),attrs={};return {tag,hidden:false,style:{},children:[],listeners,classes,attrs,textContent:'',append(...a){this.children.push(...a);},appendChild(n){this.children.push(n);if(n.tag==='style')styles.push(n.textContent);},setAttribute(k,v){attrs[k]=v;},addEventListener(k,f){listeners[k]=f;},contains(n){return n===this;},focus(){},scrollHeight:100,scrollTop:0,clientHeight:100,classList:{add:k=>classes.add(k),remove:k=>classes.delete(k)},getBoundingClientRect(){return {width:parseFloat(this.style.width),height:parseFloat(this.style.height)};},setPointerCapture(id){this.capture=id;},hasPointerCapture(id){return this.capture===id;},releasePointerCapture(){this.capture=null;},set id(v){nodes[v]=this;}};};
 global.document={createElement:make,head:make('head'),body:make('body'),visibilityState:'visible',addEventListener:(k,f)=>docEvents[k]=f};
 let reduced=false;global.window={innerWidth:1000,innerHeight:800,matchMedia:()=>({matches:reduced}),addEventListener:(k,f)=>events[k]=f};
 mountPhpLogs({postMessage:m=>sent.push(m)},()=>true);
 const button=nodes['vwb-php-logs-launcher'],popup=nodes['vwb-php-logs-popup'],grip=popup.children[5],log=popup.children[3];
 const click={isTrusted:true};const pointer=(x,y)=>({isTrusted:true,button:0,pointerId:1,clientX:x,clientY:y,preventDefault(){}});
 try{
  button.onclick(click);assert.equal(popup.hidden,false);assert.equal(popup.style.width,'760px');assert.equal(popup.style.height,'440px');
  grip.listeners.pointerdown(pointer(240,488));grip.listeners.pointermove(pointer(140,588));assert.equal(popup.style.width,'860px');assert.equal(popup.style.height,'540px');
  grip.listeners.pointermove(pointer(-1000,2000));assert.equal(popup.style.width,'976px');assert.equal(popup.style.height,'740px');
  grip.listeners.pointermove(pointer(2000,-1000));assert.equal(popup.style.width,'360px');assert.equal(popup.style.height,'220px');grip.listeners.pointerup(pointer(0,0));assert.equal(grip.capture,null);
  grip.listeners.keydown({isTrusted:true,key:'ArrowLeft',shiftKey:true,preventDefault(){}});assert.equal(popup.style.width,'400px');
  window.innerWidth=300;window.innerHeight=250;events.resize();assert.equal(popup.style.width,'276px');assert.equal(popup.style.height,'190px');
  window.innerWidth=1000;window.innerHeight=800;events.resize();assert.equal(popup.style.width,'400px');assert.equal(popup.style.height,'220px');
  let prevented=false;popup.listeners.selectstart({target:popup.children[0],preventDefault(){prevented=true;}});assert(prevented);prevented=false;popup.listeners.selectstart({target:log,preventDefault(){prevented=true;}});assert(!prevented);
  popup.children[0].children[2].onclick(click);assert.equal(popup.hidden,false);assert(popup.classes.has('vwb-log-leaving'));button.onclick(click);assert(!popup.classes.has('vwb-log-leaving'));await new Promise(r=>setTimeout(r,190));assert.equal(popup.hidden,false);
  button.onclick(click);await new Promise(r=>setTimeout(r,190));assert(popup.hidden);
  reduced=true;button.onclick(click);button.onclick(click);assert(popup.hidden);
  assert.match(styles[0],/background:#222d3c;color:#e9edf4/);assert.match(styles[0],/background:#30445c;border-color:#7199c9/);assert.match(styles[0],/user-select:text!important/);
 }finally{events.pagehide();delete global.window;delete global.document;}
 console.log('PASS DEV.47 popup animation, reopen race, min/max viewport geometry, pointer/keyboard resize, and selectable logs only');
})().catch(e=>{console.error(e);process.exitCode=1;});
