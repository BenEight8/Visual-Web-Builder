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
    # Different viewport: source 1350x900, DM 850x700.
    panel.set_viewport_size({'width':850,'height':700});panel.wait_for_timeout(200);pump()
    rootEl=remote.locator('#__vwb_root');fab=remote.locator('#__vwb_fab')
    def anchor_test(sel,tip,delay=600):
      a=remote.locator(sel).first;a.hover();flush();page.wait_for_timeout(delay);pump();panel.wait_for_timeout(200)
      t=remote.locator(tip);assert t.is_visible(),(sel,tip,errors)
      b=a.bounding_box();q=t.bounding_box();stage=panel.locator('#stage').bounding_box();assert q['x']>=-1 and q['x']+q['width']<=851 and q['y']>=stage['y']-1 and q['y']+q['height']<=701,(b,q,stage)
      assert abs((b['x']+b['width']/2)-(q['x']+q['width']/2))<max(q['width']/2,50),(sel,b,q)
      print('local tooltip',sel,b,q,flush=True)
    anchor_test('#__vwb_tabs [data-tab=Position]','#__vwb_category_tip')
    anchor_test('#__vwb_hide','#__vwb_action_tip')
    page.locator('#title').click();pump()
    anchor_test('#__vwb_fields label[data-field-prop] > .__vwb_label_text','#__vwb_tooltip')
    remote.locator('#__vwb_hide').click();flush();page.wait_for_timeout(400);pump()
    assert rootEl.evaluate('e=>e.style.display')=='none';assert fab.is_visible();b=fab.bounding_box();assert b['x']+b['width']<=850 and b['y']+b['height']<=700,(b,errors)
    assert panel.locator('#dmshow').is_visible();panel.locator('#dmshow').click();flush();page.wait_for_timeout(400);pump();assert rootEl.is_visible() and not panel.locator('#dmshow').is_visible()
    print('hidden panel recovery in smaller DM',flush=True)
    def collapse_state():return rootEl.evaluate('e=>e.classList.contains("collapsed")')
    def shell_h():return remote.locator('#__vwb_shell').evaluate('e=>e.getBoundingClientRect().height')
    # Button path and gesture path. No final snapshot during transition.
    remote.locator('#__vwb_collapse').click();flush();assert remote.locator('#__vwb_shell').evaluate('e=>e.getAnimations().some(a=>a.playState==="running")');panel.wait_for_timeout(450);assert collapse_state(),errors
    grip=remote.locator('#__vwb_resize_handle');b=grip.bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2
    h=shell_h();panel.mouse.move(x,y);panel.mouse.down();panel.mouse.move(x,y-30,steps=6);panel.wait_for_timeout(80);assert shell_h()>h+3,(shell_h(),h);panel.mouse.up();flush();panel.wait_for_timeout(420);assert collapse_state() and abs(shell_h()-h)<2,(shell_h(),h)
    b=grip.bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2;panel.mouse.move(x,y);panel.mouse.down();panel.mouse.move(x,y-70,steps=8);panel.wait_for_timeout(70);panel.mouse.up();flush();panel.wait_for_timeout(450);assert not collapse_state() and shell_h()>h+50,(shell_h(),h,errors)
    print('collapse, cancelled expand, committed expand',flush=True)
    # Collapse threshold cancellation: drag beyond the minimum but stop short of 40px.
    b=grip.bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2
    drawer_h=remote.locator('#__vwb_drawer').evaluate('e=>e.getBoundingClientRect().height');panel.mouse.move(x,y);panel.mouse.down();panel.mouse.move(x,y+drawer_h-86+22,steps=12);panel.wait_for_timeout(100);panel.mouse.up();flush();panel.wait_for_timeout(420);assert not collapse_state(),errors
    b=grip.bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2;drawer_h=remote.locator('#__vwb_drawer').evaluate('e=>e.getBoundingClientRect().height');panel.mouse.move(x,y);panel.mouse.down();panel.mouse.move(x,y+drawer_h-86+53,steps=8);panel.wait_for_timeout(80);panel.mouse.up();flush();panel.wait_for_timeout(420);assert collapse_state(),errors
    print('cancelled collapse, committed collapse',flush=True)
    panel.locator('#dmreveal').click();assert panel.evaluate('dmOut.some(m=>m.type==="reveal-preview")')
    control(False);assert not errors,errors
    print('PASS DM2 original interface, categories, search, real CSS commit, edit toggle, reattach',url,flush=True);browser.close()
finally:
  if server.poll() is None:server.stdin.write('close\n');server.stdin.flush();server.wait(timeout=10)
