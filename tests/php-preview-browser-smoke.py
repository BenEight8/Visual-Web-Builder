"""Chromium offline harness: real PHP/HTTP responses and CSSOM, simulated VS Code API and stylesheet transport."""
from pathlib import Path
import subprocess,urllib.request,urllib.error,json,re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
server=subprocess.Popen(['node',str(root/'tests/php-preview-browser-server.js')],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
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
    setup='''<script>window.testTitles=[];addEventListener('message',e=>{if(e.data?.__vwbHost==='page-title')testTitles.push(e.data)});const store=()=>({getItem:k=>null,setItem(){},removeItem(){}});Object.defineProperty(window,"localStorage",{value:store(),configurable:true});Object.defineProperty(window,"sessionStorage",{value:store(),configurable:true});window.fetch=async(target,opts={})=>{const r=await gateway(target,opts);return new Response(r.body,{status:r.status});};window.EventSource=class{constructor(){window.testStream=this;this.handlers={}}addEventListener(k,v){this.handlers[k]=v}close(){}};function setTestSheet(){Object.defineProperty(document.querySelector('#test-author-css').sheet,'href',{value:CSSURL,configurable:true})}setTestSheet();</script>'''.replace('CSSURL',json.dumps(cssurl))
    html=html.replace('</head>',setup+'</head>',1)
    html=html.replace('  let vwbPollingFallback=false;', '  window.testGesture=(active)=>{STATE.dragging=active;};window.testVersion=(data)=>processPreviewVersion(data);let vwbPollingFallback=false;');
    page.set_content(html);page.wait_for_timeout(700)
    get=lambda s:page.locator('vwb-isolated-root').locator(s)
    assert get('#__vwb_toggle').inner_text()=='Édition ON',errors
    page.wait_for_function("testTitles.some(d=>d.title==='PHP test' && typeof d.url==='string')")
    page.evaluate("document.title='The dashboard'");page.wait_for_function("testTitles.some(d=>d.title==='The dashboard')")
    page.evaluate("document.title='PHP test'")
    assert page.locator('.item').count()==3
    assert get('#__vwb_reveal').is_disabled()
    assert get('#__vwb_toggle').evaluate('(e)=>e.scrollWidth<=e.clientWidth')
    assert page.locator('#title').evaluate('(e)=>getComputedStyle(e).color')=='rgb(20, 30, 40)'
    page.locator('#title').click();page.wait_for_timeout(150)
    assert 'h1' in get('#__vwb_breadcrumbs').inner_text()
    assert not get('#__vwb_php_css_editor').count() and not get('#__vwb_fields .__vwb_read_mode').count()
    get('button[data-tab=Essentiel]').evaluate('(e)=>e.click()');color=get('label[data-field-prop=color] input[data-role=value]');page.wait_for_function("!document.querySelector('vwb-isolated-root').shadowRoot.querySelector('label[data-field-prop=color] input[data-role=value]').disabled");color.fill('red');color.dispatch_event('change')
    page.wait_for_function("getComputedStyle(document.querySelector('#title')).color==='rgb(255, 0, 0)'",timeout=7000)
    assert re.search(r'color:\s*red',urllib.request.urlopen(cssurl).read().decode())
    get('#__vwb_undo').click();page.wait_for_function("getComputedStyle(document.querySelector('#title')).color==='rgb(20, 30, 40)'",timeout=7000)
    get('#__vwb_redo').click();page.wait_for_function("getComputedStyle(document.querySelector('#title')).color==='rgb(255, 0, 0)'",timeout=7000)
    page.locator('.item').nth(1).click();get('button[data-tab=Essentiel]').evaluate('(e)=>e.click()');field=get('label[data-field-prop=width] input[data-role=number]');page.wait_for_function("!document.querySelector('vwb-isolated-root').shadowRoot.querySelector('label[data-field-prop=width] input[data-role=number]').disabled");field.fill('240');field.dispatch_event('change')
    page.wait_for_function("Array.from(document.querySelectorAll('.item')).every(e=>getComputedStyle(e).width==='240px')",timeout=7000)
    assert get('#__vwb_box .h[data-corner=br]').is_hidden()
    get('#__vwb_tabs').get_by_text('HTML',exact=True).click();assert get('#__vwb_fields input:enabled').count()==0
    get('#__vwb_tabs').get_by_text('Modifs',exact=True).click();get('#__vwb_history_list').wait_for();assert 'width' in get('#__vwb_history_list').inner_text()
    get('#__vwb_toggle').click();assert get('#__vwb_toggle').inner_text()=='Édition OFF';assert get('#__vwb_undo').is_disabled();assert get('#__vwb_reveal').is_disabled();assert get('#__vwb_tabs').is_visible();assert get('#__vwb_pseudo').is_visible();assert get('#__vwb_media').is_visible();get('#__vwb_tabs').get_by_text('Essentiel',exact=True).click();assert get('.__vwb_read_hero h3').inner_text()=='Mode lecture'
    get('#__vwb_toggle').click();assert get('#__vwb_toggle').inner_text()=='Édition ON'
    # A CSS save while dragging must be delivered after release, not lost.
    page.evaluate('testGesture(true)');server.stdin.write('save-css\n');server.stdin.flush();assert server.stdout.readline().strip()=='saved-css'
    data=json.load(urllib.request.urlopen(base+'/__vwb/version'));page.evaluate('(data)=>testVersion(data)',data);page.wait_for_timeout(250)
    assert page.locator('#title').evaluate('(e)=>getComputedStyle(e).color')=='rgb(255, 0, 0)'
    page.evaluate('testGesture(false)');page.wait_for_function("getComputedStyle(document.querySelector('#title')).color==='rgb(8, 9, 10)'")
    # The latest SSE event may be CSS even though a PHP include was saved too.
    # Preserve the PHP revision separately and queue the actual page reload.
    page.evaluate("window.testReloads=[];addEventListener('message',e=>{if(e.data?.__vwbHost==='seamless-reload')testReloads.push(e.data)})");page.evaluate('testGesture(true)')
    server.stdin.write('save\n');server.stdin.flush();assert server.stdout.readline().strip()=='saved'
    server.stdin.write('save-css\n');server.stdin.flush();assert server.stdout.readline().strip()=='saved-css'
    data=json.load(urllib.request.urlopen(base+'/__vwb/version'));assert data['liveChange']['kind']=='style' and data['phpPageRevision']==1
    page.evaluate('(data)=>testVersion(data)',data);page.wait_for_timeout(300);assert page.evaluate('testReloads.length')==0
    page.evaluate('testGesture(false)');page.wait_for_function('testReloads.length===1')
    assert 'Après sauvegarde' in urllib.request.urlopen(url).read().decode()
    assert not errors,errors
    browser.close()
  print('PASS PHP browser CSS changes, grouped generated elements, undo/redo, protected HTML, history and modes (offline transport harness)')
finally:
  if server.poll() is None:
    server.stdin.write('close\n');server.stdin.flush();server.wait(timeout=10)
