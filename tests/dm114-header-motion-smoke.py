"""DM V3 geometry, real UI in Chromium with a simulated VS Code shell."""
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=browser.new_page(viewport={'width':1740,'height':860});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(6000)
  html=subprocess.check_output(['node',str(root/'tests/dm7-controller-html.js')]+(['--php'] if mode=='php' else []),text=True)
  # Expose only test controls, never shipped in the runtime.
  html=html.replace('window.parent.postMessage({__vwbNativeReady:true}', 'window.dmTestLayout=(width,height,us,zs,urlWidth)=>{saveDockVertical(urlDock,us);saveDockVertical(zoomDock,zs);urlTopPreferredWidth=urlWidth;setPanelPreferredWidth(width);sharedDrawerHeight=height;syncSharedDrawerHeight();positionZoomDock();};window.parent.postMessage({__vwbNativeReady:true}',1)
  page.set_content(html.replace('const api=acquireVsCodeApi()', 'window.dmOut=[];window.acquireVsCodeApi=()=>({postMessage:m=>dmOut.push(m)});const api=acquireVsCodeApi()',1))
  fr=page.frame_locator('#projection');remote=fr.locator('vwb-isolated-root');panel=remote.locator('#__vwb_root');panel.wait_for();page.wait_for_timeout(300)
  def geometry():
   return page.evaluate('''()=>{const f=document.querySelector('#projection'),s=f.contentDocument.querySelector('vwb-isolated-root').shadowRoot;const R=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,w:r.width,h:r.height}};return {bar:R(document.querySelector('#dmbar')),stage:R(f),panel:R(s.getElementById('__vwb_root')),url:R(s.getElementById('__vwb_url_dock')),zoom:R(s.getElementById('__vwb_zoom_dock'))}}''')
  def overlap(a,b):return min(a['right'],b['right'])-max(a['x'],b['x'])>1 and min(a['bottom'],b['bottom'])-max(a['y'],b['y'])>1
  def check():
   g=geometry();assert g['stage']['y']==0,g
   for a,b in [('bar','url'),('bar','zoom'),('bar','panel'),('panel','url'),('panel','zoom'),('url','zoom')]:assert not overlap(g[a],g[b]),(a,b,g)
   return g
  def layout(w,h,u,z,uw=1100):
   panel.evaluate('(e,args)=>e.ownerDocument.defaultView.dmTestLayout(...args)',[w,h,u,z,uw]);page.wait_for_timeout(380);return check()
  g=layout(560,1000,'top-left','top-right');pinned_width=g['url']['w']
  pin=page.locator('#dmpin');trigger=page.locator('#dmtrigger');bar=page.locator('#dmbar');content=page.locator('#dmbarcontent')
  page.mouse.move(30,300);page.wait_for_timeout(220);assert float(pin.evaluate('e=>getComputedStyle(e).opacity'))==0
  content.hover();page.wait_for_timeout(200);assert float(pin.evaluate('e=>getComputedStyle(e).opacity'))==1
  page.mouse.move(30,300);page.wait_for_timeout(55);mid_opacity=float(pin.evaluate('e=>getComputedStyle(e).opacity'));assert 0<mid_opacity<1,mid_opacity
  page.wait_for_timeout(160);assert float(pin.evaluate('e=>getComputedStyle(e).opacity'))==0
  content.hover();page.wait_for_timeout(200);pin.click();page.mouse.move(30,300);page.wait_for_timeout(750);assert bar.evaluate('e=>e.classList.contains("dm-collapsed")');g=check();assert g['url']['w']>pinned_width,(g,pinned_width)
  expanded=g['url']['w'];tb=trigger.bounding_box();page.mouse.move(tb['x']-12,tb['y']+tb['height']/2);page.wait_for_timeout(350);assert bar.evaluate('e=>e.classList.contains("dm-collapsed")')
  page.mouse.down();page.mouse.move(tb['x']+tb['width']/2,tb['y']+tb['height']/2);page.wait_for_timeout(350);assert bar.evaluate('e=>e.classList.contains("dm-collapsed")');page.mouse.up();page.mouse.move(30,300)
  trigger.hover();page.wait_for_timeout(75);mid=geometry()['url']['w'];assert pinned_width<mid<expanded,(mid,pinned_width,expanded)
  page.wait_for_timeout(600);assert not bar.evaluate('e=>e.classList.contains("dm-collapsed")');check();assert float(content.evaluate('e=>getComputedStyle(e).opacity'))==1
  # Verify the original reset's width timing curve is also used for auto layout.
  timings=remote.locator('#__vwb_url_dock').evaluate('e=>{const s=getComputedStyle(e);return [s.transitionProperty,s.transitionDuration,s.transitionTimingFunction]}');assert 'width' in timings[0] and '0.28s' in timings[1] and '0.22, 0.8, 0.25, 1' in timings[2],timings
  content.hover();page.wait_for_timeout(200);assert float(pin.evaluate('e=>getComputedStyle(e).opacity'))==1
  page.mouse.move(30,300);page.wait_for_timeout(230);assert bar.evaluate('e=>e.classList.contains("dm-closing")');page.wait_for_timeout(550);assert bar.evaluate('e=>e.classList.contains("dm-collapsed")');check()
  trigger.hover();page.wait_for_timeout(600);page.locator('#dmswitch').click();page.evaluate('()=>window.postMessage({type:"preview-list",rows:[{id:"1",name:"index.php",title:"MiniSite",current:true},{id:"2",name:"test.html",title:"Test",unopened:true}]},"*")');page.locator('#dmchooser').wait_for();page.mouse.move(30,300);page.wait_for_timeout(600);assert page.locator('#dmchooser').is_visible();assert not bar.evaluate('e=>e.classList.contains("dm-collapsed")');page.keyboard.press('Escape');page.wait_for_timeout(600)
  assert not errors,errors
  print('PASS',mode,'auto hide, hover, URL adaptive shrink and chooser',flush=True);page.close()
 browser.close()
