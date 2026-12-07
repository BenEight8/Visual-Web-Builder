'use strict';
// VWB 0.8.23 - safe, source-backed duplication of recognizable DOM-factory calls.
// Only edits unambiguously matched JavaScript AST expressions inside .append(...).
// Unknown patterns return a reason, never a speculative source modification.
const acorn = require('./vendor/acorn');

function valueOf(node) {
  return node && node.type === 'Literal' && typeof node.value === 'string' ? node.value : null;
}
function calleeName(node) {
  if (!node) return '';
  if (node.type === 'Identifier') return node.name;
  if (node.type === 'MemberExpression' && !node.computed && node.property?.type === 'Identifier') return node.property.name;
  return '';
}
function isListAppend(call) {
  return call?.type === 'CallExpression' &&
    call.callee?.type === 'MemberExpression' && !call.callee.computed &&
    call.callee.property?.type === 'Identifier' && call.callee.property.name === 'append';
}
function safeClasses(item) {
  return Array.isArray(item?.classes) ? item.classes.filter(x => typeof x === 'string' && x.length < 120 && !x.startsWith('__vwb_')) : [];
}
function rootMatches(call, item) {
  if (!item || !/^[a-z][\w-]*$/i.test(item.tag || '')) return false;
  const args = call.arguments || [];
  const name = calleeName(call.callee);
  const classes = safeClasses(item);
  if (name === 'createElement' && call.callee?.type === 'Identifier') {
    const tag = valueOf(args[0]), literalClasses = valueOf(args[1]);
    if (!tag || !literalClasses || tag.toLowerCase() !== item.tag.toLowerCase()) return false;
    const expected = literalClasses.split(/\s+/).filter(Boolean);
    if (!expected.length || !expected.every(c => classes.includes(c))) return false;
    // A generic factory called with a variable text argument may be reused to build
    // many different elements. Require a literal matching the selected DOM text.
    const literalText = valueOf(args[2]);
    return literalText !== null && literalText === String(item.text || '').trim();
  }
  if (name === 'createModeCard' && call.callee?.type === 'Identifier') {
    if (item.tag.toLowerCase() !== 'button') return false;
    const mode = valueOf(args[0]);
    const title = valueOf(args[3]);
    return !!mode && !!title && classes.includes('mode-card--' + mode) &&
      title === String(item.title || '').trim();
  }
  return false;
}
function walk(node, cb) {
  if (!node || typeof node !== 'object') return;
  if (typeof node.type === 'string') cb(node);
  for (const [k, v] of Object.entries(node)) {
    if (k === 'start' || k === 'end' || k === 'loc' || k === 'range') continue;
    if (Array.isArray(v)) {
      for (const item of v) if (item && typeof item.type === 'string') walk(item, cb);
    } else if (v && typeof v.type === 'string') walk(v, cb);
  }
}
function unwrapVwbWrapper(call) {
  let inner = call;
  for (let count = 0; count < 12; count++) {
    if (inner?.type !== 'CallExpression' || inner.callee?.type !== 'ArrowFunctionExpression' ||
      inner.callee.params?.length !== 1 || inner.callee.params[0]?.name !== '__vwbRoot' ||
      inner.arguments?.length !== 1) break;
    const body = inner.callee.body;
    if (body?.type !== 'BlockStatement' || !body.body.some(x => x.type === 'ReturnStatement' && x.argument?.name === '__vwbRoot')) break;
    inner = inner.arguments[0];
  }
  return inner;
}
function validDescriptor(item) {
  return item && typeof item.tag === 'string' && Array.isArray(item.path) && item.path.length <= 10 &&
    item.path.every(x => Number.isSafeInteger(x) && x >= 0 && x < 500) &&
    Array.isArray(item.classes) && item.classes.length <= 30 &&
    String(item.title || '').length <= 250 && String(item.text || '').length <= 250;
}
function buildNestedWrapper(expression, path) {
  // Preserve the original factory call (and its event listeners) exactly once.
  // Only descendants are DOM-cloned, so listener cloning is not promised.
  const access = path.map(i => `.children[${i}]`).join('');
  return `((__vwbRoot) => {\n`+
    `  const __vwbTarget = __vwbRoot${access};\n`+
    `  if (__vwbTarget) {\n`+
    `    const __vwbCopy = __vwbTarget.cloneNode(true);\n`+
    `    if (__vwbCopy.nodeType === 1) {\n`+
    `      __vwbCopy.removeAttribute('id');\n`+
    `      __vwbCopy.querySelectorAll('[id]').forEach(__vwbEl => __vwbEl.removeAttribute('id'));\n`+
    `    }\n`+
    `    __vwbTarget.after(__vwbCopy);\n`+
    `  }\n`+
    `  return __vwbRoot;\n`+
    `})(${expression})`;
}
function plansForSource(source, dynamic) {
  if (typeof source !== 'string' || source.length > 1_200_000 ||
      !dynamic || !Array.isArray(dynamic.ancestors) || dynamic.ancestors.length > 12 ||
      !dynamic.ancestors.every(validDescriptor)) return [];
  let ast;
  try { ast = acorn.parse(source, { ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true }); }
  catch { try { ast = acorn.parse(source, { ecmaVersion: 'latest', sourceType: 'script', allowHashBang: true }); } catch { return []; } }
  const plans = [];
  walk(ast, node => {
    if (!isListAppend(node)) return;
    for (const call of node.arguments || []) {
      if (call?.type !== 'CallExpression' || call.optional) continue;
      const created = unwrapVwbWrapper(call);
      for (let depth = 0; depth < dynamic.ancestors.length; depth++) {
        const descriptor = dynamic.ancestors[depth];
        if (!rootMatches(created, descriptor)) continue;
        const expression = source.slice(call.start, call.end);
        const path = descriptor.path;
        const pos = call.end;
        let next;
        if (path.length) {
          next = source.slice(0, call.start) + buildNestedWrapper(expression, path) + source.slice(call.end);
        } else {
          const indent = (source.slice(0, call.start).match(/(?:^|\n)([ \t]*)[^\n]*$/) || [,''])[1];
          next = source.slice(0, pos) + ',\n' + indent + expression + source.slice(pos);
        }
        try { acorn.parse(next, { ecmaVersion:'latest', sourceType: ast.sourceType || 'module', allowHashBang:true }); }
        catch { continue; }
        plans.push({ depth, next, pos, parentAppendStart:node.start, expression, description: `${descriptor.tag}${safeClasses(descriptor).slice(0,3).map(c=>'.'+c).join('')}`, nested: !!path.length });
        break; // one nearest matching ancestor per factory call
      }
    }
  });
  return plans;
}
module.exports = { plansForSource };

// VWB 0.8.25: écriture sûre d'un texte simple, ou suppression d'un élément
// DOM créé par un argument unique de append(). Aucun fallback par regex libre.
// Validation statique d'une signature de fabrique connue. Nous ne remplaçons
// JAMAIS un argument par une valeur de texte sans avoir trouvé le paramètre
// correspondant dans la fonction qui construit ce DOM.
function verifiedModeCardNumberFactory(source) {
  let ast;
  try { ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:'module',allowHashBang:true}); }
  catch { try { ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:'script',allowHashBang:true}); } catch { return false; } }
  let verified=false;
  walk(ast,node=>{
    if (verified) return;
    let fn=null;
    if (node.type==='FunctionDeclaration' && node.id?.name==='createModeCard') fn=node;
    if (node.type==='AssignmentExpression' && node.left?.name==='createModeCard' &&
        ['FunctionExpression','ArrowFunctionExpression'].includes(node.right?.type)) fn=node.right;
    if (node.type==='VariableDeclarator' && node.id?.name==='createModeCard' &&
        ['FunctionExpression','ArrowFunctionExpression'].includes(node.init?.type)) fn=node.init;
    if (!fn?.body || fn.params?.length<6 || fn.params[1]?.type!=='Identifier') return;
    const numberName=fn.params[1].name;
    let topDeclared=false, topAppendsNumber=false, cardAppendsTop=false;
    walk(fn.body,inner=>{
      if (inner.type==='VariableDeclarator' && inner.id?.name==='top' &&
          inner.init?.type==='CallExpression' && calleeName(inner.init.callee)==='createElement' &&
          valueOf(inner.init.arguments?.[0])==='span' && valueOf(inner.init.arguments?.[1])==='mode-card-top') topDeclared=true;
      if (inner.type!=='CallExpression' || !isListAppend(inner)) return;
      if (inner.callee.object?.name==='top' && inner.arguments?.length===2) {
        const numberCall=inner.arguments[1];
        if (numberCall?.type==='CallExpression' && calleeName(numberCall.callee)==='createElement' &&
            valueOf(numberCall.arguments?.[0])==='span' && valueOf(numberCall.arguments?.[1])==='mode-number' &&
            numberCall.arguments?.[2]?.type==='Identifier' && numberCall.arguments[2].name===numberName) topAppendsNumber=true;
      }
      if (inner.callee.object?.name==='card' && inner.arguments?.[0]?.name==='top') cardAppendsTop=true;
    });
    if (topDeclared && topAppendsNumber && cardAppendsTop) verified=true;
  });
  return verified;
}

// Convertir uniquement les anciens wrappers EXACTS de setText générés par VWB.
// Une fonction utilisateur, même similaire, ne doit jamais être supprimée.
function previousVwbTextWrapper(call, source, path, originalVisibleText) {
  if (call?.type!=='CallExpression' || call.arguments?.length!==1 ||
      call.callee?.type!=='ArrowFunctionExpression' ||
      call.callee.params?.length!==1 || call.callee.params[0]?.name!=='__vwbRoot') return false;
  const body=call.callee.body?.body;
  if (!Array.isArray(body) || body.length!==3) return false;
  const declaration=body[0], condition=body[1], returning=body[2];
  const decl=declaration?.type==='VariableDeclaration' && declaration.declarations?.length===1
    ? declaration.declarations[0] : null;
  const expected='__vwbRoot'+path.map(i=>`.children[${i}]`).join('');
  if (decl?.id?.name!=='__vwbTarget' || source.slice(decl.init?.start,decl.init?.end)!==expected ||
      condition?.type!=='IfStatement' || condition.test?.name!=='__vwbTarget' || condition.alternate ||
      returning?.type!=='ReturnStatement' || returning.argument?.name!=='__vwbRoot') return false;
  const statements=condition.consequent?.body;
  if (!Array.isArray(statements) || statements.length!==1) return false;
  const mutation=statements[0]?.expression;
  return mutation?.type==='AssignmentExpression' && mutation.operator==='=' &&
    mutation.left?.type==='MemberExpression' && mutation.left.computed===false &&
    mutation.left.object?.name==='__vwbTarget' && mutation.left.property?.name==='textContent' &&
    valueOf(mutation.right)===String(originalVisibleText||'').trim();
}

function plansForOperation(source, dynamic, operation, value, options={}) {
  if (typeof source !== 'string' || source.length > 1200000 ||
      !dynamic || !Array.isArray(dynamic.ancestors) ||
      !dynamic.ancestors.every(validDescriptor) ||
      !['delete','setText'].includes(operation)) return [];
  if (operation === 'setText' && (typeof value !== 'string' || value.length > 10000)) return [];
  let ast;
  try { ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:'module',allowHashBang:true}); }
  catch { try {ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:'script',allowHashBang:true});} catch{return [];} }
  const plans=[];
  walk(ast,node=>{
    if (!isListAppend(node)) return;
    for(let i=0;i<(node.arguments||[]).length;i++){
      const call=node.arguments[i];
      if(call?.type!=='CallExpression'||call.optional)continue;
      const created=unwrapVwbWrapper(call);
      // Find the nearest recognizable factory ancestor, then trace the
      // selected descendant with a deterministic child index path.
      for(let depth=0;depth<dynamic.ancestors.length;depth++){
        const descriptor=dynamic.ancestors[depth];
        if(!rootMatches(created,descriptor))continue;
        let start,end,replacement;
        if(descriptor.path.length){
          const path=descriptor.path;
          if(operation==='setText'){
            // Exemple vérifié : createModeCard("capital", "02", ...) -> "03".
            // La présence de « mode-number » dans le DOM ne suffit pas : nous
            // vérifions aussi la définition AST de la fabrique dans un module lié.
            const target=dynamic.ancestors[0];
            const arg=created.arguments?.[1];
            if(!(options.verifiedModeCardNumberFactory === true &&
                calleeName(created.callee)==='createModeCard' && created.callee?.type==='Identifier' &&
                depth===2 && path.length===2 && path[0]===0 && path[1]===1 &&
                target?.tag==='span' && target.classes?.includes('mode-number') &&
                valueOf(arg)!==null)) continue;
            if (valueOf(arg)===String(target.text||'').trim()) {
              start=arg.start;end=arg.end;replacement=JSON.stringify(value);
            } else if (previousVwbTextWrapper(call,source,path,target.text)) {
              // Existant V0.8.40 : retirer le wrapper devenu inutile en remplaçant
              // sa racine par l'appel createModeCard d'origine corrigé.
              start=call.start;end=call.end;
              replacement=source.slice(created.start,arg.start)+JSON.stringify(value)+source.slice(arg.end,created.end);
            } else continue;
          }else{
            const access=path.map(idx=>`.children[${idx}]`).join('');
            const expression=source.slice(call.start,call.end);
            start=call.start;end=call.end;
            replacement=`((__vwbRoot)=>{const __vwbTarget=__vwbRoot${access};if(__vwbTarget){__vwbTarget.remove();}return __vwbRoot;})(${expression})`;
          }
        }else if(operation==='delete'){
          if(node.arguments.length===1){start=call.start;end=call.end;replacement='';}
          else if(i<node.arguments.length-1){start=call.start;end=node.arguments[i+1].start;replacement='';}
          else{start=node.arguments[i-1].end;end=call.end;replacement='';}
        }else{
          if(calleeName(created.callee)!=='createElement'||created.callee?.type!=='Identifier')continue;
          const arg=created.arguments?.[2];
          if(!arg||valueOf(arg)===null||valueOf(arg)!==String(descriptor.text||'').trim())continue;
          start=arg.start;end=arg.end;replacement=JSON.stringify(value);
        }
        const next=source.slice(0,start)+replacement+source.slice(end);
        try{acorn.parse(next,{ecmaVersion:'latest',sourceType:ast.sourceType||'module',allowHashBang:true});}
        catch{continue;}
        plans.push({next,pos:start,description:descriptor.tag+' '+safeClasses(descriptor).join('.'),
          parentAppendStart:node.start,expression:source.slice(call.start,call.end),depth});
        break; // The nearest factory for this append call only.
      }
    }
  });
  // Several ancestors may describe the SAME rendered element: for example
  // a mode card and the screen container that holds it. The previous engine
  // counted all of them as separate candidates and rejected valid deletes.
  // Prefer the nearest recognizable factory (smallest ancestor depth); if
  // several distinct source calls remain at that depth, the server still
  // refuses the ambiguous operation rather than changing the wrong one.
  // 0.8.52: also recognize safely identified native DOM button factories
  // which declare a variable before appendChild()/append().
  if(operation==='delete')plans.push(...require('./dynamic-dom-delete').plansForVariableDomDelete(source,dynamic));
  if (!plans.length) return plans;
  const closestDepth=Math.min(...plans.map(plan=>plan.depth));
  return plans.filter(plan=>plan.depth===closestDepth);
}
module.exports.plansForOperation=plansForOperation;

module.exports.verifiedModeCardNumberFactory=verifiedModeCardNumberFactory;
