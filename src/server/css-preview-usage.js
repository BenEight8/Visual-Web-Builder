'use strict';
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const {findTagEnd}=require('./html-scanner');
const EXCLUDED=new Set(['node_modules','vendor','dist','build','coverage','cache','storage','private','secrets','var','tests']);
const LIMIT={files:300,entries:6000,bytes:6*1024*1024,fileBytes:256*1024,tokens:1200};
// Conservative PHP lexer: only literal output and resolvable local includes.
// No PHP execution, variable evaluation or network requests.
function phpTokens(code){
  const out=[],re=/(?:\/\*[\s\S]*?\*\/|\/\/[^\r\n]*|#[^\r\n]*|\s+)|('(?:\\[\s\S]|[^'\\])*'|"(?:\\[\s\S]|[^"\\])*")|([a-z_][\w]*|\d+)|([\s\S])/gi;
  for(const m of code.matchAll(re)){
    if(m[1]){const q=m[1][0],raw=m[1].slice(1,-1);const value=q==='"'&&/(^|[^\\])\$/.test(raw)?null:raw.replace(/\\(['"\\$])/g,(all,c)=>q==="'"&&c!=="'"&&c!=='\\'?all:c);out.push({kind:'string',value,at:m.index});}
    else if(m[2]||m[3])out.push({kind:'code',value:m[2]||m[3],at:m.index});
  }
  return out;
}
function phpSource(source,relative){
  const includes=new Set();let unresolved=false;
  const text=String(source).replace(/<\?(php\b|=)?([\s\S]*?)\?>/gi,(block,opening,code)=>{
    const ts=phpTokens(code),dir=path.posix.dirname(relative),prefix=block.length-code.length-2;
    const mask=block.replace(/[^\r\n]/g,' ').split('');
    const val=i=>ts[i]?.kind==='code'?ts[i].value:undefined;
    const key=i=>val(i)?.toLowerCase();
    for(let i=0;i<ts.length;i++){
      const word=key(i),echo=word==='echo'||word==='print'||(opening==='='&&i===0);
      if(echo){
        let j=opening==='='&&i===0?i:i+1,output='',valid=true,need=true;
        const first=ts[j]?.at??0;
        while(j<ts.length&&val(j)!==';'){
          if(need&&ts[j].kind==='string'&&ts[j].value!==null){output+=ts[j].value;need=false;}
          else if(!need&&(val(j)==='.'||val(j)===','))need=true;
          else {valid=false;break;}j++;
        }
        if(valid&&!need&&(output.includes('<')||opening==='=')){
          // Keep the source line mapping. Only copy literal markup.
          for(let k=0;k<output.length&&prefix+first+k<mask.length;k++){if(mask[prefix+first+k]!=='\n'&&mask[prefix+first+k]!=='\r')mask[prefix+first+k]=output[k];}
          i=Math.max(i,j-1);
        }else if(!valid){if(/stylesheet|\.css\b/i.test(code))unresolved=true;if(opening==='=')mask[prefix]='?';}
      }
      if(!['include','include_once','require','require_once'].includes(word))continue;
      let j=i+1,wrapped=val(j)==='(';if(wrapped)j++;
      let value='',anchored=false,valid=true,need=true;
      while(j<ts.length&&val(j)!==';'&&!(wrapped&&val(j)===')')){
        if(need&&ts[j].kind==='string'&&ts[j].value!==null){value+=ts[j].value;need=false;j++;continue;}
        if(need&&key(j)==='__dir__'){value+=dir;anchored=true;need=false;j++;continue;}
        if(need&&key(j)==='dirname'&&val(j+1)==='('&&key(j+2)==='__dir__'){
          let n=1,k=j+3;if(val(k)===','&&/^[1-9]\d*$/.test(val(k+1)||'')){n=Math.min(8,Number(val(k+1)));k+=2;}
          if(val(k)!==')'){valid=false;break;}
          let d=dir;for(let x=0;x<n;x++)d=path.posix.dirname(d);
          value+=d;anchored=true;need=false;j=k+1;continue;
        }
        if(!need&&val(j)==='.'){need=true;j++;continue;}
        valid=false;break;
      }
      if(valid&&!need&&value&&!/^(?:[a-z][\w+.-]*:|\/\/)/i.test(value)&&/\.(?:php|html?)$/i.test(value)){
        const candidate=anchored?path.posix.normalize(value):value.startsWith('/')?null:path.posix.normalize(path.posix.join(dir,value));
        if(candidate&&!candidate.startsWith('../')&&!path.posix.isAbsolute(candidate))includes.add(candidate);
      }else unresolved=true;
    }
    return mask.join('');
  });
  return {text,includes:[...includes],unresolved};
}
function literalUsage(source,relative,cssRelative){
  const parsed=phpSource(source,relative),text=parsed.text,links=[];
  const lower=text.toLowerCase(),tokens=new Map();let cursor=0,line=1,linked=false,limited=false;
  const advance=to=>{for(let i=cursor;i<to;i++)if(text[i]==='\n')line++;cursor=to;};
  while(cursor<text.length){
    const lt=text.indexOf('<',cursor);if(lt<0)break;advance(lt);
    if(text.startsWith('<!--',lt)){const end=text.indexOf('-->',lt+4);advance(end<0?text.length:end+3);continue;}
    const match=/^<([a-z][\w:-]*)\b/i.exec(text.slice(lt,lt+100));
    if(!match){advance(lt+1);continue;}
    const end=findTagEnd(text,lt);if(end<0)break;
    const tag=match[1].toLowerCase(),raw=text.slice(lt+match[0].length,end-1),attrs=new Map(),seen=new Set(['*',tag]);
    const attr=/([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>]+)))?/g;
    for(const a of raw.matchAll(attr)){
      const name=a[1].toLowerCase(),value=a[2]??a[3]??a[4]??'';
      if(!/^[a-z_:][\w:.-]*$/i.test(name))continue;
      if(!attrs.has(name))attrs.set(name,value);
      seen.add('['+name+']');
      if(name==='class')for(const v of value.split(/\s+/))if(/^[\w-]{1,120}$/.test(v))seen.add('.'+v);
      if(name==='id'&&/^[\w-]{1,120}$/.test(value))seen.add('#'+value);
    }
    for(const token of seen){const old=tokens.get(token);if(old)old[0]++;else if(tokens.size<LIMIT.tokens)tokens.set(token,[1,line]);else limited=true;}
    if(tag==='link'&&/\bstylesheet\b/i.test(attrs.get('rel')||'')){
      const href=(attrs.get('href')||'').trim().split(/[?#]/)[0];
      if(href&&!/[?{}<>]/.test(href)&&!/^(?:[a-z][\w+.-]*:|\/\/)/i.test(href))try{
        const decoded=decodeURIComponent(href),resolved=decoded.startsWith('/')?path.posix.normalize(decoded).slice(1):path.posix.normalize(path.posix.join(path.posix.dirname(relative),decoded));
        links.push(decoded);if(resolved===cssRelative)linked=true;
      }catch(_){}
    }
    advance(end);
    if(['script','style','textarea','title'].includes(tag)){const close=lower.indexOf('</'+tag,cursor);if(close<0)break;advance(close);}
  }
  return {tokens:[...tokens].map(([token,[count,line]])=>[token,count,line]),linked,limited,links,includes:parsed.includes,unresolved:parsed.unresolved};
}
const PROJECT_MARKERS=['.git','composer.json','package.json','docker-compose.yml','docker-compose.yaml','compose.yml','compose.yaml','artisan','symfony.lock'];
const STRUCTURAL=new Set(['css','scss','styles','style','assets','asset','static','public','public_html','www','web','htdocs','resources','resource','src','app','dist','build']);
const WEB_ROOTS=new Set(['public','public_html','www','web','htdocs']);
const inside=(root,file)=>{const rel=path.relative(root,file);return rel!=='..'&&!rel.startsWith('..'+path.sep)&&!path.isAbsolute(rel);};
async function projectScope(base,cssFile){
  const origin=path.dirname(cssFile);let candidate=origin;
  while(candidate!==base&&STRUCTURAL.has(path.basename(candidate).toLowerCase())&&inside(base,path.dirname(candidate)))candidate=path.dirname(candidate);
  // A marker inside the inferred project is more authoritative than a broad
  // workspace marker, which may contain dozens of unrelated school projects.
  for(let d=origin;inside(base,d);d=path.dirname(d)){
    for(const marker of PROJECT_MARKERS)try{await fs.stat(path.join(d,marker));return d===base&&candidate!==base?candidate:d;}catch(_){}
    if(d===candidate||d===base||path.dirname(d)===d)break;
  }
  return candidate;
}
async function collectCssUsage(root,cssFile){
  const files=[],targets=new Map(),index=new Map();let visited=0,bytes=0,scanned=0,limited=false,unresolved=false;
  let base,realCss;try{base=await fs.realpath(root);realCss=await fs.realpath(cssFile);}catch(_){return {targets,data:{files,scanned,limited:true,unresolved:false}};}
  if(!inside(base,realCss))return {targets,data:{files,scanned,limited:true,unresolved:false}};
  const scope=await projectScope(base,realCss),relativeCss=path.relative(scope,realCss).split(path.sep).join('/');
  const roots=[''];let d=path.posix.dirname(relativeCss);
  while(d!=='.'&&d!=='/'){if(WEB_ROOTS.has(path.posix.basename(d).toLowerCase()))roots.push(d);d=path.posix.dirname(d);}
  async function walk(dir,depth){
    if(depth>14){limited=true;return;}
    let entries;try{entries=await fs.readdir(dir,{withFileTypes:true});}catch(_){limited=true;return;}
    entries.sort((a,b)=>a.name.localeCompare(b.name));
    for(const entry of entries){
      if(++visited>LIMIT.entries||scanned>=LIMIT.files||bytes>=LIMIT.bytes){limited=true;return;}
      if(entry.name.startsWith('.')||entry.isSymbolicLink())continue;
      const file=path.join(dir,entry.name);
      if(entry.isDirectory()){if(!EXCLUDED.has(entry.name.toLowerCase()))await walk(file,depth+1);continue;}
      if(!entry.isFile()||!/\.(?:html?|php)$/i.test(entry.name))continue;
      scanned++;
      try{
        const stat=await fs.stat(file);if(stat.size>LIMIT.fileBytes||bytes+stat.size>LIMIT.bytes){limited=true;continue;}
        const real=await fs.realpath(file);if(!inside(scope,real))continue;
        const source=await fs.readFile(real,'utf8');bytes+=Buffer.byteLength(source);
        const relative=path.relative(scope,real).split(path.sep).join('/');
        const result=literalUsage(source,relative,relativeCss);if(result.limited)limited=true;
        index.set(relative,{real,relative,...result});
      }catch(_){limited=true;}
    }
  }
  await walk(scope,0);
  const reverse=new Map();
  for(const item of index.values())for(const dependency of item.includes)if(index.has(dependency)){
    if(!reverse.has(dependency))reverse.set(dependency,new Set());reverse.get(dependency).add(item.relative);
  }
  const closure=(seeds,neighbors)=>{const seen=new Set(seeds),pending=[...seen];for(let i=0;i<pending.length;i++)for(const n of neighbors(pending[i])||[])if(index.has(n)&&!seen.has(n)){seen.add(n);pending.push(n);}return seen;};
  const direct=new Set(),loading=new Set();
  for(const item of index.values()){
    const parents=closure([item.relative],n=>reverse.get(n));
    for(const parent of parents){
      const matches=item.links.some(href=>{
        if(href.startsWith('/'))return roots.some(web=>path.posix.normalize(path.posix.join(web,href.slice(1)))===relativeCss);
        return path.posix.normalize(path.posix.join(path.posix.dirname(parent),href))===relativeCss;
      });
      if(matches){direct.add(item.relative);loading.add(parent);}
    }
    if(item.unresolved)unresolved=true;
  }
  // Start ONLY from real stylesheet links. Follow callers first, then their
  // includes; do not walk back from incidental shared dependencies.
  const related=closure(new Set([...direct,...loading]),n=>index.get(n)?.includes);
  for(const relative of related){
    const item=index.get(relative);if(!item)continue;
    const display=path.relative(base,item.real).split(path.sep).join('/'),id=crypto.createHash('sha256').update(display).digest('hex').slice(0,24);
    targets.set(id,item.real);files.push({id,path:display,linked:direct.has(relative),inherited:loading.has(relative)&&!direct.has(relative),tokens:item.tokens});
  }
  files.sort((a,b)=>a.path.localeCompare(b.path));
  return {targets,data:{files,scanned,limited,unresolved,scope:path.relative(base,scope).split(path.sep).join('/')||'.'}};
}
module.exports={collectCssUsage,literalUsage,phpSource};
