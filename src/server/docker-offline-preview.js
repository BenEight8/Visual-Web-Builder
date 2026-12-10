'use strict';
const fs=require('node:fs');
const path=require('node:path');
// A conservative lexical filter, not a PHP interpreter. Never return PHP code.
// Complex constructs which cannot safely be classified yield no static render.
function staticPhpMarkup(source){
  let out='',i=0;
  while(i<source.length){
    const at=source.indexOf('<?',i);
    if(at<0){out+=source.slice(i);break;}
    out+=source.slice(i,at);
    const open=/^<\?(?:php(?=\s|$)|=)/i.exec(source.slice(at));
    if(!open)return null; // short tags/XML/ambiguous syntax: fail closed
    i=at+open[0].length;
    let closed=false;
    while(i<source.length){
      if(source.startsWith('?>',i)){i+=2;closed=true;break;}
      if(source.startsWith('<<<',i)||source[i]==='`'||source[i]==='\0')return null;
      if(/^__halt_compiler\b/i.test(source.slice(i,i+16)))return null;
      if(source.startsWith('/*',i)){const end=source.indexOf('*/',i+2);if(end<0)return null;i=end+2;continue;}
      if(source.startsWith('//',i)||source[i]==='#'&&source[i+1]!=='['){while(i<source.length&&!/[\r\n]/.test(source[i])&&!source.startsWith('?>',i))i++;continue;}
      if(source[i]==='"'||source[i]==="'"){
        const quote=source[i++];let done=false;
        while(i<source.length){const c=source[i++];if(c==='\\'){i++;continue;}if(c===quote){done=true;break;}
          // Interpolated expressions may themselves contain quoted strings.
          if(quote==='"'&&(c==='$'||c==='{'))return null;
        }
        if(!done)return null;continue;
      }
      i++;
    }
    if(!closed)break; // an ordinary PHP block can end at EOF
  }
  return out.includes('<?')?null:out;
}
const assets=new Set(['.css','.js','.mjs','.svg','.png','.jpg','.jpeg','.gif','.webp','.avif','.ico','.woff','.woff2','.ttf','.otf','.mp4','.webm','.mp3','.wav']);
const denied=new Set(['src','vendor','node_modules','config','storage','var','cache','tests','db','private','secrets','services']);
function offlineFile(root,entry,pathname){
  const decoded=decodeURIComponent(pathname);
  if(!decoded.startsWith('/')||decoded.startsWith('//')||decoded.includes('\\')||decoded.includes('\0'))return null;
  const parts=decoded.split('/').filter(Boolean);
  if(parts.some(p=>p.startsWith('.')||p.startsWith('__vwb')||denied.has(p.toLowerCase())||/\.(?:php[0-9]*|phtml|phar|phps|inc|env|sql|bak|log)(?:\.|$)/i.test(p)&&!(/\.php$/i.test(p)&&p===parts.at(-1))))return null;
  const base=fs.realpathSync(root);
  let file=path.resolve(base,...parts);
  if(fs.statSync(file).isDirectory())file=path.join(file,'index.php');
  file=fs.realpathSync(file);
  const rel=path.relative(base,file);
  if(!rel||rel.startsWith('..')||path.isAbsolute(rel)||rel.split(path.sep).some(p=>p.startsWith('.')||denied.has(p.toLowerCase()))||!fs.statSync(file).isFile())return null;
  const ext=path.extname(file).toLowerCase();
  if(!assets.has(ext)&&!['.php','.html','.htm'].includes(ext))return null;
  if(/\.(?:php[0-9]*|phtml|phar|phps|inc|env|sql|bak|log)\./i.test(path.basename(file)))return null;
  // Without a confirmed public root, never expose other PHP files as previews.
  if(ext==='.php'&&file!==fs.realpathSync(entry)&&path.basename(base).toLowerCase()!=='public')return null;
  return {file,ext};
}
module.exports={staticPhpMarkup,offlineFile};
