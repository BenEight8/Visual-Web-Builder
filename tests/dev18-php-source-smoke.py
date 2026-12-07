"""Use actual compiled PHP preview and real HTTP requests, with a stub VS Code host.
Browser transport is relayed locally; this is not a native VS Code Webview.
"""
from pathlib import Path
import subprocess,urllib.request,urllib.error,json,re
from playwright.sync_api import sync_playwright
server=subprocess.Popen(['node',str(Path(__file__).with_name('php-preview-browser-server.js'))],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
try:
 url=server.stdout.readline().strip();assert url.startswith('http://127.0.0.1:'),url
 base=url.rsplit('/',1)[0];calls=[]
 def bridge(source,target,options):
  route=target[target.index('/__vwb/'):];payload=json.loads(options.get('body') or '{}') if options.get('method')=='POST' else None
  req=urllib.request.Request(base+route,data=options.get('body','').encode() if options.get('method')=='POST' else None,headers=options.get('headers',{}),method=options.get('method','GET'))
  try:r=urllib.request.urlopen(req,timeout=5)
  except urllib.error.HTTPError as e:r=e
  body=r.read().decode();calls.append((route,payload,body));return {'body':body,'status':r.status}
 html=urllib.request.urlopen(url).read().decode();css=urllib.request.urlopen(base+'/style.css').read().decode()
 html=re.sub(r'<link[^>]*href="style.css"[^>]*>',lambda m:'<style id="test-author-css">'+css+'</style>',html)
 html=html.replace("sheet.ownerNode?.tagName!=='LINK'","sheet.ownerNode?.id!=='test-author-css'")
 html=html.replace("u.origin!==location.origin||!u.pathname.toLowerCase().endsWith('.css')","u.origin!=="+json.dumps(base)+"||!u.pathname.toLowerCase().endsWith('.css')")
 html=re.sub(r'const CONFIG = [^\n]+;',lambda m:m[0]+' const location=window.testLocation;',html,count=1)
 setup='''<script>window.testLocation=new URL(URL_HERE);const store=()=>({getItem:k=>null,setItem(){},removeItem(){}});Object.defineProperty(window,"localStorage",{value:store(),configurable:true});Object.defineProperty(window,"sessionStorage",{value:store(),configurable:true});window.fetch=async(target,opts={})=>{const r=await gateway(target,opts);return new Response(r.body,{status:r.status});};window.EventSource=class{addEventListener(){}close(){}};Object.defineProperty(document.querySelector('#test-author-css').sheet,'href',{value:CSSURL,configurable:true});</script>'''.replace('URL_HERE',json.dumps(url)).replace('CSSURL',json.dumps(base+'/style.css'))
 html=html.replace('</head>',setup+'</head>',1)
 with sync_playwright() as p:
  b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page(viewport={'width':1350,'height':900});page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.expose_binding('gateway',bridge);page.set_content(html);page.wait_for_timeout(650)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  # The source contains .flash (contains s), which was corrupted by the old /s+/ compiled regex.
  page.locator('.flash').click();page.wait_for_timeout(500);get('#__vwb_reveal').click();page.wait_for_timeout(500)
  reveals=[c for c in calls if c[0]=='/__vwb/php-markup-reveal'];assert len(reveals)==1,reveals
  assert reveals[0][1]['attrs']['class']=='flash',reveals
  assert json.loads(reveals[0][2])['ok'],reveals
  assert json.loads(reveals[0][2])['file']=='index.php'
  assert not any(c[0]=='/__vwb/php-css-reveal' for c in calls)
  get('#__vwb_reveal').click(modifiers=['Shift']);page.wait_for_timeout(400)
  css_reveals=[c for c in calls if c[0]=='/__vwb/php-css-reveal'];assert len(css_reveals)==1 and json.loads(css_reveals[-1][2])['ok'],css_reveals
  get('#__vwb_reveal').click(modifiers=['Alt']);page.wait_for_timeout(400)
  assert len([c for c in calls if c[0]=='/__vwb/php-css-reveal'])==1
  assert len([c for c in calls if c[0]=='/__vwb/php-markup-reveal'])==2
  # A second, dynamically repeated element still identifies its one literal template.
  page.locator('.item').nth(1).click();page.wait_for_timeout(500);get('#__vwb_reveal').click();page.wait_for_timeout(500)
  reveals=[c for c in calls if c[0]=='/__vwb/php-markup-reveal'];assert len(reveals)==3 and json.loads(reveals[-1][2])['ok'],reveals
  assert not errors,errors
  print('PASS generated PHP runtime class cleanup and literal template reveal via real HTTP; Shift opens CSS, Alt opens markup, no automatic CSS navigation',flush=True)
  b.close()
finally:
 if server.poll() is None:server.stdin.write('close\n');server.stdin.flush();server.wait(timeout=10)
