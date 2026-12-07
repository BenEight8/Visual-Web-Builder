// Disk-backed VS Code API stub. Real PHP/HTTP/browser, simulated editor API.
const fs=require('node:fs');
module.exports=function createVscodeStub(){
  const dirty=new Set();
  class Range{constructor(start,end){this.start=start;this.end=end;}}
  class WorkspaceEdit{constructor(){this.edits=[];}replace(uri,range,text){this.edits.push({uri,range,text});}}
  const vscode={Range,Selection:Range,ViewColumn:{One:1},TextEditorRevealType:{InCenterIfOutsideViewport:1},WorkspaceEdit,Uri:{file:fsPath=>({fsPath})},workspace:{isTrusted:true,textDocuments:[],getConfiguration:()=>({get:(_k,v)=>v}),
    async openTextDocument(uri){return{uri,get isDirty(){return dirty.has(uri.fsPath);},getText:()=>fs.readFileSync(uri.fsPath,'utf8'),positionAt(offset){const lines=fs.readFileSync(uri.fsPath,'utf8').slice(0,offset).split('\n');return{offset,line:lines.length-1,character:lines.at(-1).length};},save:async()=>true};},
    async applyEdit(edit){for(const {uri,range,text} of edit.edits){const before=fs.readFileSync(uri.fsPath,'utf8');fs.writeFileSync(uri.fsPath,before.slice(0,range.start.offset)+text+before.slice(range.end.offset));}return true;}
  },window:{setStatusBarMessage(){},visibleTextEditors:[],async showTextDocument(doc){vscode.lastRevealed={file:doc.uri.fsPath,range:null};return {revealRange(range){vscode.lastRevealed.range=range;}};}},dirty};return vscode;
};
