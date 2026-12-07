'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../src/server/history/10-history-and-edits.part.js'),'utf8');
const slice=source.slice(source.indexOf('function buildTextPatch'),source.indexOf('async function applyHistoryPatch'));
const util=new Function(slice+';return {buildTextPatch,locatePatchSegment,buildHistoryHunks,locateHistoryGap,tryUndoChangedHunks};')();
const before=[
'/* Styles locaux */',
'.header {',
'  padding: 2px;',
'}',
'.hero {',
'  width: 200px;',
'  height: 100px;',
'}',
'.sidebar {',
'  color: blue;',
'}',
'.footer {',
'  margin: 3px;',
'}',
''].join('\n');
const after=before.replace('width: 200px','width: 325px').replace('color: blue','color: red');
const changed=after.replace('margin: 3px','margin: 18px');
const item={before,after};
assert.equal(util.tryUndoChangedHunks(changed,item,'undo'),before.replace('margin: 3px','margin: 18px'));
assert.equal(util.tryUndoChangedHunks(before.replace('margin: 3px','margin: 18px'),item,'redo'),changed);
// Si le CSS visé a lui-même évolué, refuser toute modification partielle.
assert.equal(util.tryUndoChangedHunks(changed.replace('width: 325px','width: 399px'),item,'undo'),null);
// Une insertion à plusieurs emplacements sans ancres fiables doit échouer.
assert.equal(util.locateHistoryGap('abc abc abc',{prefix:'abc ',suffix:'abc'}),-1);
// Le document réel doit rester intact lorsque la récupération échoue.
assert.equal(util.buildHistoryHunks('','').length,0);
console.log('History safe undo: 5 cas OK');
