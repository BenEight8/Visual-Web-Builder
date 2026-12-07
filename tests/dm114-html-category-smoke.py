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
    u=pump();assert not u['selected']
    remote.locator('button[data-tab="HTML"]').click()
    remote.locator('#__vwb_html_pick_body').wait_for()
    page.locator('#title').click();u=pump();assert u['html']['tag']=='h1',u.get('html')
    field=remote.locator('input[data-html="id"]');field.wait_for();assert field.input_value()=='title'
    title=remote.locator('input[data-html="title"]');text=remote.locator('textarea[data-html="text"]')
    if 'html' not in sys.argv:
      assert field.is_disabled() and text.is_disabled() and remote.locator('#__vwb_dup').is_disabled()
      assert text.input_value()=='Bonjour PHP',text.input_value()
      print('PASS PHP HTML inspector, real tag attributes and protected source',flush=True)
    else:
      assert field.is_enabled() and text.is_enabled(),u['html']
      title.fill('titre modifié');title.press('Tab');u=flush();assert page.locator('#title').get_attribute('title')=='titre modifié',u
      text=remote.locator('textarea[data-html="text"]');text.fill('Nouveau texte');text.press('Tab');u=flush();assert page.locator('#title').inner_text()=='Nouveau texte',u
      cls=remote.locator('input[data-html="class"]');cls.fill('alpha beta');cls.press('Tab');u=flush();assert 'alpha beta' in page.locator('#title').get_attribute('class'),u
      assert next(a['value'] for a in u['html']['attrs'] if a['name']=='class')=='alpha beta',u['html']
      remote.locator('#__vwb_attr_name').fill('data-note');remote.locator('#__vwb_attr_value').fill('hello');remote.locator('#__vwb_attr_set').click();u=flush();assert page.locator('#title').get_attribute('data-note')=='hello',u
      remote.locator('#__vwb_attr_name').fill('data-note');remote.locator('#__vwb_attr_del').click();u=flush();assert page.locator('#title').get_attribute('data-note') is None,u
      remote.locator('#__vwb_del').click();remote.locator('#__vwb_confirm [data-action="cancel"]').click() if remote.locator('#__vwb_confirm [data-action="cancel"]').count() else remote.locator('[data-action="cancel"]:visible').click();u=flush();assert page.locator('#title').count()==1
      # Boolean toggles, rename, duplicate, delete and undo persistence.
      checkbox=remote.locator('.__vwb_bool').filter(has_text='itemscope').locator('input');checkbox.check();u=flush();assert page.locator('#title').get_attribute('itemscope') is not None
      checkbox=remote.locator('.__vwb_bool').filter(has_text='itemscope').locator('input');checkbox.uncheck();u=flush();assert page.locator('#title').get_attribute('itemscope') is None
      tag=remote.locator('label:has(input[data-html="tag"]) select');tag.select_option('h2');u=flush();assert page.locator('h2#title').count()==1,u.get('notice')
      # Structural operations may rebuild the selection and reindex IDs.
      page.locator('h2#title').click();u=pump();remote.locator('#__vwb_dup').click();u=flush();assert page.locator('main > h2').count()==2,(page.locator('main').inner_html(),u.get('notice'))
      page.locator('main > h2').last.click();u=pump();remote.locator('#__vwb_del').click();remote.locator('#__vwb_confirm [data-action="confirm"]').click() if remote.locator('#__vwb_confirm [data-action="confirm"]').count() else remote.locator('[data-action="confirm"]:visible').click();u=flush();assert page.locator('main > h2').count()==1,(page.locator('main').inner_html(),u.get('notice'))
      source=urllib.request.urlopen(url).read().decode();assert '<h2' in source and 'Nouveau texte' in source and 'titre modifié' in source
      print('PASS HTML real source actions: attributes, text, class, boolean, rename, duplicate, confirmed delete, cancel delete',flush=True)
    assert not errors,errors
    browser.close()
finally:
  if server.poll() is None:server.stdin.write('close\n');server.stdin.flush();server.wait(timeout=10)
