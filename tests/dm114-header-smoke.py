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
  for w,h in [(1740,860),(1200,720),(920,650)]:
   page.set_viewport_size({'width':w,'height':h});page.wait_for_timeout(260)
   for us,zs in [('top-left','top-right'),('top-right','top-left'),('bottom','bottom'),('top-left','bottom'),('bottom','top-right')]:
    for pw in (560,w-10):layout(pw,1000,us,zs)
   print('PASS',mode,w,h,'pinned, 10 layouts',flush=True)
  page.set_viewport_size({'width':1740,'height':860});page.wait_for_timeout(250);g=layout(560,1000,'top-left','top-right');pinned_width=g['url']['w']
  # Real URL-width gesture: try to cross the header while the panel is tall.
  layout(560,1000,'top-left','top-right',460)
  grip=remote.locator('#__vwb_url_dock .vwb-url-resize');b=grip.bounding_box();x=b['x']+b['width']/2;y=b['y']+b['height']/2
  page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+1000,y,steps=12);page.mouse.up();page.wait_for_timeout(350);g=check();assert g['url']['w']>460,g
  pinned_width=g['url']['w']
  # Restore an oversized requested width to demonstrate adaptive growth.
  g=layout(560,1000,'top-left','top-right');pinned_width=g['url']['w']
  page.locator('#dmbarcontent').hover();page.locator('#dmpin').click();page.mouse.move(20,300);page.wait_for_timeout(750);assert page.locator('#dmbar').evaluate('e=>e.classList.contains("dm-collapsed")');g=check();assert g['url']['w']>pinned_width,(g,pinned_width)
  page.locator('#dmtrigger').hover();page.wait_for_timeout(650);assert not page.locator('#dmbar').evaluate('e=>e.classList.contains("dm-collapsed")');check()
  page.mouse.move(30,300);page.wait_for_timeout(750);assert page.locator('#dmbar').evaluate('e=>e.classList.contains("dm-collapsed")');check()
  page.locator('#dmtrigger').hover();page.wait_for_timeout(650);page.locator('#dmswitch').click();page.evaluate('()=>window.postMessage({type:"preview-list",rows:[{id:"1",name:"index.php",title:"MiniSite",current:true},{id:"2",name:"test.html",title:"Test",unopened:true}]},"*")');page.locator('#dmchooser').wait_for();page.mouse.move(30,300);page.wait_for_timeout(450);assert page.locator('#dmchooser').is_visible();assert not page.locator('#dmbar').evaluate('e=>e.classList.contains("dm-collapsed")');page.keyboard.press('Escape');page.wait_for_timeout(300)
  assert not errors,errors
  print('PASS',mode,'auto hide, hover, URL adaptive shrink and chooser',flush=True);page.close()
 browser.close()
