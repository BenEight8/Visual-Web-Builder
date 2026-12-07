"""Public 1.1.3: responsive header, 560 px minimum, remote filename (HTML/PHP, simulated VS Code relay)."""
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
    setup='''<script>window.dmStarts=[];addEventListener("message",e=>{if(e.data?.__vwbHost==="dm-open-request")dmStarts.push(e.data)});window.dmStates=[];window.dmUis=[];addEventListener('message',e=>{if(e.data?.__vwbHost==='dm-state')dmStates.push(e.data.snapshot);if(e.data?.__vwbHost==='dm-ui')dmUis.push(e.data.ui)});window.testTitles=[];addEventListener('message',e=>{if(e.data?.__vwbHost==='page-title')testTitles.push(e.data)});const store=()=>({getItem:k=>null,setItem(){},removeItem(){}});Object.defineProperty(window,"localStorage",{value:store(),configurable:true});Object.defineProperty(window,"sessionStorage",{value:store(),configurable:true});window.fetch=async(target,opts={})=>{const r=await gateway(target,opts);return new Response(r.body,{status:r.status});};window.EventSource=class{constructor(){window.testStream=this;this.handlers={}}addEventListener(k,v){this.handlers[k]=v}close(){}};function setTestSheet(){Object.defineProperty(document.querySelector('#test-author-css').sheet,'href',{value:CSSURL,configurable:true})}setTestSheet();</script>'''.replace('CSSURL',json.dumps(cssurl))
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
    controller=subprocess.check_output(['node',str(root/'tests/dm7-controller-html.js')]+([] if 'html' in sys.argv else ['--php']),text=True)
    panel=browser.new_page(viewport={'width':1350,'height':940});panel.on('pageerror',lambda e:errors.append(str(e)));panel.set_default_timeout(6000)
    panel.set_content(controller.replace('const api=acquireVsCodeApi()', 'window.dmOut=[];window.acquireVsCodeApi=()=>({postMessage:m=>dmOut.push(m)});const api=acquireVsCodeApi()',1))
    get=lambda s:page.locator('vwb-isolated-root').locator(s)
    remote=panel.frame_locator('#projection').locator('vwb-isolated-root');channel='b'*32
    def control(enabled=True):
      page.evaluate('d=>window.postMessage(d,"*")',{'__vwbHostCommand':'dm-control','channel':channel,'enabled':enabled,'mirror':False,'native':True});page.wait_for_timeout(160)
    control(True);state=page.evaluate('dmStates.at(-1)');assert state and state['edit'] and not state['selected'],state
    panel.evaluate('u=>window.postMessage({type:"state",state:u},"*")',state);panel.wait_for_timeout(200);control(False)
    expected='Clique un élément depuis '+(state.get('pageName') or url.rsplit('/',1)[-1])
    label=remote.locator('#__vwb_breadcrumbs .__vwb_canvas_label');assert label.inner_text()==expected,(label.inner_text(),expected,state['address'])
    assert get('#__vwb_breadcrumbs .__vwb_canvas_label').inner_text()=='Clique un élément'
    def geometry(loc):
      return loc('#__vwb_root').evaluate("""r=>{const sh=r.getRootNode(),rect=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,right:b.right,bottom:b.bottom}},by=id=>sh.getElementById('__vwb_'+id),a=by('actions'),f=by('family_row');return {width:r.offsetWidth,wrap:r.classList.contains('__vwb_header_wrap'),stack:r.classList.contains('__vwb_header_stack'),brand:rect(by('brand')),family:rect(f),dom:rect(by('dom_search')),trail:rect(by('breadcrumbs')),actions:rect(a),scroll:a.scrollWidth,client:a.clientWidth,buttons:[...a.children].filter(e=>getComputedStyle(e).display!=='none').map(e=>({id:e.id,...rect(e)}))}}""")
    for name,pg,loc in [('classic',page,get),('DM V3',panel,remote.locator)]:
      loc('#__vwb_collapse').click();pg.wait_for_timeout(400)
      for w in [560,600,700,850,923,1000,1200,1300,560]:
        loc('#__vwb_root').evaluate('(e,w)=>e.style.setProperty("--vwb-panel-width",w+"px")',w);pg.wait_for_timeout(180);g=geometry(loc)
        ys=[b['y']+b['h']/2 for b in g['buttons'] if b['h']>0];assert ys and max(ys)-min(ys)<3,(name,w,g)
        assert abs((g['dom']['y']+g['dom']['h']/2)-(g['trail']['y']+g['trail']['h']/2))<3,(name,w,g)
        if w>=560:assert g['scroll']<=g['client']+2,(name,w,g)
        if w>=1200 or (name=='classic' and w>=923) or (name=='DM V3' and 'html' not in sys.argv and w>=1000):assert not g['wrap'] and g['family']['x']>=g['brand']['right']-1 and g['family']['right']<=g['actions']['x']+1,(name,w,g)
        print(name,w,'panel',g['width'],'wrap',g['wrap'],'stack',g['stack'],'action widths',g['scroll'],g['client'],flush=True)
      pg.set_viewport_size({'width':1350,'height':940});pg.wait_for_timeout(150)
      grip=loc('#__vwb_width_grip');grip.focus()
      for _ in range(24):pg.keyboard.press('ArrowRight')
      pg.wait_for_timeout(350);g=geometry(loc);assert g['width']==560,(name,g)
      print('PASS minimum 560, '+name,flush=True)
      pg.keyboard.press('Home');pg.wait_for_timeout(450)
      loc('#__vwb_collapse').click();pg.wait_for_timeout(400)
      loc('#__vwb_root').evaluate('e=>e.style.setProperty("--vwb-panel-width","560px")');pg.wait_for_timeout(220);g=geometry(loc);assert g['scroll']<=g['client']+2,(name,g)
      pg.set_viewport_size({'width':1350,'height':940});pg.wait_for_timeout(150)
    # Address change without selection or new document must also update the label.
    panel.evaluate('u=>window.postMessage({type:"state",state:u},"*")',{**state,'pageName':'','address':'http://127.0.0.1/contact%20test.php?x=1'})
    panel.wait_for_timeout(200);assert label.inner_text()=='Clique un élément depuis contact test.php',label.inner_text()
    panel.evaluate('u=>window.postMessage({type:"state",state:u},"*")',{**state,'pageName':'Long title '*12,'address':'http://127.0.0.1/'+('long-'*30)+'file.php'})
    remote.locator('#__vwb_root').evaluate('e=>e.style.setProperty("--vwb-panel-width","560px")');panel.wait_for_timeout(200);g=geometry(remote.locator);assert g['family']['w']<=g['width'] and g['scroll']<=g['client']+2,g
    assert not errors,errors
    print('PASS responsive header and remote filename',url,flush=True);browser.close()
finally:
  if server.poll() is None:server.stdin.write('close\n');server.stdin.flush();server.wait(timeout=10)
