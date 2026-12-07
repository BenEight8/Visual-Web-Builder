"""DM V3 launch button: local HTML/PHP, responsive layout, mouse and keyboard, simulated detach/reattach."""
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
    button=get('#__vwb_dm_start')
    assert button.is_visible() and button.is_enabled()
    assert button.locator('svg').is_visible()
    assert button.evaluate('e=>e.previousElementSibling.id')=='__vwb_reveal'
    assert button.evaluate('e=>e.nextElementSibling.id')=='__vwb_toggle'
    name=page.title();assert button.get_attribute('aria-label')=='Détacher VWB de '+name
    control(True);state=page.evaluate('dmStates.at(-1)');assert state['pageName']==name
    panel.evaluate('u=>window.postMessage({type:"state",state:u},"*")',state);panel.wait_for_timeout(150);control(False)
    off=remote.locator('#__vwb_dm_start');assert off.is_visible() and off.is_enabled();assert off.get_attribute('aria-label')=='Rattacher VWB à '+name;assert off.locator('svg').inner_html()!=button.locator('svg').inner_html();assert off.evaluate('e=>e.previousElementSibling.id')=='__vwb_reveal'
    off.hover();panel.wait_for_timeout(300);assert remote.locator('#__vwb_action_tip').inner_text()=='Rattacher VWB à '+name
    page.evaluate('document.title="MiniSite — Contact"');page.wait_for_timeout(100)
    assert button.get_attribute('aria-label')=='Détacher VWB de MiniSite — Contact'
    control(True);state=page.evaluate('dmStates.at(-1)');assert state['pageName']=='MiniSite — Contact'
    panel.evaluate('u=>window.postMessage({type:"state",state:u},"*")',state);panel.wait_for_timeout(150)
    assert off.get_attribute('aria-label')=='Rattacher VWB à MiniSite — Contact'
    assert remote.locator('#__vwb_action_tip').inner_text()=='Rattacher VWB à MiniSite — Contact'
    page.evaluate('document.title=""');page.wait_for_timeout(100)
    state=page.evaluate('dmStates.at(-1)');assert state['pageName']==url.rsplit('/',1)[-1],state['pageName']
    panel.evaluate('u=>window.postMessage({type:"state",state:u},"*")',state);panel.wait_for_timeout(150)
    assert off.get_attribute('aria-label')=='Rattacher VWB à '+state['pageName']
    page.evaluate('name=>document.title=name',name);page.wait_for_timeout(100);control(False)
    off.click();panel.wait_for_timeout(150);assert panel.evaluate('dmOut.filter(m=>m.type==="close").length')==1
    off.focus();panel.keyboard.press('Enter');panel.wait_for_timeout(150);assert panel.evaluate('dmOut.filter(m=>m.type==="close").length')==2
    off.evaluate('e=>e.click()');panel.wait_for_timeout(120);assert panel.evaluate('dmOut.filter(m=>m.type==="close").length')==2
    button.hover();page.wait_for_timeout(300)
    assert get('#__vwb_action_tip').inner_text()=='Détacher VWB de '+name
    button.click();page.wait_for_timeout(150);assert page.evaluate('dmStarts.length')==1
    button.focus();page.keyboard.press('Enter');page.wait_for_timeout(120);assert page.evaluate('dmStarts.length')==2
    page.keyboard.press('Space');page.wait_for_timeout(120);assert page.evaluate('dmStarts.length')==3
    button.evaluate('e=>e.click()');page.wait_for_timeout(120);assert page.evaluate('dmStarts.length')==3
    page.set_viewport_size({'width':650,'height':750});page.wait_for_timeout(400)
    assert button.is_visible();button.click();page.wait_for_timeout(120);assert page.evaluate('dmStarts.length')==4
    control(True);assert not button.is_visible();control(False);assert button.is_visible()
    button.click();page.wait_for_timeout(120);assert page.evaluate('dmStarts.length')==5
    assert not errors,errors
    print('PASS DM toggle SVG, tooltip, mouse, keyboard, synthetic click guard, narrow layout, detach/reattach',url,flush=True)
    browser.close()
finally:
  if server.poll() is None:server.stdin.write('close\n');server.stdin.flush();server.wait(timeout=10)
