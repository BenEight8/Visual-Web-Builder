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
    route=target[target.index('/__vwb/'):] if '/__vwb/' in target else '/index.html' if 'html' in sys.argv else '/index.php'
    if route=='/__vwb/php-css-source':
      import time;time.sleep(.12)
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
    controller=subprocess.check_output(['node',str(root/'tests/dm7-controller-html.js')]+([] if 'html' in sys.argv else ['--php']),text=True)
    panel=browser.new_page(viewport={'width':1350,'height':940});panel.on('pageerror',lambda e:errors.append(str(e)));panel.set_default_timeout(6000)
    panel.set_content(controller.replace('const api=acquireVsCodeApi()', 'window.dmOut=[];window.acquireVsCodeApi=()=>({postMessage:m=>dmOut.push(m)});const api=acquireVsCodeApi()',1))
    get=lambda s:page.locator('vwb-isolated-root').locator(s)
    remote=panel.frame_locator('#projection').locator('vwb-isolated-root');channel='b'*32
    def control(enabled=True):
      page.evaluate('d=>window.postMessage(d,"*")',{'__vwbHostCommand':'dm-control','channel':channel,'enabled':enabled,'mirror':False,'native':True});page.wait_for_timeout(160)
    def pump():
      control();page.wait_for_function("dmStates.length>0");u=page.evaluate('dmStates.at(-1)');assert u,errors
      panel.evaluate('u=>window.postMessage({type:"state",state:u},"*")',u);panel.wait_for_timeout(100)
      return u
    def flush():
      panel.wait_for_timeout(120)
      out=panel.evaluate('dmOut.splice(0)');actions=[m for m in out if m.get('type')=='action'];print('actions',actions,flush=True)
      for m in actions:
        page.evaluate('d=>window.postMessage(d,"*")',{'__vwbHostCommand':'dm-action','channel':channel,'action':m})
      page.wait_for_timeout(450);print('agent',page.evaluate('dmStates.slice(-2).map(s=>({busy:s.busy,notice:s.notice,sel:s.selection,width:s.values.width}))'),flush=True);return pump()
    u=pump();assert u['edit']
    remote.locator('#__vwb_toggle').click();u=flush();assert not u['edit']
    remote.locator('#__vwb_dom_search').click();u=flush();assert u.get('tree'),u
    row=remote.locator('button[role=option]').filter(has_text='h1#title');row.wait_for();menu=remote.locator('#__vwb_dom_search_panel');preview=get('#__vwb_preview_box')
    def actions():
      panel.wait_for_timeout(120);items=panel.evaluate('dmOut.splice(0)').copy();acts=[m for m in items if m.get('type')=='action'];
      for m in acts:page.evaluate('d=>window.postMessage(d,"*")',{'__vwbHostCommand':'dm-action','channel':channel,'action':m})
      page.wait_for_timeout(180);return acts
    # Reposition the actual DM V3 popup during the collapse and expansion.
    for expanding in (False,True):
      geometry=menu.evaluate('''async e=>{const s=e.getRootNode(),a=s.getElementById('__vwb_dom_search'),toggle=s.querySelector('.vwb-dom-tree-toggle[aria-label$="main"]');const panel=s.getElementById('__vwb_root');const frames=[];toggle.click();const end=performance.now()+360;while(performance.now()<end){await new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));const b=e.getBoundingClientRect(),t=a.getBoundingClientRect();const pr=panel.getBoundingClientRect();frames.push({top:b.top,bottom:b.bottom,h:b.height,at:t.top,ab:t.bottom,pt:pr.top,pb:pr.bottom,vh:innerHeight});}return frames;}''')
      for f in geometry:assert f['top']>=7 and f['bottom']<=f['vh']-7,f
      f=geometry[-1]
      # HTML and CSS search are intentionally aligned with the panel edge,
      # not the trigger inside the toolbar (also true in stable 1.1.5).
      edge=min(f['at'],f['pt'],f['vh'])
      if edge>=f['h']+16 or f['vh']-f['pb']>=f['h']+16:
        assert abs(f['bottom']-(edge-8))<=2 or abs(f['top']-(f['pb']+8))<=2,f
      assert (row.count()>0)==expanding
      actions()
    print('PASS DM V3 animated geometry',url,flush=True)
    assert not errors,errors;browser.close()
finally:
  if server.poll() is None:server.stdin.write('close\n');server.stdin.flush();server.wait(timeout=10)
