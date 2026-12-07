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
    setup='''<script>window.dmStates=[];window.dmUis=[];addEventListener('message',e=>{if(e.data?.__vwbHost==='dm-state')dmStates.push(e.data.snapshot);if(e.data?.__vwbHost==='dm-ui')dmUis.push(e.data.ui)});window.testTitles=[];addEventListener('message',e=>{if(e.data?.__vwbHost==='page-title')testTitles.push(e.data)});const store=()=>({getItem:k=>null,setItem(){},removeItem(){}});Object.defineProperty(window,"localStorage",{value:store(),configurable:true});Object.defineProperty(window,"sessionStorage",{value:store(),configurable:true});window.fetch=async(target,opts={})=>{const r=await gateway(target,opts);return new Response(r.body,{status:r.status});};window.EventSource=class{constructor(){window.testStream=this;this.handlers={}}addEventListener(k,v){this.handlers[k]=v}close(){}};function setTestSheet(){Object.defineProperty(document.querySelector('#test-author-css').sheet,'href',{value:CSSURL,configurable:true})}setTestSheet();</script>'''.replace('CSSURL',json.dumps(cssurl))
    html=html.replace('</head>',setup+'</head>',1)
    page.set_content(html);page.wait_for_timeout(700)
    controller=subprocess.check_output(['node',str(root/'tests/dm2-controller-html.js')],text=True)
    panel=browser.new_page(viewport={'width':1350,'height':940});panel.on('pageerror',lambda e:errors.append(str(e)));panel.set_default_timeout(6000)
    panel.set_content(controller.replace('const api=acquireVsCodeApi()', 'window.dmOut=[];window.acquireVsCodeApi=()=>({postMessage:m=>dmOut.push(m)});const api=acquireVsCodeApi()',1))
    get=lambda s:page.locator('vwb-isolated-root').locator(s)
    remote=panel.frame_locator('#projection').locator('vwb-isolated-root')
    channel='a'*32
    def control(enabled=True):
      page.evaluate('d=>window.postMessage(d,"*")',{'__vwbHostCommand':'dm-control','channel':channel,'enabled':enabled,'mirror':True});page.wait_for_timeout(150)
    def pump():
      control();u=page.evaluate('dmUis.at(-1)');assert u,errors
      panel.evaluate('u=>window.postMessage({type:"ui",ui:u},"*")',u);panel.wait_for_timeout(100)
      return u
    def flush():
      out=panel.evaluate('dmOut.splice(0)');
      for m in out:
        if m.get('type')=='ui-event':
          page.evaluate('d=>window.postMessage(d,"*")',{'__vwbHostCommand':'dm-action','channel':channel,'action':{**m,'action':'ui-event'}})
      page.wait_for_timeout(240)
      return pump()
    u=pump();assert remote.locator('#__vwb_root').is_visible(),errors
    # Real pixels, independent window geometry. Change the source preference in
    # the test fixture only, as if committed by a width gesture.
    panel.mouse.move(10,100)
    def geometry():
      return remote.locator('#__vwb_root').evaluate("""e=>{const sh=e.getRootNode(),R=n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}},z=sh.getElementById('__vwb_zoom_dock'),u=sh.getElementById('__vwb_url_dock');return {p:R(e),z:R(z),u:R(u),zClass:z.className,uClass:u.className,wrap:e.classList.contains('__vwb_header_wrap'),stack:e.classList.contains('__vwb_header_stack'),font:getComputedStyle(e).fontSize,viewport:e.ownerDocument.documentElement.clientWidth}}""")
    def overlap(a,b):
      return min(a['right'],b['right'])-max(a['x'],b['x'])>1 and min(a['bottom'],b['bottom'])-max(a['y'],b['y'])>1
    for w in [1344,850,600,520,700,1100,1344]:
      ui={**u,'layout':{**u['layout'],'width':w}}
      panel.evaluate('u=>window.postMessage({type:"ui",ui:u},"*")',ui);panel.wait_for_timeout(350)
      g=geometry();assert abs(g['p']['w']-w)<1,(w,g)
      assert not overlap(g['z'],g['u']),(w,g)
      assert not overlap(g['z'],g['p']) and not overlap(g['u'],g['p']),(w,g)
      print('width',w,'dock classes',g['zClass'],'header',g['wrap'],g['stack'],flush=True)
    # During a real width drag, the bar arrangement changes WITHOUT bridge messages.
    grip=remote.locator('#__vwb_width_grip');r=grip.bounding_box();panel.mouse.move(r['x']+r['width']/2,r['y']+r['height']*.42);panel.wait_for_timeout(200)
    b=grip.locator('span').bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2
    panel.evaluate('dmOut.splice(0)');panel.mouse.move(x,y);panel.mouse.down()
    for dx in [100,220,320,405,240,100]:
      panel.mouse.move(x+dx,y,steps=6);panel.wait_for_timeout(100);g=geometry()
      assert not overlap(g['z'],g['u']),(dx,g)
      assert not overlap(g['z'],g['p']) and not overlap(g['u'],g['p']),(dx,g)
    assert panel.evaluate('dmOut.filter(m=>m.event==="pointermove"&&m.buttons===1).length')==0
    panel.mouse.up();flush();print('PASS live width reflow without dock overlap',flush=True)
    # Actual window resize: no scale, viewport must match stage, no clipping.
    panel.set_viewport_size({'width':800,'height':650});panel.wait_for_timeout(300);g=geometry()
    assert g['viewport']==800 and abs(g['p']['w']-794)<1,(g,errors)
    assert g['font']==get('#__vwb_root').evaluate('e=>getComputedStyle(e).fontSize')
    assert not overlap(g['z'],g['u']) and not overlap(g['z'],g['p']) and not overlap(g['u'],g['p']),g
    print('PASS independent 800x650 viewport and native font size',flush=True)
    panel.set_viewport_size({'width':1350,'height':940});panel.wait_for_timeout(200);panel.mouse.move(15,100);pump()
    brand=remote.locator('#__vwb_brand_name')
    # Wait for the autonomous local engine (not a mirrored CSS snapshot).
    brand.evaluate('e=>{e.ownerDocument.defaultView.focus()}')
    panel.wait_for_function("""()=>{const b=document.querySelector('#projection').contentDocument.querySelector('vwb-isolated-root')?.shadowRoot?.getElementById('__vwb_brand_name');return b?.getAnimations({subtree:true}).some(a=>a.playState==='running')&&b.hasAttribute('data-vwb-brand-effect')}""",timeout=32000)
    assert brand.evaluate('e=>e.getAnimations({subtree:true}).some(a=>a.playState==="running")')
    pump();brand.hover();panel.wait_for_timeout(120);panel.mouse.move(20,100);panel.wait_for_timeout(400)
    assert brand.locator('.vwb-brand-extra').count()==0
    assert brand.evaluate('e=>[...e.querySelectorAll(".vwb-brand-letter")].every(n=>getComputedStyle(n).opacity==="1")')
    print('PASS autonomous title animation interrupted cleanly by hover',flush=True)
    assert not errors,errors
    control(False);browser.close()
finally:
  if server.poll() is None:server.stdin.write('close\n');server.stdin.flush();server.wait(timeout=10)
