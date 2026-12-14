'use strict';
const fs=require('node:fs/promises'),path=require('node:path'),crypto=require('node:crypto');
const {findTagEnd}=require('./html-scanner');
const EXCLUDED=new Set(['node_modules','vendor','dist','build','coverage','cache','storage','private','secrets','var','tests']);
const LIMIT={files:300,entries:6000,bytes:6*1024*1024,fileBytes:256*1024,tokens:1200};
function literalUsage(source,relative,cssRelative){
  // Static source only. Never run PHP or JS and never count comments or raw scripts.
  const text=String(source).replace(/<\?[\s\S]*?\?>/g,m=>m.replace(/[^\r\n]/g,' '));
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
      const href=(attrs.get('href')||'').split(/[?#]/)[0];
      if(href&&!/^(?:[a-z][\w+.-]*:|\/\/)/i.test(href))try{
        const decoded=decodeURIComponent(href),resolved=decoded.startsWith('/')?path.posix.normalize(decoded).slice(1):path.posix.normalize(path.posix.join(path.posix.dirname(relative),decoded));
        if(resolved===cssRelative)linked=true;
      }catch(_){}
    }
    advance(end);
    if(['script','style','textarea','title'].includes(tag)){const close=lower.indexOf('</'+tag,cursor);if(close<0)break;advance(close);}
  }
  return {tokens:[...tokens].map(([token,[count,line]])=>[token,count,line]),linked,limited};
}
async function collectCssUsage(root,cssFile){
  const files=[],targets=new Map();let visited=0,bytes=0,scanned=0,limited=false;
  const base=await fs.realpath(root),cssRelative=path.relative(base,cssFile).split(path.sep).join('/');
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
        const real=await fs.realpath(file),rel=path.relative(base,real);if(rel==='..'||rel.startsWith('..'+path.sep)||path.isAbsolute(rel))continue;
        const source=await fs.readFile(real,'utf8');bytes+=Buffer.byteLength(source);
        const relative=rel.split(path.sep).join('/'),id=crypto.createHash('sha256').update(relative).digest('hex').slice(0,24);
        const result=literalUsage(source,relative,cssRelative);if(result.limited)limited=true;
        targets.set(id,real);files.push({id,path:relative,linked:result.linked,tokens:result.tokens});
      }catch(_){limited=true;}
    }
  }
  await walk(base,0);
  return {targets,data:{files,scanned,limited}};
}
module.exports={collectCssUsage,literalUsage};
