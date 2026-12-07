"""Public 1.1.3: responsive header, 560 px minimum, remote filename (HTML/PHP, simulated VS Code relay)."""
from pathlib import Path
import subprocess,urllib.request,urllib.error,json,re,sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
server=subprocess.Popen(['node',str(root/'tests/dm1-browser-server.js'),'--family-short']+(['--html'] if 'html' in sys.argv else []),stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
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
    control(True);page.wait_for_function('dmStates.length>0');empty=page.evaluate('dmStates.at(-1)');assert not empty['selected'];control(False)
    page.locator('#short').click();page.wait_for_timeout(200)
    control(True);page.wait_for_function('dmStates.at(-1)?.selected');selected=page.evaluate('dmStates.at(-1)');assert selected['selected'];control(False)
    def deliver(state):
      panel.evaluate('u=>window.postMessage({type:"state",state:u},"*")',state);panel.wait_for_timeout(120)
    deliver(selected)
    for name,pg,loc in [('classic',page,get),('DM V3',panel,remote.locator)]:
      def geom():
        return loc('#__vwb_root').evaluate("""r=>{const sh=r.getRootNode(),by=id=>sh.getElementById('__vwb_'+id),rect=e=>{const q=e.getBoundingClientRect();return [q.x,q.y,q.width,q.height]};return {root:rect(r),top:rect(by('top')),brand:rect(by('brand')),actions:rect(by('actions')),family:rect(by('family_row')),trail:rect(by('breadcrumbs')),stack:r.classList.contains('__vwb_header_stack'),wrap:r.classList.contains('__vwb_header_wrap')}}""")
      def choose(on):
        if name=='classic':
          if on:page.locator('#short').click()
          else:page.keyboard.press('Escape')
          page.wait_for_timeout(140)
        else:deliver(selected if on else empty)
        assert (loc('#__vwb_breadcrumbs .current').count()>0)==on
      for collapsed in (False,True):
        if collapsed:loc('#__vwb_collapse').click();pg.wait_for_timeout(350)
        for w in (560,650,1300):
          loc('#__vwb_root').evaluate('(e,w)=>e.style.setProperty("--vwb-panel-width",w+"px")',w);pg.wait_for_timeout(160)
          choose(False);a=geom();choose(True);b=geom();choose(False);c=geom()
          assert a['wrap']==b['wrap'] and a['stack']==b['stack'],(name,w,a,b)
          for key in ('root','top','brand','actions','family'):
            assert max(abs(x-y) for x,y in zip(a[key],b[key]))<.6,(name,w,collapsed,key,a,b)
            assert max(abs(x-y) for x,y in zip(a[key],c[key]))<.6,(name,w,collapsed,key,a,c)
          print('PASS',name,w,'collapsed',collapsed,'header',a['top'],'family',a['family'],flush=True)
    assert not errors,errors
    browser.close()
finally:
  if server.poll() is None:server.stdin.write('close\n');server.stdin.flush();server.wait(timeout=10)
