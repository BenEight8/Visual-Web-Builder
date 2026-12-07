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
    assert get('#__vwb_root').evaluate('e=>getComputedStyle(e).clipPath')=='inset(100%)'
    assert remote.locator('#__vwb_tabs button').count()==get('#__vwb_tabs button').count()
    assert remote.locator('#__vwb_zoom_dock').is_visible() and remote.locator('#__vwb_url_dock').is_visible()
    page.locator('#title').click();page.wait_for_timeout(550);pump();assert get('#__vwb_box').is_visible()
    print('remote tabs:',remote.locator('#__vwb_tabs').inner_text(),flush=True)
    remote.locator('#__vwb_tabs button').filter(has_text=re.compile('^Position$')).click();flush();assert get('#__vwb_tabs button').filter(has_text=re.compile('^Position$')).evaluate('e=>e.classList.contains("active")'),errors
    remote.locator('#__vwb_search_toggle').click();flush();assert get('#__vwb_search_panel').evaluate('e=>e.classList.contains("open")'),errors
    remote.locator('#__vwb_search_input').fill('width');flush();assert get('#__vwb_search_input').input_value()=='width'
    remote.locator('#__vwb_search_toggle').click();flush()
    remote.locator('#__vwb_tabs button').filter(has_text=re.compile('^Essentiel$')).click();flush()
    print('fields',remote.locator('#__vwb_fields [data-prop]').count(),flush=True)
    field=remote.locator('#__vwb_fields input[data-prop="width"][data-role="number"]');print('width fields',field.count(),flush=True)
    assert field.count()>0,errors
    field.first.fill('300');field.first.press('Enter');flush();page.wait_for_timeout(600);pump()
    print('width after',page.locator('#title').evaluate('e=>getComputedStyle(e).width'),errors,flush=True)
    assert page.locator('#title').evaluate('e=>getComputedStyle(e).width')=='300px',errors
    remote.locator('#__vwb_zoom_dock [data-zoom=plus]').click();flush();assert page.evaluate('dmStates.at(-1).zoom')>100,errors
    # DM3: actual first drag through the mirrored control, not a second click.
    grip=remote.locator('#__vwb_resize_handle')
    drawer=get('#__vwb_drawer');h0=drawer.evaluate('e=>e.getBoundingClientRect().height')
    b=grip.bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2
    panel.mouse.move(x,y);panel.mouse.down();flush()
    panel.mouse.move(x,y-65,steps=4);flush();panel.mouse.up();flush()
    h1=drawer.evaluate('e=>e.getBoundingClientRect().height')
    print('first grip drag:',h0,h1,flush=True);assert h1>h0+35,(h0,h1,errors)
    # DM4: visual drag without ANY bridge pump, then authoritative release.
    mirror_drawer=remote.locator('#__vwb_drawer');m0=mirror_drawer.evaluate('e=>e.getBoundingClientRect().height');s0=drawer.evaluate('e=>e.getBoundingClientRect().height')
    b=grip.bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2
    panel.evaluate('dmOut.splice(0)');panel.mouse.move(x,y);panel.mouse.down();panel.mouse.move(x,y+55,steps=30);panel.wait_for_timeout(120)
    m1=mirror_drawer.evaluate('e=>e.getBoundingClientRect().height');assert m1<m0-35,(m0,m1)
    assert abs(drawer.evaluate('e=>e.getBoundingClientRect().height')-s0)<1
    moves=panel.evaluate('dmOut.filter(m=>m.event==="pointermove"&&m.buttons===1).length');assert moves==0,moves
    panel.mouse.up();flush();print('local height drag without relay:',m0,m1,'drag messages',moves,flush=True)
    assert abs(drawer.evaluate('e=>e.getBoundingClientRect().height')-m1)<2
    brand=remote.locator('#__vwb_brand_name');brand.hover();panel.wait_for_timeout(180)
    assert brand.evaluate('e=>e.classList.contains("__vwb_brand_hover")&&Array.from(e.querySelectorAll(".vwb-brand-letter")).some(n=>n.style.getPropertyValue("--vwb-brand-hover-glow")!=="none"&&n.style.getPropertyValue("--vwb-brand-hover-glow"))')
    b1=brand.evaluate('e=>e.querySelector(".vwb-brand-letter:nth-child(8)").style.getPropertyValue("--vwb-brand-hover-color")');panel.wait_for_timeout(100);b2=brand.evaluate('e=>e.querySelector(".vwb-brand-letter:nth-child(8)").style.getPropertyValue("--vwb-brand-hover-color")');assert b1!=b2,(b1,b2)
    print('local brand hover animated',flush=True)
    marker=remote.locator('#__vwb_width_grip span');g=remote.locator('#__vwb_width_grip');r=g.bounding_box();panel.mouse.move(r['x']+r['width']/2,r['y']+r['height']*.28);panel.wait_for_timeout(220)
    assert g.evaluate('e=>e.classList.contains("tracking")&&Math.abs(parseFloat(e.style.getPropertyValue("--vwb-grip-offset")))>8')
    b=marker.bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2
    rr=remote.locator('#__vwb_root');w0=rr.evaluate('e=>e.getBoundingClientRect().width');panel.mouse.move(x,y);panel.mouse.down();panel.mouse.move(x+75,y,steps=30);panel.wait_for_timeout(120);w1=rr.evaluate('e=>e.getBoundingClientRect().width');assert w1<w0-100,(w0,w1)
    panel.mouse.up();flush();w2=get('#__vwb_root').evaluate('e=>e.getBoundingClientRect().width');assert abs(w2-w1)<2,(w1,w2)
    print('local width grip:',w0,w1,w2,flush=True)
    indicator=panel.locator('#dmbar').bounding_box();stage=panel.locator('#stage').bounding_box();assert abs(indicator['x']+indicator['width']/2-675)<2 and indicator['width']<675
    for sel in ['#__vwb_root','#__vwb_url_dock','#__vwb_zoom_dock']:
      box=remote.locator(sel).bounding_box();assert box['y']>=stage['y']-1,(sel,box,stage)
    assert indicator['y']+indicator['height']<stage['y']
    print('centered DM indicator and reserved stage',flush=True)
    # Align the independent opaque avatar to the real button in both documents.
    def avatar_error(loc):
      return loc('#__vwb_opacity_toggle').evaluate("""b=>{const a=b.getRootNode().getElementById('__vwb_opacity_avatar');const r=b.getBoundingClientRect(),s=a.getBoundingClientRect();return Math.max(...['left','top','width','height'].map(k=>Math.abs(r[k]-s[k])))}""")
    for z in [120,150,200,100]:
      remote.locator('#__vwb_zoom_dock input[type=range]').evaluate('(e,v)=>{e.value=String(v);e.dispatchEvent(new Event("input",{bubbles:true}));}',z)
      flush();page.wait_for_timeout(350);pump()
      actual=page.evaluate('dmStates.at(-1).zoom');assert actual==z,(z,actual)
      a,b=avatar_error(get),avatar_error(remote.locator)
      print('avatar zoom',z,'source/mirror error',a,b,flush=True);assert max(a,b)<1.5,(z,a,b)
    remote.locator('#__vwb_opacity_toggle').click();flush();assert get('#__vwb_opacity_panel').evaluate('e=>e.classList.contains("open")'),errors
    remote.locator('#__vwb_opacity_toggle').click();flush()
    remote.locator('#__vwb_dom_search').click();flush();assert get('#__vwb_dom_search_panel').evaluate('e=>e.classList.contains("open")'),errors
    remote.locator('#__vwb_dom_search').click();flush()
    remote.locator('#__vwb_tabs button[data-tab=Position]').click(button='right');flush();assert get('#__vwb_category_menu').evaluate('e=>e.classList.contains("open")'),errors
    remote.locator('#__vwb_tabs button[data-tab=Position]').click();flush()
    panel.screenshot(path='/tmp/dm2-'+('html' if 'html' in sys.argv else 'php')+'.png')
    remote.locator('#__vwb_toggle').click();flush();assert 'OFF' in get('#__vwb_toggle').inner_text(),errors
    control(False);assert get('#__vwb_root').evaluate('e=>getComputedStyle(e).clipPath')=='none';assert not errors,errors
    print('PASS DM2 original interface, categories, search, real CSS commit, edit toggle, reattach',url,flush=True);browser.close()
finally:
  if server.poll() is None:server.stdin.write('close\n');server.stdin.flush();server.wait(timeout=10)
