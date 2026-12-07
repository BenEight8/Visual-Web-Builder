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
    def check_docks():
      # DEV.11: local bar docking, both corners, mutual exclusion and grip fade.
      zoomDock=remote.locator('#__vwb_zoom_dock');urlDock=remote.locator('#__vwb_url_dock');stage=panel.locator('#stage').bounding_box()
      def move_dock(dock,slot,occupied=None,check_fade=True):
        dock.hover();panel.wait_for_timeout(240);grip=dock.locator('.vwb-dock-move-grip');b=grip.bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2
        panel.mouse.move(x,y);panel.mouse.down();target=remote.locator(f'.__vwb_dock_drop_target[data-side="{slot}"]');panel.wait_for_timeout(80)
        if occupied:assert not remote.locator(f'.__vwb_dock_drop_target[data-side="{occupied}"]').is_visible(),occupied
        assert target.is_visible(),slot
        b=target.bounding_box();panel.mouse.move(b['x']+b['width']/2,b['y']+b['height']/2,steps=24);panel.wait_for_timeout(180)
        if check_fade:
          assert float(grip.evaluate('e=>getComputedStyle(e).opacity'))>.95
          assert not dock.evaluate('e=>e.classList.contains("__vwb_dock_grip_fade")')
        panel.mouse.up()
        if check_fade:
          assert dock.evaluate('e=>e.classList.contains("__vwb_dock_grip_fade")')
          panel.wait_for_timeout(165);assert float(grip.evaluate('e=>getComputedStyle(e).opacity'))<.2
        panel.wait_for_timeout(450);after=dock.bounding_box()
        assert abs(after['x']-b['x'])<3 and abs(after['y']-b['y'])<3,(slot,after,b)
        dock.hover();panel.wait_for_timeout(200);assert float(grip.evaluate('e=>getComputedStyle(e).opacity'))>.95
        gb=grip.bounding_box();panel.mouse.move(680,350);panel.wait_for_timeout(200);ga=grip.bounding_box()
        assert abs(gb['y']-ga['y'])<.5 and abs(gb['x']-ga['x'])<.5,(gb,ga)
        assert float(grip.evaluate('e=>getComputedStyle(e).opacity'))<.05
        return after
      z0=zoomDock.bounding_box();a0=urlDock.bounding_box()
      z=move_dock(zoomDock,'top-left');a=move_dock(urlDock,'top-right','top-left');assert z['x']+z['width']<a['x']
      # An occupied destination cannot be selected with keyboard either.
      urlDock.locator('.vwb-dock-move-grip').press('ArrowLeft');panel.wait_for_timeout(350);assert abs(urlDock.bounding_box()['x']-a['x'])<2
      # Keyboard focus intentionally keeps the handle visible; clear it before mouse-only checks.
      urlDock.locator('.vwb-dock-move-grip').evaluate('e=>e.blur()')
      move_dock(zoomDock,'bottom','top-right');move_dock(urlDock,'bottom');move_dock(urlDock,'top-left');move_dock(zoomDock,'top-right','top-left');move_dock(zoomDock,'bottom','top-left');move_dock(urlDock,'bottom')
      assert abs(zoomDock.bounding_box()['y']-z0['y'])<3 and abs(urlDock.bounding_box()['y']-a0['y'])<3
      print('PASS both bars: all 3 placements, exclusive corner, hidden occupied targets, fade down, return default',flush=True)
    u=pump();assert remote.locator('#__vwb_root').is_visible(),errors
    assert get('#__vwb_root').evaluate('e=>getComputedStyle(e).visibility')=='hidden'
    assert remote.locator('#__vwb_tabs button').count()==get('#__vwb_tabs button').count()
    assert page.evaluate('dmUis.length')==0
    assert panel.locator('#dmshow').count()==0
    if '--docks-only' in sys.argv:
      check_docks();assert not errors,errors;browser.close();sys.exit(0)
    # No selected element: address and zoom work immediately after attaching.
    assert not u['selected'],u['selected']
    assert u['address']==url or u['address'].startswith('file:'),u['address']
    assert remote.locator('#__vwb_url_dock input').first.input_value()==u['address']
    assert remote.locator('#__vwb_nav_back').is_disabled() and remote.locator('#__vwb_nav_forward').is_disabled()
    panel.evaluate('dmOut.splice(0)')
    remote.locator('#__vwb_zoom_dock [data-zoom=plus]').click();u=flush();assert u['zoom']>100 and not u['selected']
    print('PASS initial URL and zoom without selection',u['address'],u['zoom'],flush=True)
    slider=remote.locator('#__vwb_zoom_dock input[type=range]')
    # DEV.10: several inputs in one JS task must coalesce into the latest value.
    panel.evaluate('dmOut.splice(0)')
    slider.evaluate("""async e=>{e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));for(const v of [125,145,175]){e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));}await new Promise(requestAnimationFrame);}""")
    panel.wait_for_function('dmOut.some(m=>m.action==="zoom")')
    burst=panel.evaluate('dmOut.splice(0).filter(m=>m.action==="zoom")');assert len(burst)==1 and burst[0]['value']==175 and burst[0]['intermediate'] is True,burst
    before=page.evaluate('dmStates.length')
    page.evaluate('d=>window.postMessage(d,"*")',{'__vwbHostCommand':'dm-action','channel':channel,'action':burst[0]})
    page.wait_for_function('Math.abs(parseFloat(getComputedStyle(document.body).zoom)-1.75)<.001')
    assert page.evaluate('dmStates.length')==before,'intermediate zoom must not emit full snapshot'
    slider.evaluate("e=>e.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,composed:true}))")
    panel.wait_for_function('dmOut.some(m=>m.action==="zoom"&&m.intermediate===false&&m.value===175)')
    u=flush();assert u['zoom']==175
    print('PASS frame-coalesced zoom, no full snapshot mid-drag, final synchronization',flush=True)
    b=slider.bounding_box();x=b['x'];y=b['y']+b['height']/2
    panel.mouse.move(x+b['width']*.30,y);panel.mouse.down()
    observed=[]
    for frac in (.40,.52,.67,.80):
      panel.mouse.move(x+b['width']*frac,y,steps=5);panel.wait_for_timeout(110)
      desired=int(slider.input_value());u=flush();observed.append((desired,u['zoom']))
      assert slider.is_enabled() and int(slider.input_value())==desired,(desired,u['zoom'])
      panel.evaluate('u=>window.postMessage({type:"state",state:{...u,busy:true}},"*")',u);panel.wait_for_timeout(40);assert slider.is_enabled()
      panel.evaluate('u=>window.postMessage({type:"state",state:u},"*")',u);panel.wait_for_timeout(40)
    panel.mouse.up();u=flush();assert u['zoom']==int(slider.input_value()) and u['zoom']>200,observed
    print('PASS held zoom drag through acknowledgements',observed,flush=True)
    if '--zoom-only' in sys.argv:
      assert not errors,errors;browser.close();sys.exit(0)
    slider.evaluate('e=>{e.value="110";e.dispatchEvent(new Event("input",{bubbles:true}));}');u=flush();assert u['zoom']==110

    panel.evaluate('dmOut.splice(0)')
    # Inspecting the blank local canvas must not create overlays or a model selection.
    panel.mouse.move(70,160);panel.wait_for_timeout(450);panel.mouse.click(70,160);panel.mouse.move(70,160);panel.mouse.down();panel.mouse.move(350,350,steps=10);panel.mouse.up();panel.wait_for_timeout(350)
    assert not remote.locator('#__vwb_hover_info').is_visible() and not remote.locator('#__vwb_hover_box').is_visible() and not remote.locator('#__vwb_marquee').is_visible()
    assert panel.evaluate('dmOut.filter(m=>m.type==="action")')==[]
    print('PASS blank local canvas cannot be inspected or lassoed',flush=True)
    panel.evaluate('dmOut.splice(0)')
    tab=remote.locator('#__vwb_tabs button[data-tab="Position"]');tab.hover();panel.wait_for_timeout(650)
    print('category tip',remote.locator('#__vwb_category_tip').evaluate('e=>({cls:e.className,text:e.textContent,opacity:getComputedStyle(e).opacity})'),flush=True)
    assert remote.locator('#__vwb_category_tip').evaluate('e=>e.classList.contains("show")')
    panel.mouse.move(25,150);panel.wait_for_timeout(550)
    assert not remote.locator('#__vwb_category_tip').evaluate('e=>e.classList.contains("show")')
    tab.click();assert tab.evaluate('e=>e.classList.contains("active")')
    assert not get('#__vwb_tabs button[data-tab="Position"]').evaluate('e=>e.classList.contains("active")')
    remote.locator('#__vwb_search_toggle').click();assert remote.locator('#__vwb_search_panel').evaluate('e=>e.classList.contains("open")')
    remote.locator('#__vwb_search_input').fill('width');assert remote.locator('#__vwb_search_input').input_value()=='width'
    remote.locator('#__vwb_search_toggle').click()
    remote.locator('#__vwb_tabs button[data-tab="Essentiel"]').click()
    # True local gestures, without relay, identical original handlers.
    drawer=remote.locator('#__vwb_drawer');h0=drawer.evaluate('e=>e.getBoundingClientRect().height');grip=remote.locator('#__vwb_resize_handle');b=grip.bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2
    panel.mouse.move(x,y);panel.mouse.down();panel.mouse.move(x,y+70,steps=30);panel.mouse.up();panel.wait_for_timeout(420);h1=drawer.evaluate('e=>e.getBoundingClientRect().height');print('local height',h0,h1,flush=True);assert abs(h1-h0)>35
    collapse=remote.locator('#__vwb_collapse');collapse.click();panel.wait_for_timeout(700);assert remote.locator('#__vwb_root').evaluate('e=>e.classList.contains("collapsed")');collapse.click();panel.wait_for_timeout(700);assert not remote.locator('#__vwb_root').evaluate('e=>e.classList.contains("collapsed")')
    widthGrip=remote.locator('#__vwb_width_grip');b=widthGrip.bounding_box();panel.mouse.move(b['x']+b['width']/2,b['y']+b['height']*.5);panel.wait_for_timeout(300);marker=remote.locator('#__vwb_width_grip span');b=marker.bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2
    w0=remote.locator('#__vwb_root').evaluate('e=>e.getBoundingClientRect().width');panel.mouse.move(x,y);panel.mouse.down();panel.mouse.move(x+90,y,steps=30);panel.mouse.up();panel.wait_for_timeout(400);w1=remote.locator('#__vwb_root').evaluate('e=>e.getBoundingClientRect().width');print('local width',w0,w1,flush=True);assert w1<w0-80
    # Hide and show via native FAB. It must hit the actual stage edges.
    remote.locator('#__vwb_hide').click();panel.wait_for_timeout(750);fab=remote.locator('#__vwb_fab');assert fab.is_visible();b=fab.bounding_box();st=panel.locator('#stage').bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2
    panel.mouse.move(x,y);panel.mouse.down();panel.mouse.move(st['x']+1,st['y']+st['height']-1,steps=20);panel.mouse.up();panel.wait_for_timeout(250);b=fab.bounding_box();print('fab bottom-left',b,st,flush=True);assert b['x']<2 and abs(b['y']+b['height']-st['y']-st['height'])<2
    fab.click();panel.wait_for_timeout(800);assert remote.locator('#__vwb_root').is_visible()
    actions=panel.evaluate('dmOut.splice(0).filter(m=>m.type!=="ready")');print('local interactions messages',actions,flush=True);assert actions==[],actions
    # Data + edits go across only as semantic messages, real preview CSS is mutated.
    # The simulated host has no production 750 ms heartbeat during local-only gestures.
    # Renew the 4500 ms lease before returning to the real preview.
    u=pump();assert get('#__vwb_root').evaluate('e=>getComputedStyle(e).visibility')=='hidden'
    page.locator('#title').click();page.wait_for_timeout(850);u=pump();print('selected',u['selected'],'editable',u['editable'],'properties',len(u['values']),flush=True);assert u['selected'] and u['editable'],(u,errors)
    assert get('#__vwb_fields label[data-field-prop]').count()==0,'hidden inspector must not rebuild';assert get('#__vwb_breadcrumbs .__vwb_crumb').count()==0
    crumbs=remote.locator('#__vwb_breadcrumbs .__vwb_crumb');labels=crumbs.all_text_contents();print('family',labels,flush=True);assert len(labels)>=2 and labels[0]=='body' and any('title' in t for t in labels),labels
    remote.locator('#__vwb_dom_search').click();u=flush();assert u['tree']['rows'] and remote.locator('#__vwb_dom_search_panel').evaluate('e=>e.classList.contains("open")')
    search=remote.locator('#__vwb_dom_search_panel input');search.fill('#title');panel.wait_for_timeout(200)
    results=remote.locator('#__vwb_dom_search_results button[role=option]');assert any('title' in t for t in results.all_text_contents()),results.all_text_contents()
    search.press('ArrowDown');u=flush();assert get('#__vwb_preview_box').is_visible(),errors
    search.press('Enter');u=flush();assert 'title' in u['selected'] and not remote.locator('#__vwb_dom_search_panel').evaluate('e=>e.classList.contains("open")')
    remote.locator('#__vwb_breadcrumbs .__vwb_crumb').first.click();u=flush();assert u['selected'].startswith('<body'),u['selected']
    # Body may have a single child: choose main, then open its genuine child explorer.
    maincrumb=remote.locator('#__vwb_breadcrumbs .__vwb_crumb').filter(has_text='main')
    if maincrumb.count():
      maincrumb.click();u=flush();assert u['selected'].startswith('<main')
      if u.get('childCount',0)>1:
        remote.locator('#__vwb_child_toggle').click();u=flush();assert remote.locator('#__vwb_children_panel').evaluate('e=>e.classList.contains("open")')
        rows=remote.locator('#__vwb_children_panel .__vwb_child_row');assert rows.count()>1
        rows.filter(has_text='h1#title').first.click();u=flush();assert 'title' in u['selected']
        print('PASS native child explorer selection',flush=True)
    remote.locator('#__vwb_dom_search').click();u=flush();search.fill('#title');search.press('ArrowDown');search.press('Enter');u=flush();assert 'title' in u['selected']
    print('PASS remote HTML search, keyboard selection, ancestor breadcrumb',flush=True)
    field=remote.locator('#__vwb_fields input[data-prop="width"][data-role="number"]');assert field.is_enabled(),errors
    field.fill('300');field.press('Enter');u=flush();page.wait_for_timeout(450);u=pump();print('width actual',page.locator('#title').evaluate('e=>getComputedStyle(e).width'),flush=True);assert page.locator('#title').evaluate('e=>getComputedStyle(e).width')=='300px',errors
    remote.locator('#__vwb_zoom_dock [data-zoom=plus]').click();u=flush();assert u['zoom']>110
    # Click empty DM after a real selection: preserve the selected real page element.
    panel.mouse.move(50,150);panel.mouse.click(50,150);panel.wait_for_timeout(350)
    assert not remote.locator('#__vwb_hover_info').is_visible() and not remote.locator('#__vwb_hover_box').is_visible()
    assert field.is_enabled() and field.input_value()=='300'
    assert panel.evaluate('dmOut.filter(m=>m.type==="action")')==[]
    # Actual source loading events -> local badge at URL dock, never on the site.
    page.evaluate('window.postMessage({__vwbHostCommand:"quiet-loading-start"},"*")');page.wait_for_timeout(150);u=pump()
    badge=remote.locator('#__vwb_loading');dock=remote.locator('#__vwb_url_dock')
    assert u['loading']['active'] and not get('#__vwb_loading').is_visible()
    assert badge.is_visible() and badge.evaluate('e=>getComputedStyle(e).visibility')=='visible'
    bb=badge.bounding_box();db=dock.bounding_box();assert bb['y']+bb['height']<=db['y']+1,(bb,db)
    badge.hover();panel.wait_for_timeout(250);assert remote.locator('#__vwb_loading_tooltip').is_visible()
    panel.mouse.move(50,150);panel.wait_for_timeout(250);assert not remote.locator('#__vwb_loading_tooltip').is_visible()
    page.evaluate('window.postMessage({__vwbHostCommand:"quiet-complete"},"*")');page.wait_for_timeout(150);u=pump();assert u['loading']['completed']
    assert not get('#__vwb_loading').is_visible()
    panel.wait_for_timeout(1550);u=pump()
    print('PASS progress capsule anchored to DM URL, hidden on site',flush=True)
    check_docks()
    # Refresh the simulated 4.5s lease after the long local-only drag sequence.
    u=pump();panel.evaluate('dmOut.splice(0)')
    # The source has a real modification at this point; native history fetches it.
    history=remote.locator('#__vwb_history_popup');undo=remote.locator('#__vwb_undo');redo=remote.locator('#__vwb_redo')
    undo.click(button='right');u=flush();panel.wait_for_timeout(250);assert u.get('historyItems') and history.locator('.items button').count()>0,u.get('historyItems')
    assert history.evaluate('e=>getComputedStyle(e).animationName')=='__vwb_category_menu_in'
    panel.keyboard.press('Escape');assert history.evaluate('e=>e.classList.contains("closing")');assert history.evaluate('e=>getComputedStyle(e).animationName')=='__vwb_category_menu_out';panel.wait_for_timeout(250);assert not history.is_visible()
    print('PASS real undo history and fade in/out',flush=True)
    # Simulated source redo entries verify the shared renderer and local fade.
    test=dict(u);test['historyItems']=[dict(u['historyItems'][0],active=False)];test['redo']=True
    panel.evaluate('u=>window.postMessage({type:"state",state:u},"*")',test);panel.wait_for_timeout(100);redo.click(button='right');panel.wait_for_timeout(200);assert history.locator('.items button').count()>0;panel.keyboard.press('Escape');panel.wait_for_timeout(240);u=pump();panel.evaluate('dmOut.splice(0)')
    # Both directional buttons read the real source history, including when a
    # selection is present. Navigation final swap is simulated by the fixture.
    path='/'+url.rsplit('/',1)[1]
    items=[{'url':path+'?before=1','label':'Before','kind':'local'},{'url':path,'label':'Current','kind':'local'},{'url':path+'?after=1','label':'After','kind':'local'}]
    page.evaluate('items=>dmTestSeedNav(items,1)',items);u=pump()
    assert u['back'] and u['forward'];assert remote.locator('#__vwb_nav_back').is_enabled() and remote.locator('#__vwb_nav_forward').is_enabled()
    for kind,label in [('back','Before'),('forward','After')]:
      remote.locator('#__vwb_nav_'+kind).click(button='right');panel.wait_for_timeout(250);assert history.locator('.items button').count()==1 and label in history.inner_text(),history.inner_text();assert history.evaluate('e=>getComputedStyle(e).animationName')=='__vwb_category_menu_in';panel.keyboard.press('Escape');panel.wait_for_timeout(250)
    remote.locator('#__vwb_nav_back').click(button='right');panel.wait_for_timeout(250);history.locator('.items button').first.click();u=flush();assert page.evaluate('dmNav.at(-1)?.url')==url+'?before=1';page.evaluate('window.postMessage({__vwbHostCommand:"seamless-reload-cancelled"},"*")');panel.wait_for_timeout(150);u=pump()
    print('PASS real previous/next history rows, navigation by direct entry',flush=True)
    remote.locator('#__vwb_nav_back').click();u=flush();assert page.evaluate('dmNav.at(-1)?.url')==url+'?before=1',page.evaluate('dmNav')
    assert u['loading']['active'];assert not get('#__vwb_loading').is_visible()
    # Cancel via local reload X, while navigation marks the preview busy.
    remote.locator('#__vwb_nav_reload').click();u=flush();assert page.evaluate('dmNav.at(-1)?.__vwbHost')=='seamless-cancel',page.evaluate('dmNav')
    page.evaluate('window.postMessage({__vwbHostCommand:"seamless-reload-cancelled"},"*")');page.wait_for_timeout(160);u=pump()
    remote.locator('#__vwb_nav_forward').click();u=flush();assert page.evaluate('dmNav.at(-1)?.url')==url+'?after=1',page.evaluate('dmNav')
    page.evaluate('window.postMessage({__vwbHostCommand:"seamless-reload-cancelled"},"*")');page.wait_for_timeout(160);u=pump()
    page.evaluate('items=>dmTestSeedNav(items,0)',items);u=pump();assert remote.locator('#__vwb_nav_back').is_disabled() and remote.locator('#__vwb_nav_forward').is_enabled()
    page.evaluate('items=>dmTestSeedNav(items,2)',items);u=pump();assert remote.locator('#__vwb_nav_back').is_enabled() and remote.locator('#__vwb_nav_forward').is_disabled()
    print('PASS previous/next commands and boundary states, navigation cancel',flush=True)
    remote.locator('#__vwb_toggle').click();u=flush();assert not u['edit'];assert 'OFF' in remote.locator('#__vwb_toggle').inner_text()
    control(False);assert get('#__vwb_root').evaluate('e=>getComputedStyle(e).visibility')=='visible';assert not errors,errors
    print('PASS DM V3 local original engine + semantic CSS/zoom/toggle relay',url,flush=True);browser.close()
finally:
  if server.poll() is None:server.stdin.write('close\n');server.stdin.flush();server.wait(timeout=10)
