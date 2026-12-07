"""Chromium offline harness: real PHP/HTTP responses and CSSOM, simulated VS Code API and stylesheet transport."""
from pathlib import Path
import subprocess,urllib.request,urllib.error,json,re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
server=subprocess.Popen(['node',str(root/'tests/php-preview-browser-server.js'),'--form-gesture'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
try:
  url=server.stdout.readline().strip();assert url.startswith('http://127.0.0.1:'),url
  base=url.rsplit('/',1)[0];cssurl=base+'/style.css'
  def bridge(source,target,options):
    route=target[target.index('/__vwb/'):]
    req=urllib.request.Request(base+route,data=options.get('body','').encode() if options.get('method')=='POST' else None,headers=options.get('headers',{}),method=options.get('method','GET'))
    try:r=urllib.request.urlopen(req,timeout=5)
    except urllib.error.HTTPError as e:r=e
    return {'body':r.read().decode(),'status':r.status}
  with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1350,'height':900});errors=[];page.set_default_timeout(6000);page.on('pageerror',lambda e:errors.append(str(e)))
    page.expose_binding('gateway',bridge);page.expose_function('gatewayCss',lambda:urllib.request.urlopen(cssurl).read().decode())
    html=urllib.request.urlopen(url).read().decode();css=urllib.request.urlopen(cssurl).read().decode()
    html=re.sub(r'<link[^>]*href="style.css"[^>]*>',lambda m:'<style id="test-author-css">'+css+'</style>',html)
    # The environment blocks navigation. Simulate a local linked stylesheet in
    # the CSSOM and refresh its contents using the real gateway response.
    html=html.replace("sheet.ownerNode?.tagName!=='LINK'","sheet.ownerNode?.id!=='test-author-css'").replace("u.origin!==location.origin||!u.pathname.toLowerCase().endsWith('.css')","u.origin!=="+json.dumps(base)+"||!u.pathname.toLowerCase().endsWith('.css')")
    html=html.replace("const refreshed=await atomicRefreshStyleLinks(links,version,'__vwb_live');","document.querySelector('#test-author-css').textContent=await gatewayCss();setTestSheet();const refreshed=true;")
    setup='''<script>window.testTitles=[];addEventListener('message',e=>{if(e.data?.__vwbHost==='page-title')testTitles.push(e.data)});const store=()=>({getItem:k=>null,setItem(){},removeItem(){}});Object.defineProperty(window,"localStorage",{value:store(),configurable:true});Object.defineProperty(window,"sessionStorage",{value:store(),configurable:true});window.fetch=async(target,opts={})=>{const r=await gateway(target,opts);return new Response(r.body,{status:r.status});};window.EventSource=class{constructor(){window.testStream=this;this.handlers={}}addEventListener(k,v){this.handlers[k]=v}close(){}};function setTestSheet(){Object.defineProperty(document.querySelector('#test-author-css').sheet,'href',{value:CSSURL,configurable:true})}setTestSheet();</script>'''.replace('CSSURL',json.dumps(cssurl))
    html=html.replace('</head>',setup+'</head>',1)
    page.set_content(html);page.wait_for_timeout(700)
    get=lambda s:page.locator('vwb-isolated-root').locator(s)
    assert get('#__vwb_toggle').inner_text()=='Édition ON',errors
    original_css=urllib.request.urlopen(cssurl).read().decode()
    hint=get('#__vwb_gesture_hint');bar=get('#__vwb_statusbar');msg=get('#__vwb_notice_message')
    for selector,rule in [('label[for=name]','*'),('#name','input, textarea')]:
        el=page.locator('#form-target '+selector);el.click();page.wait_for_timeout(500)
        r=el.bounding_box();x=r['x']+min(25,r['width']/2);y=r['y']+r['height']/2
        page.mouse.move(x,y);page.keyboard.down('Alt');page.wait_for_timeout(200)
        assert hint.is_visible(),selector
        assert 'Règle CSS partagée' in hint.inner_text(),hint.inner_text()
        assert rule in hint.inner_text(),hint.inner_text()
        page.mouse.down();page.mouse.move(x+18,y+4,steps=4);page.mouse.up();page.keyboard.up('Alt');page.wait_for_timeout(450)
        assert bar.is_visible() and 'Déplacement impossible' in msg.inner_text(),msg.inner_text()
        assert urllib.request.urlopen(cssurl).read().decode()==original_css
        get('#__vwb_notice_close').click();page.wait_for_timeout(400)
    # A unique CSS rule must still move normally.
    page.locator('#unique').click();page.wait_for_timeout(500);r=page.locator('#unique').bounding_box();x=r['x']+45;y=r['y']+15
    page.keyboard.down('Alt');page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+20,y+10,steps=5);page.mouse.up();page.keyboard.up('Alt')
    page.wait_for_function("getComputedStyle(document.querySelector('#unique')).left==='20px'",timeout=7000)
    assert 'left: 20px' in urllib.request.urlopen(cssurl).read().decode()
    assert not errors,errors
    browser.close()
  print('PASS PHP label/input refusal hint + notification, unchanged CSS, unique-rule move (offline transport harness)')
finally:
  if server.poll() is None:
    server.stdin.write('close\n');server.stdin.flush();server.wait(timeout=10)
