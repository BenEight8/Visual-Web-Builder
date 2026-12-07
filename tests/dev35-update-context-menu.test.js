'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {mountUpdatePopup}=require('../src/extension/update-popup');

test('Update popup suppresses its native context menu, not the surrounding document',()=>{
 class Element extends EventTarget {
  constructor(){super();this.style={};this.attributes={};this.children=[];}
  setAttribute(name,value){this.attributes[name]=value;}
  attachShadow(){return new Element();}
  appendChild(child){this.children.push(child);return child;}
 }
 const body=new Element();
 const document={body,createElement:()=>new Element()};
 const window=new EventTarget();
 const mount=vm.runInNewContext('('+mountUpdatePopup.toString()+')',{document,window});
 mount(()=>{});
 const host=body.children[0];
 assert.equal(host.id,'vwb-update-popup-host');
 assert.equal(JSON.parse(host.attributes['data-vscode-context']).preventDefaultContextMenuItems,true);
 const context=new Event('contextmenu',{cancelable:true,bubbles:true});
 assert.equal(host.dispatchEvent(context),false);
 assert.equal(context.defaultPrevented,true);
 const outside=new Event('contextmenu',{cancelable:true,bubbles:true});
 assert.equal(body.dispatchEvent(outside),true);
 assert.equal(outside.defaultPrevented,false);
 const click=new Event('click',{cancelable:true,bubbles:true});
 assert.equal(host.dispatchEvent(click),true);
 assert.equal(click.defaultPrevented,false);
});
