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
    page.locator('#short').click();page.wait_for_timeout(200)
    control(True);state=page.evaluate('dmStates.at(-1)');assert state and state['selected'],state
    panel.evaluate('u=>window.postMessage({type:"state",state:u},"*")',state);panel.wait_for_timeout(220);control(False)
    for name,pg,loc in [('classic',page,get),('DM V3',panel,remote.locator)]:
      rootloc=loc('#__vwb_root');trail=loc('#__vwb_breadcrumbs');trail.locator('.current').wait_for();assert trail.locator('#__vwb_child_toggle').count()==1
      def geometry():
        return rootloc.evaluate("""r=>{const sh=r.getRootNode(),by=id=>sh.getElementById('__vwb_'+id),top=by('top'),b=by('brand'),f=by('family_row'),a=by('actions'),t=by('breadcrumbs'),d=by('dom_search'),rect=e=>{let b=e.getBoundingClientRect();return {x:b.x,y:b.y,w:b.width,h:b.height,right:b.right,bottom:b.bottom}},cs=e=>getComputedStyle(e),px=v=>parseFloat(v)||0,tw=[...t.children].reduce((n,e)=>n+rect(e).w+px(cs(e).marginLeft)+px(cs(e).marginRight),0)+px(cs(t).columnGap)*Math.max(0,t.children.length-1)+px(cs(t).paddingLeft)+px(cs(t).paddingRight),need=rect(b).w+rect(a).w+rect(d).w+px(cs(f).columnGap)+tw+2*px(cs(top).columnGap)+px(cs(top).paddingLeft)+px(cs(top).paddingRight)+(r.offsetWidth-top.clientWidth);return {width:r.offsetWidth,need,wrap:r.classList.contains('__vwb_header_wrap'),stack:r.classList.contains('__vwb_header_stack'),brand:rect(b),family:rect(f),dom:rect(d),trail:rect(t),actions:rect(a),child:rect(by('child_toggle')),scroll:a.scrollWidth,client:a.clientWidth}}""")
      def width(w):
        rootloc.evaluate('(e,w)=>e.style.setProperty("--vwb-panel-width",w+"px")',w);pg.wait_for_timeout(180);return geometry()
      for collapsed in (False,True):
        if collapsed:loc('#__vwb_collapse').click();pg.wait_for_timeout(350)
        g=width(1300);assert not g['wrap'],(name,g);threshold=__import__('math').ceil(g['need']);print(name,'collapsed',collapsed,'measured threshold',threshold,flush=True)
        for delta in (30,12,4,2,-14,-30,4,2):
          g=width(threshold+delta);print(name,delta,g['width'],g['wrap'],flush=True)
          assert g['wrap']==(delta<0),(name,delta,g)
          if delta>=0:
            assert g['family']['x']>=g['brand']['right']-1 and g['family']['right']<=g['actions']['x']+1,(name,delta,g)
            assert g['child']['right']<=g['trail']['right']+1,(name,delta,g)
            assert abs(g['dom']['y']+g['dom']['h']/2-g['actions']['y']-g['actions']['h']/2)<2,(name,delta,g)
          assert g['scroll']<=g['client']+2,(name,delta,g)
        g=width(560);assert g['wrap'] and g['scroll']<=g['client']+2,(name,g)
        g=width(1300);assert not g['wrap'],(name,g)
    assert not errors,errors
    print('PASS short selected family, child button, exact threshold, expand/collapse, classic and DM V3',url,flush=True);browser.close()
finally:
  if server.poll() is None:server.stdin.write('close\n');server.stdin.flush();server.wait(timeout=10)
