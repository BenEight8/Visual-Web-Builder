const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..');
const partNames=require(path.join(root,'tools/parts.json')).parts.filter(f=>f.includes('src/client/runtime/'));
const src=partNames.map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('');
const ctx={overlayCss:()=>fs.readFileSync(path.join(root,'src/client/overlay.css'),'utf8'),VERSION_EASTER_EGG_SOURCE:fs.readFileSync(path.join(root,'src/client/version-easter-egg.js'),'utf8'),console};
vm.createContext(ctx);vm.runInContext(src+'\nthis.gen=clientScript;',ctx,{timeout:5000});
let rt=ctx.gen({extensionVersion:'1.1.1-dev.5',cssCategoryHoldDelay:400,cssCategoryArmDuration:400,showHints:true});
rt=rt.replace(/\}\)\(\);\s*$/,'window.__dev5bridge={htmlAction,select,setSelectionElements,requestDeleteSelected,syncStructuralHtmlChange, getCategoryOrder:()=>CATEGORY_ORDER.slice(),getCategoryDrag:()=>categoryDrag?{ready:categoryDrag.ready,active:categoryDrag.active}:null};})();');
if(!process.argv[2])throw Error('Usage: node tools/dev5-browser-runtime.js <output.js>');
fs.writeFileSync(process.argv[2],rt);

console.log('runtime',rt.length);
