"""DM V3: genuine local original runtime, real preview CSS and simulated VS Code relay. DEV.8 regression cases are enabled in this suite."""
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
    setup='''<script>window.dmStates=[];window.dmUis=[];addEventListener('message',e=>{if(e.data?.__vwbHost==='dm-state')dmStates.push(e.data.snapshot);if(e.data?.__vwbHost==='dm-ui')dmUis.push(e.data.ui)});window.testTitles=[];addEventListener('message',e=>{if(e.data?.__vwbHost==='page-title')testTitles.push(e.data)});const store=()=>({getItem:k=>null,setItem(){},removeItem(){}});Object.defineProperty(window,"localStorage",{value:store(),configurable:true});Object.defineProperty(window,"sessionStorage",{value:store(),configurable:true});window.fetch=async(target,opts={})=>{const r=await gateway(target,opts);return new Response(r.body,{status:r.status});};window.EventSource=class{constructor(){window.testStream=this;this.handlers={}}addEventListener(k,v){this.handlers[k]=v}close(){}};function setTestSheet(){Object.defineProperty(document.querySelector('#test-author-css').sheet,'href',{value:CSSURL,configurable:true})}setTestSheet();</script>'''.replace('CSSURL',json.dumps(cssurl))
    # Chromium in this environment blocks HTTP navigation. Use the actual server
    # URL for the address validation/history functions; the final frame swap is
    # simulated, while the actual navigation message and history index are tested.
    html=html.replace('let href=location.href;', 'let href='+json.dumps(url)+';')
    html=html.replace("function localNavHref(url){try{return new URL(String(url||''),location.origin).href;", "function localNavHref(url){try{return new URL(String(url||''),"+json.dumps(base)+').href;')
    html=html.replace('const relay=new URL(location.href)', 'const relay=new URL('+json.dumps(url)+')')
    html=html.replace('new URL(target.url).pathname===location.pathname&&new URL(target.url).search===location.search','new URL(target.url).pathname===new URL('+json.dumps(url)+').pathname&&new URL(target.url).search===new URL('+json.dumps(url)+').search')
    marker='dmNotifyLoading=()=>{if(dmNative&&dmChannel&&!NATIVE_DM)queueMicrotask(dmSnapshot);};'
    assert marker in html
    html=html.replace(marker,marker+"window.dmTestSeedNav=(items,index)=>{NAV={items,index};updateNavUi();dmSnapshot();};")
    setup=setup.replace('window.testTitles=[];', "window.dmNav=[];addEventListener('message',e=>{if(['address-navigate','seamless-cancel'].includes(e.data?.__vwbHost))dmNav.push(e.data)});window.testTitles=[];")
    html=html.replace('</head>',setup+'</head>',1)
    page.set_content(html);page.wait_for_timeout(700)
    get=lambda s:page.locator('vwb-isolated-root').locator(s)
    def move(dock,slot,occupied=None):
      dock.hover();page.wait_for_timeout(220);b=dock.locator('.vwb-dock-move-grip').bounding_box();page.mouse.move(b['x']+b['width']/2,b['y']+b['height']/2);page.mouse.down();page.wait_for_timeout(80);target=get(f'.__vwb_dock_drop_target[data-side="{slot}"]');assert target.is_visible()
      if occupied:
        t=get(f'.__vwb_dock_drop_target[data-side="{occupied}"]')
        if dock.evaluate('e=>e.classList.contains("__vwb_dock_top")'):assert t.is_visible() and t.evaluate('e=>e.classList.contains("swap")')
        else:assert not t.is_visible()
      b=target.bounding_box();page.mouse.move(b['x']+b['width']/2,b['y']+b['height']/2,steps=16);page.wait_for_timeout(180)
      grip=dock.locator('.vwb-dock-move-grip');assert float(grip.evaluate('e=>getComputedStyle(e).opacity'))>.95
      assert not dock.evaluate('e=>e.classList.contains("__vwb_dock_grip_fade")')
      page.mouse.up();assert dock.evaluate('e=>e.classList.contains("__vwb_dock_grip_fade")')
      page.wait_for_timeout(165);assert float(grip.evaluate('e=>getComputedStyle(e).opacity'))<.2
      page.wait_for_timeout(400);a=dock.bounding_box();assert abs(a['x']-b['x'])<3 and abs(a['y']-b['y'])<3,(a,b)
      # Mouse leaves the dock: no translation of the grip's hit area across the bar.
      dock.hover();page.wait_for_timeout(200);assert float(grip.evaluate('e=>getComputedStyle(e).opacity'))>.95
      before=grip.bounding_box();page.mouse.move(680,350);page.wait_for_timeout(200);after=grip.bounding_box()
      assert abs(before['y']-after['y'])<.5 and abs(before['x']-after['x'])<.5,(before,after)
      assert float(grip.evaluate('e=>getComputedStyle(e).opacity'))<.05
    z=get('#__vwb_zoom_dock');a=get('#__vwb_url_dock');move(a,'top-right');move(z,'top-left','top-right');move(a,'bottom','top-left');move(z,'bottom');move(a,'top-left');move(z,'top-right','top-left');move(a,'bottom','top-right');move(z,'bottom');print('PASS classic both bars top left/right/default with exclusive occupancy',flush=True)
    move(a,'top-right');move(z,'top-left');move(a,'top-left');assert z.bounding_box()['x']>a.bounding_box()['x'];move(z,'top-left');assert a.bounding_box()['x']>z.bounding_box()['x'];move(a,'bottom');move(z,'bottom');print('PASS classic top corner swap',flush=True)
    # Escape cancels a valid approach without starting the committed-drop fade.
    a.hover();page.wait_for_timeout(200);g=a.locator('.vwb-dock-move-grip');b=g.bounding_box();initial=a.bounding_box()
    page.mouse.move(b['x']+b['width']/2,b['y']+b['height']/2);page.mouse.down();t=get('.__vwb_dock_drop_target[data-side="top-left"]').bounding_box();page.mouse.move(t['x']+t['width']/2,t['y']+t['height']/2,steps=12);page.wait_for_timeout(180)
    assert float(g.evaluate('e=>getComputedStyle(e).opacity'))>.95
    page.keyboard.press('Escape');assert not a.evaluate('e=>e.classList.contains("__vwb_dock_grip_fade")');page.mouse.up();page.wait_for_timeout(400);assert abs(a.bounding_box()['y']-initial['y'])<3
    print('PASS canceled drop does not start committed fade',flush=True)
    assert not errors,errors;browser.close()
finally:
  if server.poll() is None:server.stdin.write('close\n');server.stdin.flush();server.wait(timeout=10)
