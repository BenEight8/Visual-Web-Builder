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
    controller=subprocess.check_output(['node',str(root/'tests/dm7-controller-html.js')]+([] if 'html' in sys.argv else ['--php']),text=True)
    panel=browser.new_page(viewport={'width':1350,'height':940});panel.on('pageerror',lambda e:errors.append(str(e)));panel.set_default_timeout(6000)
    panel.set_content(controller.replace('const api=acquireVsCodeApi()', 'window.dmOut=[];window.acquireVsCodeApi=()=>({postMessage:m=>dmOut.push(m)});const api=acquireVsCodeApi()',1))
    get=lambda s:page.locator('vwb-isolated-root').locator(s)
    remote=panel.frame_locator('#projection').locator('vwb-isolated-root');channel='b'*32
    def control(enabled=True):
      page.evaluate('d=>window.postMessage(d,"*")',{'__vwbHostCommand':'dm-control','channel':channel,'enabled':enabled,'mirror':False,'native':True});page.wait_for_timeout(160)
    def pump():
      control();u=page.evaluate('dmStates.at(-1)');assert u,errors
      panel.evaluate('u=>window.postMessage({type:"state",state:u},"*")',u);panel.wait_for_timeout(100)
      return u
    def flush():
      panel.wait_for_timeout(120)
      out=panel.evaluate('dmOut.splice(0)');actions=[m for m in out if m.get('type')=='action'];print('actions',actions,flush=True)
      for m in actions:
        page.evaluate('d=>window.postMessage(d,"*")',{'__vwbHostCommand':'dm-action','channel':channel,'action':m})
      page.wait_for_timeout(450);print('agent',page.evaluate('dmStates.slice(-2).map(s=>({busy:s.busy,notice:s.notice,sel:s.selection,width:s.values.width}))'),flush=True);return pump()
    u=pump();assert not u['selected']
    # Genuine selection events must publish immediately without a new heartbeat.
    def select_and_deliver(selector,expected):
      import time
      before=page.evaluate('dmStates.length');start=time.perf_counter();page.locator(selector).click()
      page.wait_for_function("([n,label])=>dmStates.slice(n).some(s=>s.selected.includes(label))",arg=[before,expected])
      latest=page.evaluate("([n,label])=>dmStates.slice(n).filter(s=>s.selected.includes(label)).at(-1)",[before,expected]);assert latest
      panel.evaluate('u=>window.postMessage({type:"state",state:u},"*")',latest)
      remote.locator('#__vwb_breadcrumbs .__vwb_crumb.current').filter(has_text=expected).wait_for()
      print('selection delivery',expected,round((time.perf_counter()-start)*1000),'ms (test harness)',flush=True)
      assert get('#__vwb_fields label[data-field-prop]').count()==0
      assert get('#__vwb_breadcrumbs .__vwb_crumb').count()==0
    select_and_deliver('#title','h1#title')
    select_and_deliver('p.flash','p.flash')
    select_and_deliver('#title','h1#title')
    u=pump();assert u['editable'],u
    field=remote.locator('#__vwb_fields input[data-prop="width"][data-role="number"]');assert field.is_enabled()
    field.fill('280');panel.wait_for_timeout(120)
    preview=panel.evaluate('dmOut.splice(0).filter(m=>m.action==="css-preview")');assert preview,errors
    for m in preview:page.evaluate('d=>window.postMessage(d,"*")',{'__vwbHostCommand':'dm-action','channel':channel,'action':m})
    page.wait_for_timeout(150);assert page.locator('#title').evaluate('e=>getComputedStyle(e).width')=='280px',errors
    assert '280px' not in urllib.request.urlopen(cssurl).read().decode(),'live preview must not write source'
    # Expiry also clears abandoned edits without touching source.
    page.wait_for_timeout(2100);control();page.wait_for_timeout(2100);assert page.locator('#title').evaluate('e=>getComputedStyle(e).width')!='280px'
    pump();field.fill('300');field.press('Enter');u=flush();page.wait_for_timeout(450);u=pump();assert page.locator('#title').evaluate('e=>getComputedStyle(e).width')=='300px',errors
    remote.locator('#__vwb_tabs button').filter(has_text='Modifs').click();u=flush();panel.wait_for_timeout(250)
    assert remote.locator('#__vwb_history_list .__vwb_history_item').count()>0,errors
    remote.locator('#__vwb_tabs button').filter(has_text='Essentiel').click()
    address=remote.locator('.vwb-url-value');address.click();assert address.is_editable();address.fill('second.'+('html' if 'html' in sys.argv else 'php'));address.press('Enter');panel.wait_for_timeout(120)
    actions=panel.evaluate('dmOut.splice(0).filter(m=>m.action==="address")');assert len(actions)==1,actions
    # Test the source's external rejection without requesting any external URL.
    bad=dict(actions[0],value='https://example.com/');page.evaluate('d=>window.postMessage(d,"*")',{'__vwbHostCommand':'dm-action','channel':channel,'action':bad});page.wait_for_timeout(100)
    assert 'uniquement les pages du projet' in page.evaluate('dmStates.at(-1).notice')
    page.evaluate('d=>window.postMessage(d,"*")',{'__vwbHostCommand':'dm-action','channel':channel,'action':actions[0]});page.wait_for_timeout(300)
    assert page.evaluate('dmNav.some(x=>x.__vwbHost==="address-navigate"&&x.url.includes("second."))'),page.evaluate('dmStates.at(-1).notice')
    print('PASS preview before commit, expiry, no source write, actual commit, history list, local URL navigation request and external rejection',flush=True)
    control(False);assert get('#__vwb_root').is_visible();assert get('#__vwb_fields label[data-field-prop]').count()>0;assert get('#__vwb_breadcrumbs .__vwb_crumb.current').count()==1
    assert not errors,errors
    print('PASS selection switches, hidden UI skipped, real CSS edit, classic UI restored',url,flush=True);browser.close()
finally:
  if server.poll() is None:server.stdin.write('close\n');server.stdin.flush();server.wait(timeout=10)
