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
    page.set_content(html);page.wait_for_timeout(700)
    get=lambda s:page.locator('vwb-isolated-root').locator(s)
    assert get('#__vwb_toggle').inner_text()=='Édition ON',errors
    page.wait_for_function("testTitles.some(d=>d.title==='PHP test' && typeof d.url==='string')")
    page.evaluate("document.title='The dashboard'");page.wait_for_function("testTitles.some(d=>d.title==='The dashboard')")
    page.evaluate("document.title='PHP test'")
    page.locator('#title').click()
    page.wait_for_function("!document.querySelector('vwb-isolated-root').shadowRoot.querySelector('label[data-field-prop=width] input[data-role=number]').disabled")
    field=get('label[data-field-prop=width] input[data-role=number]');field.fill('300');field.dispatch_event('change');page.wait_for_function("getComputedStyle(document.querySelector('#title')).width==='300px'")
    page.wait_for_timeout(400)
    assert 'width: 300px' in urllib.request.urlopen(cssurl).read().decode()
    handle=get('#__vwb_box .h[data-corner=br]');handle.wait_for(state='visible');b=handle.bounding_box();print('handle',b)
    x=b['x']+b['width']/2;y=b['y']+b['height']/2
    page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+40,y+20,steps=5);page.mouse.up()
    page.wait_for_function("getComputedStyle(document.querySelector('#title')).width==='340px'",timeout=7000)
    page.wait_for_timeout(400);css=urllib.request.urlopen(cssurl).read().decode();assert '340px' in css,css
    r=page.locator('#title').bounding_box();x=r['x']+40;y=r['y']+10
    page.keyboard.down('Alt');page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+22,y+18,steps=5);page.mouse.up();page.keyboard.up('Alt')
    page.wait_for_function("getComputedStyle(document.querySelector('#title')).left==='22px'",timeout=7000);page.wait_for_timeout(400)
    css=urllib.request.urlopen(cssurl).read().decode();assert 'left: 22px' in css,css
    for _ in range(3):
      get('#__vwb_undo').click();page.wait_for_function("getComputedStyle(document.querySelector('#title')).left==='auto'");page.wait_for_timeout(250)
      assert 'left: 22px' not in urllib.request.urlopen(cssurl).read().decode()
      get('#__vwb_redo').click();page.wait_for_function("getComputedStyle(document.querySelector('#title')).left==='22px'");page.wait_for_timeout(250)
      assert 'left: 22px' in urllib.request.urlopen(cssurl).read().decode()
    get('#__vwb_undo').click();page.wait_for_function("getComputedStyle(document.querySelector('#title')).left==='auto'");page.wait_for_timeout(250)
    page.locator('.item').nth(1).click();page.wait_for_timeout(350);assert get('#__vwb_box .h[data-corner=br]').is_hidden()
    # Duplicate CSS rules: latest verified occurrence is selected automatically.
    page.locator('.flash').click();page.wait_for_function("!document.querySelector('vwb-isolated-root').shadowRoot.querySelector('#__vwb_reveal').disabled")
    assert get('#__vwb_php_css_editor').count()==0
    get('button[data-tab=Essentiel]').evaluate('(e)=>e.click()');color=get('label[data-field-prop=color] input[data-role=value]');page.wait_for_function("!document.querySelector('vwb-isolated-root').shadowRoot.querySelector('label[data-field-prop=color] input[data-role=value]').disabled");color.fill('green');color.dispatch_event('change');page.wait_for_function("getComputedStyle(document.querySelector('.flash')).color==='rgb(0, 128, 0)'")
    assert '.flash{color:red} .flash{color:green}' in urllib.request.urlopen(cssurl).read().decode()
    get('#__vwb_reveal').click();page.wait_for_timeout(150)
    get('button[data-tab=Essentiel]').evaluate('(e)=>e.click()')
    # Genuine empty canvas in PHP opens general menu and does not select body.
    page.mouse.click(1000,300,button='right');menu=get('#__vwb_page_menu');page.wait_for_timeout(150);assert 'Aucun élément sélectionné' in menu.inner_text(),menu.inner_text();assert 'Désactiver l’inspection PHP' in menu.inner_text();page.keyboard.press('Escape')
    page.locator('.flash').hover();page.wait_for_timeout(400);assert get('#__vwb_hover_info').is_visible();page.evaluate("window.dispatchEvent(new Event('blur'))");page.wait_for_timeout(150);assert get('#__vwb_hover_info').is_hidden();assert get('#__vwb_hover_box').is_hidden();page.evaluate("document.dispatchEvent(new Event('scroll'))");page.wait_for_timeout(100);assert get('#__vwb_hover_box').is_hidden();assert get('#__vwb_box').is_visible()
    # Previously unstyled unique element: create local rule then edit ordinary control.
    page.locator('#link').click();get('#__vwb_php_create_rule').wait_for(state='visible');get('#__vwb_php_create_rule').click();page.wait_for_function("!document.querySelector('vwb-isolated-root').shadowRoot.querySelector('label[data-field-prop=width] input[data-role=number]').disabled")
    assert '#link {' in urllib.request.urlopen(cssurl).read().decode()
    field=get('label[data-field-prop=width] input[data-role=number]');field.fill('160');field.dispatch_event('change');page.wait_for_function("document.querySelector('#test-author-css').textContent.includes('width: 160px')")
    get('#__vwb_toggle').click();assert get('.__vwb_read_hero h3').inner_text()=='Mode lecture';get('#__vwb_read_resume').click();assert get('#__vwb_toggle').inner_text()=='Édition ON'
    assert not errors,errors
    browser.close()
  print('PASS PHP ordinary CSS controls, visual resize, Alt move, undo, shared rule gesture guard (offline transport harness)')
finally:
  if server.poll() is None:
    server.stdin.write('close\n');server.stdin.flush();server.wait(timeout=10)
