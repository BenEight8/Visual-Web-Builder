'use strict';
// VWB 0.8.52: conservative AST-backed deletion of DOM nodes created via
// document.createElement + an explicit insertion. No DOM-only deletion: all
// plans edit the linked source and are undoable with the existing history.
const acorn=require('./vendor/acorn');
const INSERT_METHODS=new Set(['append','prepend','appendChild','prependChild','before','after']);
const TEXT_KEYS=new Set(['textContent','innerText']);
function parse(code){
  try{return acorn.parse(code,{ecmaVersion:'latest',sourceType:'module',allowHashBang:true});}
  catch{try{return acorn.parse(code,{ecmaVersion:'latest',sourceType:'script',allowHashBang:true});}catch{return null;}}
}
function name(n){return n?.type==='Identifier'?n.name:null;}
function lit(n){return n?.type==='Literal'&&(typeof n.value==='string'||typeof n.value==='number')?String(n.value):null;}
function method(n){return n?.type==='MemberExpression'&&!n.computed?name(n.property):null;}
function memberOf(n,v){return n?.type==='MemberExpression'&&!n.computed&&name(n.object)===v?name(n.property):null;}
function ancestorsFromTrace(trace){return Array.isArray(trace?.ancestors)?trace.ancestors:[];}
function classesOf(d){return Array.isArray(d?.classes)?d.classes.filter(x=>typeof x==='string'&&!x.startsWith('__vwb_')):[];}
function normalizeText(s){return String(s||'').trim().replace(/\s+/g,' ');}
function visit(node,cb){
  if(!node||typeof node!=='object'||!node.type)return;
  cb(node);
  for(const [k,v] of Object.entries(node)){
    if(k==='start'||k==='end'||k==='loc')continue;
    if(Array.isArray(v)){
      for(const sub of v)if(sub?.type)visit(sub,cb);
    }else if(v?.type){visit(v,cb);}
  }
}
function factoryDeclarationList(ast){
  const functions=new Map();
  visit(ast,node=>{
    if(node.type==='FunctionDeclaration'&&node.id?.name)functions.set(node.id.name,node);
    if(node.type==='VariableDeclarator'&&node.id?.name&&['ArrowFunctionExpression','FunctionExpression'].includes(node.init?.type))functions.set(node.id.name,node.init);
  });
  return functions;
}
function resolveExpr(n,vars){
  if(!n)return null;
  if(n.type==='Identifier')return vars.get(n.name)??null;
  if(n.type==='TemplateLiteral'&&n.expressions?.length===0)return n.quasis?.[0]?.value?.cooked??null;
  return lit(n);
}
function createElementInfo(call,vars){
  if(call?.type!=='CallExpression'||method(call.callee)!=='createElement')return null;
  // document.createElement or ownerDocument.createElement. Do not infer from
  // arbitrary functions named createElement (e.g. an unrelated UI library).
  const receiver=call.callee.object;
  if(!(name(receiver)==='document'||method(receiver)==='ownerDocument'))return null;
  const tag=resolveExpr(call.arguments?.[0],vars);
  return tag&&/^[a-z][a-z0-9-]*$/i.test(tag)?{tag:tag.toLowerCase(),classes:new Set(),text:null}:null;
}
function applyDescriptorStatement(statement,varName,info,values){
  const expr=statement?.type==='ExpressionStatement'?statement.expression:null;
  if(!expr)return;
  if(expr.type==='AssignmentExpression'&&expr.operator==='='){
    const key=memberOf(expr.left,varName);
    if(key==='className'){
      const val=resolveExpr(expr.right,values);
      if(val!==null)val.split(/\s+/).filter(Boolean).forEach(x=>info.classes.add(x));
    } else if(TEXT_KEYS.has(key)){
      const val=resolveExpr(expr.right,values);
      if(val!==null)info.text=normalizeText(val);
    } else if(key==='innerHTML'){
      // Only plain text (no tags, entities or HTML interpolations).
      const val=resolveExpr(expr.right,values);
      if(val!==null&&!/[<&]/.test(val))info.text=normalizeText(val);
    }
  }
  if(expr.type==='CallExpression'){
    const key=method(expr.callee);const owner=expr.callee?.object;
    if(memberOf(owner,varName)==='classList'&&key==='add'){
      const vals=expr.arguments.map(a=>resolveExpr(a,values));
      if(vals.every(x=>x!==null))vals.forEach(x=>info.classes.add(x));
    }
    if(name(owner)===varName&&key==='setAttribute'){
      const attr=resolveExpr(expr.arguments?.[0],values);
      const val=resolveExpr(expr.arguments?.[1],values);
      if(attr==='class'&&val!==null)val.split(/\s+/).filter(Boolean).forEach(x=>info.classes.add(x));
    }
  }
}
function infoForFactory(call,functions){
  const factory=functions.get(name(call?.callee));
  if(!factory||!Array.isArray(factory.params)||!factory.body?.body)return null;
  const values=new Map();
  for(let i=0;i<factory.params.length;i++){
    if(!name(factory.params[i]))return null;
    const value=lit(call.arguments?.[i]);
    if(value!==null)values.set(factory.params[i].name,value);
  }
  const stmts=factory.body.body;
  const returned=stmts.filter(s=>s.type==='ReturnStatement');
  if(returned.length!==1||!name(returned[0].argument))return null;
  const varName=name(returned[0].argument);
  const defs=stmts.flatMap(s=>s.type==='VariableDeclaration'?s.declarations:[])
    .filter(d=>name(d.id)===varName);
  if(defs.length!==1)return null;
  const info=createElementInfo(defs[0].init,values);
  if(!info)return null;
  for(const stmt of stmts)applyDescriptorStatement(stmt,varName,info,values);
  return info;
}
function descriptorMatches(info,d){
  if(!info||info.tag!==String(d.tag||'').toLowerCase())return false;
  const classes=classesOf(d);
  if(classes.length&&!classes.every(x=>info.classes.has(x)))return false;
  // Class-only matching may delete the wrong button when several buttons
  // share a class. Require a verified text identifier too for safety.
  if(!info.text||!normalizeText(d.text)||info.text!==normalizeText(d.text))return false;
  return true;
}
function deletionEdit(statement,call,index,source){
  if(call.arguments.length===1){
    // Remove the whole statement, not just the call, to keep valid JS.
    return {start:statement.start,end:statement.end,text:''};
  }
  const args=call.arguments;
  if(index<args.length-1)return {start:args[index].start,end:args[index+1].start,text:''};
  return {start:args[index-1].end,end:args[index].end,text:''};
}
function isSafeInsertion(call,statement){
  if(call?.type!=='CallExpression'||statement?.type!=='ExpressionStatement'||statement.expression!==call)return false;
  if(call.optional||call.callee?.optional||call.callee?.computed)return false;
  return INSERT_METHODS.has(method(call.callee));
}
function hasLoopAncestor(stack){return stack.some(s=>['ForStatement','ForOfStatement','ForInStatement','WhileStatement','DoWhileStatement'].includes(s?.type));}
function plansForVariableDomDelete(source,dynamic){
  if(typeof source!=='string'||source.length>1_200_000||!Array.isArray(dynamic?.ancestors)||dynamic.ancestors.length>12)return [];
  const ast=parse(source);if(!ast)return [];
  const funcs=factoryDeclarationList(ast),plans=[];
  // Each program/block is a lexical scope. We only correlate declarations
  // and insertion statements in the SAME scope, not across unrelated handlers.
  function scan(node,stack=[]){
    if(!node?.type)return;
    if((node.type==='Program'||node.type==='BlockStatement')&&Array.isArray(node.body)){
      const statements=node.body;
      if(!hasLoopAncestor(stack)){
        const declarations=new Map();
        for(const stmt of statements){
          if(stmt.type!=='VariableDeclaration')continue;
          for(const decl of stmt.declarations){
            const id=name(decl.id);if(!id||!decl.init)continue;
            const info=createElementInfo(decl.init,new Map())||infoForFactory(decl.init,funcs);
            if(info){
              // Prevent conflicts when the same name is redeclared.
              if(declarations.has(id))declarations.delete(id);
              else declarations.set(id,{info,statement:stmt});
            }
          }
        }
        for(const [v,info] of declarations){
          for(const stmt of statements)applyDescriptorStatement(stmt,v,info.info,new Map());
        }
        for(const stmt of statements){
          const call=stmt.type==='ExpressionStatement'?stmt.expression:null;
          if(!isSafeInsertion(call,stmt))continue;
          for(let i=0;i<call.arguments.length;i++){
            const arg=call.arguments[i];const variable=name(arg);
            if(!variable||!declarations.has(variable))continue;
            const info=declarations.get(variable).info;
            const d=dynamic.ancestors[0];
            if(!descriptorMatches(info,d))continue;
            // Do not delete a binding inserted several times; moving a node
            // changes which insertion controls the visible element.
            let uses=0;
            for(const s of statements){
              if(s.type!=='ExpressionStatement'||!isSafeInsertion(s.expression,s))continue;
              uses+=s.expression.arguments.filter(a=>name(a)===variable).length;
            }
            if(uses!==1)continue;
            const edit=deletionEdit(stmt,call,i,source);
            const next=source.slice(0,edit.start)+edit.text+source.slice(edit.end);
            if(!parse(next))continue;
            plans.push({next,pos:edit.start,depth:0,
              description:info.tag+' '+[...info.classes].join('.'),
              expression:source.slice(stmt.start,stmt.end),parentAppendStart:call.start,
              deletionKind:'dom-variable',textKey:info.text,
              appendCallStart:call.start,appendCallEnd:call.end,
              appendStatementStart:stmt.start,appendStatementEnd:stmt.end,
              appendIndex:i,appendArguments:call.arguments.map(a=>({start:a.start,end:a.end}))});
          }
        }
      }
    }
    const children=[];
    for(const [k,v] of Object.entries(node)){
      if(['start','end','loc','range'].includes(k))continue;
      if(Array.isArray(v)){
        for(const sub of v)if(sub?.type)children.push(sub);
      }else if(v?.type){children.push(v);}
    }
    for(const child of children)scan(child,stack.concat(node));
  }
  scan(ast);
  return plans;
}
module.exports={plansForVariableDomDelete};
