"""Chromium offline harness: real PHP/HTTP responses and CSSOM, simulated VS Code API and stylesheet transport."""
from pathlib import Path
import subprocess,urllib.request,urllib.error,json,re,sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
server=subprocess.Popen(['node',str(root/'tests/dm1-browser-server.js')]+(['--html'] if 'html' in sys.argv else []),stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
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
    setup='''<script>window.dmStates=[];addEventListener('message',e=>{if(e.data?.__vwbHost==='dm-state')dmStates.push(e.data.snapshot)});window.testTitles=[];addEventListener('message',e=>{if(e.data?.__vwbHost==='page-title')testTitles.push(e.data)});const store=()=>({getItem:k=>null,setItem(){},removeItem(){}});Object.defineProperty(window,"localStorage",{value:store(),configurable:true});Object.defineProperty(window,"sessionStorage",{value:store(),configurable:true});window.fetch=async(target,opts={})=>{const r=await gateway(target,opts);return new Response(r.body,{status:r.status});};window.EventSource=class{constructor(){window.testStream=this;this.handlers={}}addEventListener(k,v){this.handlers[k]=v}close(){}};function setTestSheet(){Object.defineProperty(document.querySelector('#test-author-css').sheet,'href',{value:CSSURL,configurable:true})}setTestSheet();</script>'''.replace('CSSURL',json.dumps(cssurl))
    html=html.replace('</head>',setup+'</head>',1)
    page.set_content(html);page.wait_for_timeout(700)
    controller=subprocess.check_output(['node',str(root/'tests/dm1-controller-html.js')],text=True)
    panel=browser.new_page(viewport={'width':620,'height':850});panel.on('pageerror',lambda e:errors.append(str(e)));panel.set_default_timeout(5000)
    panel.set_content(controller.replace('const api=acquireVsCodeApi()', 'window.dmOut=[];window.acquireVsCodeApi=()=>({postMessage:m=>dmOut.push(m)});const api=acquireVsCodeApi()',1))
    get=lambda s:page.locator('vwb-isolated-root').locator(s)
    channel='a'*32
    def control(enabled=True):
      page.evaluate('d=>window.postMessage(d,"*")',{'__vwbHostCommand':'dm-control','channel':channel,'enabled':enabled});page.wait_for_timeout(120)
    def state():
      control();s=page.evaluate('dmStates.at(-1)');assert s,errors
      panel.evaluate('s=>window.postMessage({type:"state",state:s},"*")',s);panel.wait_for_timeout(100);return s
    def send(a):
      page.evaluate('d=>window.postMessage(d,"*")',{'__vwbHostCommand':'dm-action','channel':channel,'action':a});page.wait_for_timeout(180)
    def latest():return panel.evaluate('dmOut.filter(m=>m.type==="action").at(-1)')
    assert get('#__vwb_root').is_visible();s=state();assert get('#__vwb_root').is_hidden() and get('#__vwb_url_dock').is_hidden() and get('#__vwb_zoom_dock').is_hidden(),errors
    assert panel.locator('#status').inner_text().startswith('● Aperçu connecté');page.locator('#title').click();page.wait_for_timeout(550);s=state();assert s['selected'].startswith('<h1#title'),(s,errors);assert get('#__vwb_box').is_visible();assert s['editable'],(s,errors)
    panel.locator('#p-width').fill('300px');panel.locator('#p-width').press('Enter');a=latest();assert a['property']=='width' and a['value']=='300px';send(a)
    page.wait_for_timeout(600);s=state();assert s["values"]["width"]["value"]=="300px",(s,errors)
    page.locator('.flash').click();page.wait_for_timeout(350);state();send({**a,'value':'450px'});assert page.locator('.flash').evaluate('e=>getComputedStyle(e).width')!='450px'
    page.locator('#title').click();page.wait_for_timeout(350);s=state();assert s['undo'],(s,errors)
    panel.locator('[data-action=undo]').click();send(latest())
    if 'html' in sys.argv:
      page.wait_for_timeout(600);s=state();assert s['redo'];assert '300px' not in re.search(r'<h1[^>]*>',urllib.request.urlopen(url).read().decode()).group()
      # Full frame replacement is outside this offline relay. Cancel its pending navigation in the harness after verifying the file write.
      page.evaluate('window.postMessage({__vwbHostCommand:"seamless-reload-cancelled"},"*")');page.wait_for_timeout(120)
    else:
      page.wait_for_function("getComputedStyle(document.querySelector('#title')).width!=='300px'",timeout=7000);s=state();assert s['redo'],(s,errors)
    panel.wait_for_timeout(400);state();panel.locator('[data-action=redo]').click();send(latest())
    if 'html' in sys.argv:
      page.wait_for_timeout(600);assert '300px' in re.search(r'<h1[^>]*>',urllib.request.urlopen(url).read().decode()).group()
      page.evaluate('window.postMessage({__vwbHostCommand:"seamless-reload-cancelled"},"*")');page.wait_for_timeout(120)
    else:page.wait_for_function("getComputedStyle(document.querySelector('#title')).width==='300px'",timeout=7000)
    panel.wait_for_timeout(400);s=state();panel.locator('#zoom').fill('125');panel.locator('[data-action=zoom]').click();send(latest());s=state();assert s['zoom']==125,s
    panel.wait_for_timeout(400);panel.locator('[data-action=toggle]').click();send(latest());s=state();assert not s['edit'] and not s['editable'] and not s['count'],s
    control(False);assert get('#__vwb_root').is_visible();assert not errors,errors
    print('PASS',url,'two documents, CSS write, stale selection, undo/redo '+('on disk (reload cancelled in harness)' if 'html' in sys.argv else 'live')+', zoom, OFF, reattach',flush=True);browser.close()
finally:
  if server.poll() is None:server.stdin.write('close\n');server.stdin.flush();server.wait(timeout=10)
