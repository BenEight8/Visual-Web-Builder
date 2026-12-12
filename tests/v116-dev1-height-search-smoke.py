"""DEV.1 adaptive height, invisible DOM rows, disabled Source reason and trusted editor shortcut."""
from pathlib import Path
import subprocess,json,re,sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
runtime=(root/'tests/stable_runtime.generated.js').read_text()
hooks="""window.heightLayout=(us,zs,width,height)=>{saveDockVertical(urlDock,us);saveDockVertical(zoomDock,zs);setPanelPreferredWidth(width);if(height!==null)sharedDrawerHeight=height;syncSharedDrawerHeight();positionZoomDock();};
window.heightState=()=>({preferred:sharedDrawerHeight,maximum:maxSharedDrawerHeight(),effective:effectiveSharedDrawerHeight(),cssMax:parseFloat(getComputedStyle(sharedDrawer).maxHeight)-sharedDrawerChromeOffset(),tip:resizeTipText(),actual:sharedDrawer.getBoundingClientRect().height-sharedDrawerChromeOffset()});
window.heightTrace=()=>{window.heightFrames=[];const start=performance.now();const tick=()=>{window.heightFrames.push({ms:performance.now()-start,h:sharedDrawer.getBoundingClientRect().height,top:root.getBoundingClientRect().top});if(performance.now()-start<550)requestAnimationFrame(tick);};requestAnimationFrame(tick);};"""
fixture='<main data-vwb-node="main"><h1 id="visible" data-vwb-node="visible">Visible</h1><section id="hidden-parent" style="display:none" data-vwb-node="hidden-parent"><p id="hidden-child" data-vwb-node="hidden-child">Hidden text</p></section><p id="transparent" style="opacity:0" data-vwb-node="transparent">Transparent</p><p id="hidden-visibility" style="visibility:hidden">Hidden visibility</p><p id="offscreen" style="position:absolute;top:2000px">Offscreen</p><p id="dynamic">Dynamic</p></main>'
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for native in ([False,True] if len(sys.argv)==1 else [sys.argv[1]=='dm']):
  for mode in ('html','php'):
   page=browser.new_page(viewport={'width':1500,'height':800});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(7000)
   if native:
    html=subprocess.check_output(['node',str(root/'tests/dm7-controller-html.js')]+(['--php'] if mode=='php' else []),text=True)
    html=html.replace('window.parent.postMessage({__vwbNativeReady:true}',hooks.replace('\n','')+'window.parent.postMessage({__vwbNativeReady:true}',1)
    page.set_content(html.replace('const api=acquireVsCodeApi()', 'window.out=[];window.acquireVsCodeApi=()=>({postMessage:m=>out.push(m)});const api=acquireVsCodeApi()',1))
    remote=page.frame_locator('#projection').locator('vwb-isolated-root')
   else:
    page.set_content('<html><body>'+fixture+'</body></html>')
    page.evaluate("""()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}""")
    cfg={'panelWidth':560,'panelHeight':400,'extensionVersion':'1.1.6-dev.1','phpPreview':mode=='php'}
    script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',runtime,count=1)
    marker='setupDockMoveGrip(urlDock);setupDockMoveGrip(zoomDock);'
    page.add_script_tag(content=script.replace(marker,marker+hooks,1))
    remote=page.locator('vwb-isolated-root')
   panel=remote.locator('#__vwb_root');panel.wait_for(timeout=15000);page.wait_for_timeout(650)
   def call(name,*args):return panel.evaluate('(e,args)=>e.ownerDocument.defaultView[args[0]](...args.slice(1))',[name,*args])
   def state():return call('heightState')
   def layout(u,z,w,h=None):call('heightLayout',u,z,w,h);page.wait_for_timeout(580)
   def safe():
    v=state();r=panel.bounding_box();handle=remote.locator('#__vwb_resize_handle').bounding_box()
    assert v['actual']<=v['maximum']+2 and abs(v['cssMax']-v['maximum'])<=1,(native,mode,v)
    assert r['y']>=-1 and handle and handle['y']>=0,(native,mode,r,handle,v)
    return v
   layout('bottom','bottom',560,1200)
   before=safe()
   call('heightTrace');call('heightLayout','top-left','top-right',560,None);page.wait_for_timeout(650)
   restricted=safe()
   frames=panel.evaluate('e=>e.ownerDocument.defaultView.heightFrames')
   print('HEIGHT',native,mode,before,restricted,frames[:4],flush=True)
   assert restricted['preferred']==before['preferred']==1200
   assert restricted['maximum']<=before['maximum'],(native,mode,before,restricted)
   if before['actual']-restricted['actual']>8:
    assert any(restricted['actual']+2<f['h']<before['actual']-2 for f in frames),(native,mode,'no intermediate resize frames',frames)
   call('heightTrace');layout('bottom','bottom',560)
   restored=safe();assert restored['preferred']==1200 and abs(restored['actual']-before['actual'])<=2,(native,mode,restored,before)
   # Wide and narrow panel chrome must never hide the top grip or attached bars.
   for width in (960,710,560):
    layout('bottom','bottom',width);v=safe();r=panel.bounding_box()
    for sel in ('#__vwb_url_dock','#__vwb_zoom_dock'):
     d=remote.locator(sel).bounding_box()
     assert not (min(r['x']+r['width'],d['x']+d['width'])-max(r['x'],d['x'])>2 and min(r['y']+r['height'],d['y']+d['height'])-max(r['y'],d['y'])>2),(native,mode,width,r,d,v)
   if not native:
    layout('bottom','bottom',560,260)
    toggle=remote.locator('#__vwb_toggle')
    if 'OFF' in toggle.inner_text():toggle.click()
    remote.locator('#__vwb_dom_search').click()
    search=remote.locator('#__vwb_dom_search_panel')
    search.locator('[data-visibility="hidden"]').click()
    hidden=search.locator('button[role=option]').filter(has_text='p#hidden-child')
    assert hidden.count()==1 and 'parent · display: none' in hidden.inner_text()
    assert search.locator('button[role=option]').filter(has_text='p#offscreen').count()==0
    assert 'opacity: 0' in search.locator('button[role=option]').filter(has_text='p#transparent').inner_text()
    hidden.hover();assert remote.locator('#__vwb_preview_box').is_hidden()
    hidden.click();assert page.locator('#hidden-child').evaluate('e=>e.classList.contains("__vwb_selected")')
    assert page.locator('#hidden-parent').evaluate('e=>getComputedStyle(e).display')=='none'
    assert remote.locator('#__vwb_box').is_hidden()
    remote.locator('#__vwb_dom_search').click();search.locator('[data-visibility="visible"]').click()
    assert search.locator('button[role=option]').filter(has_text='p#hidden-child').count()==0
    assert search.locator('button[role=option]').filter(has_text='p#offscreen').count()==1
    page.keyboard.press('Escape')
    if mode=='php':
     toggle.click();source=remote.locator('#__vwb_reveal');assert source.is_disabled()
     assert 'Édition OFF' in source.get_attribute('data-vwb-action-tip')
     source.hover(force=True);page.wait_for_timeout(180)
     assert 'Édition OFF' in remote.locator('#__vwb_action_tip').inner_text()
   else:
    # Native projection must route Ctrl+Tab even with its own focused input.
    remote.locator('#__vwb_url_dock').hover()
    page.frame_locator('#projection').locator('vwb-isolated-root').locator('#__vwb_root').click(position={'x':20,'y':20})
    page.keyboard.press('Control+Tab');page.wait_for_timeout(150)
    assert page.evaluate("out.some(m=>m.type==='editor-tab'&&m.reverse===false)"),page.evaluate('out.slice(-6)')
   assert not errors,errors
   print('PASS',native,mode,'adaptive height, preferred size restoration and safe dock geometry',flush=True)
   page.close()
 browser.close()
