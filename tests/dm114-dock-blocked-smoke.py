"""DEV.19: forbidden corner cue, red guide, safe release, allowed recovery."""
from pathlib import Path
import subprocess,sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in sys.argv[1:] or ['html','php']:
  page=browser.new_page(viewport={'width':1740,'height':860});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(5000)
  html=subprocess.check_output(['node',str(root/'tests/dm7-controller-html.js')]+(['--php'] if mode=='php' else []),text=True)
  hooks="""window.dmTestLayout=(us,zs,uw,zc,uc)=>{saveDockVertical(urlDock,us);saveDockVertical(zoomDock,zs);urlTopPreferredWidth=uw;zoomCompact=zc;urlCompact=uc;zoomDock.classList.toggle('compact',effectiveZoomCompact());urlDock.classList.toggle('compact',effectiveUrlCompact());setPanelPreferredWidth(560);sharedDrawerHeight=300;syncSharedDrawerHeight();positionZoomDock();};window.dmTestState=()=>[dockVertical.get(urlDock),dockVertical.get(zoomDock),urlTopPreferredWidth];window.dmTestApproach=()=>dockMove&&dockMoveApproach(dockMove);window.dmTestBottom=(name)=>dockDefaultRects.get(name==='url'?urlDock:zoomDock);window.dmTestSide=()=>dockSide;"""
  html=html.replace('window.parent.postMessage({__vwbNativeReady:true}',hooks+'window.parent.postMessage({__vwbNativeReady:true}',1)
  page.set_content(html.replace('const api=acquireVsCodeApi()', 'window.acquireVsCodeApi=()=>({postMessage(){}});const api=acquireVsCodeApi()',1))
  remote=page.frame_locator('#projection').locator('vwb-isolated-root');panel=remote.locator('#__vwb_root');panel.wait_for();page.wait_for_timeout(350)
  url=remote.locator('#__vwb_url_dock');zoom=remote.locator('#__vwb_zoom_dock');cue=remote.locator('#__vwb_dock_swap_cue');guide=remote.locator('#__vwb_dock_swap_guide');path=guide.locator('path')
  def call(name,*args):return panel.evaluate('(e,args)=>e.ownerDocument.defaultView[args[0]](...args.slice(1))',[name,*args])
  def center(r):return r['x']+r['width']/2,r['y']+r['height']/2
  def start(dock):
   dock.hover();page.wait_for_timeout(200);page.mouse.move(*center(dock.locator('.vwb-dock-move-grip').bounding_box()));page.mouse.down();page.wait_for_timeout(50)
  def red():
   assert cue.is_visible() and cue.evaluate('e=>e.classList.contains("blocked")'),(mode,call('dmTestApproach'),cue.text_content())
   assert 'Placement impossible' in cue.text_content()
   assert cue.evaluate('e=>getComputedStyle(e).color')=='rgb(255, 220, 224)'
  def clean():
   assert not cue.is_visible() and not guide.is_visible()
   for dock in [url,zoom]:assert not dock.evaluate('e=>e.classList.contains("__vwb_dock_blocked_target")||e.classList.contains("__vwb_dock_drop_blocked")')
  for us,zs,dock,other,blocked,free in [('bottom','top-right',url,zoom,'top-right','top-left'),('top-left','bottom',zoom,url,'top-left','top-right')]:
   call('dmTestLayout',us,zs,460,False,False);page.wait_for_timeout(400);before=call('dmTestState')
   start(dock);occ=other.bounding_box();x,y=center(occ)
   page.mouse.move(x,occ['y']+occ['height']+180,steps=10);page.wait_for_timeout(70);assert not cue.is_visible() and not guide.is_visible(),call('dmTestApproach')
   # Use actual moving geometry to enter the short red halo, regardless of grip edge.
   gap=occ['y']+occ['height']+60-dock.bounding_box()['y'];page.mouse.move(x,occ['y']+occ['height']+180+gap,steps=8);page.wait_for_timeout(70);red()
   assert guide.is_visible() and path.evaluate('e=>getComputedStyle(e).stroke')=='rgb(255, 146, 158)'
   assert path.evaluate('e=>getComputedStyle(e).animationName')=='__vwb_swap_advance'
   geom=path.evaluate('''e=>{const r=e.getRootNode();return [e.getPointAtLength(0).x,e.getPointAtLength(e.getTotalLength()).x,...[...r.querySelectorAll('#__vwb_zoom_dock,#__vwb_url_dock')].map(d=>{const b=d.getBoundingClientRect();return b.left+b.width/2;})]}''')
   assert abs(geom[0]-(geom[3] if dock==url else geom[2]))<1 and abs(geom[1]-(geom[2] if dock==url else geom[3]))<1,geom
   page.mouse.move(x,y,steps=8);page.wait_for_timeout(60);red();assert not guide.is_visible();assert not call('dmTestApproach')['valid']
   assert other.evaluate('e=>e.classList.contains("__vwb_dock_blocked_target")')
   page.mouse.up();page.wait_for_timeout(400);clean();assert call('dmTestState')==before
   # Re-enter the forbidden target and then move to the legal free corner.
   start(dock);page.mouse.move(x,y,steps=8);page.wait_for_timeout(60);red()
   target=remote.locator(f'.__vwb_dock_drop_target[data-side="{free}"]');tb=target.bounding_box();fx,fy=center(tb)
   page.mouse.move(fx,tb['y']+tb['height']+180,steps=10);page.wait_for_timeout(70)
   assert cue.is_visible() and 'Placer la barre · Rapprocher' in cue.text_content() and guide.is_visible(),call('dmTestApproach')
   assert path.evaluate('e=>getComputedStyle(e).stroke')=='rgb(157, 204, 255)'
   endpoint=path.evaluate('e=>{const p=e.getPointAtLength(e.getTotalLength());return [p.x,p.y]}');tb=target.bounding_box()
   assert abs(endpoint[0]-(tb['x']+tb['width']/2))<1, (endpoint,tb)
   assert min(abs(endpoint[1]-tb['y']),abs(endpoint[1]-tb['y']-tb['height']))<5,(endpoint,tb)
   assert not other.evaluate('e=>e.classList.contains("__vwb_dock_swap_target")||e.classList.contains("__vwb_dock_blocked_target")')
   page.mouse.move(*center(target.bounding_box()),steps=10);page.wait_for_timeout(70)
   assert cue.is_visible() and 'Placer la barre ici' in cue.text_content() and not guide.is_visible() and call('dmTestApproach')['valid'],call('dmTestApproach')
   page.mouse.up();page.wait_for_timeout(400);clean();assert call('dmTestState')[0 if dock==url else 1]==free
   # Now both top corners are occupied: the same target becomes a blue swap.
   start(dock);occ=other.bounding_box();x,y=center(occ);page.mouse.move(x,occ['y']+occ['height']+160,steps=8);page.wait_for_timeout(70)
   assert cue.is_visible() and guide.is_visible() and not cue.evaluate('e=>e.classList.contains("blocked")'),call('dmTestApproach')
   assert path.evaluate('e=>getComputedStyle(e).stroke')=='rgb(157, 204, 255)'
   page.mouse.move(x,y,steps=8);page.wait_for_timeout(60);assert call('dmTestApproach')['valid']
   page.keyboard.press('Escape');page.mouse.up();page.wait_for_timeout(400);clean()
   print('PASS',mode,blocked,'red approach, centred animated guide, invalid release, legal recovery and blue swap',flush=True)
  # Both opposite lower corners must remain forbidden, even if they are empty.
  for name,dock,other,us,zs in [('url',url,zoom,'bottom','bottom'),('zoom',zoom,url,'bottom','bottom'),('url',url,zoom,'bottom','top-right'),('zoom',zoom,url,'top-left','bottom')]:
   call('dmTestLayout',us,zs,460,False,False);page.wait_for_timeout(400);assert call('dmTestSide');before=call('dmTestState')
   wrong=call('dmTestBottom','zoom' if name=='url' else 'url');tx=wrong['left']+wrong['width']/2;ty=wrong['top']+wrong['height']/2
   start(dock);grip=dock.locator('.vwb-dock-move-grip');start_x,start_y=center(grip.bounding_box());cx,cy=center(dock.bounding_box());dx,dy=start_x-cx,start_y-cy
   page.mouse.move(tx+dx,ty-200+dy,steps=10);page.wait_for_timeout(60);assert not cue.evaluate('e=>!e.hidden&&e.classList.contains("blocked")'),call('dmTestApproach')
   page.mouse.move(tx+dx,ty-100+dy,steps=8);page.wait_for_timeout(60);red();assert guide.is_visible(),call('dmTestApproach')
   page.mouse.move(tx+dx,ty+dy,steps=8);page.wait_for_timeout(60);red();assert call('dmTestApproach')['side']=='bottom-other' and not call('dmTestApproach')['valid'];assert not guide.is_visible()
   if (zs if name=='url' else us)!='bottom':assert remote.locator('.__vwb_dock_drop_target[data-side="bottom-other"]').is_visible()
   page.mouse.up();page.wait_for_timeout(400);clean();assert call('dmTestState')==before
   print('PASS',mode,name,'opposite lower corner',us,zs,flush=True)
  # Legal return to own lower corner: same blue guide and ready cue.
  call('dmTestLayout','top-left','top-right',460,False,False);page.wait_for_timeout(400)
  start(url);grip=url.locator('.vwb-dock-move-grip');gx,gy=center(grip.bounding_box());cx,cy=center(url.bounding_box());dx,dy=gx-cx,gy-cy
  target=remote.locator('.__vwb_dock_drop_target[data-side="bottom"]');tx,ty=center(target.bounding_box())
  page.mouse.move(tx+dx,ty-160+dy,steps=10);page.wait_for_timeout(60);assert cue.is_visible() and guide.is_visible() and 'Placer la barre · Rapprocher' in cue.text_content(),call('dmTestApproach')
  page.mouse.move(tx+dx,ty+dy,steps=8);page.wait_for_timeout(60);assert 'Placer la barre ici' in cue.text_content() and not guide.is_visible() and call('dmTestApproach')['valid'],call('dmTestApproach')
  page.mouse.up();page.wait_for_timeout(400);clean();assert call('dmTestState')[0]=='bottom';print('PASS',mode,'legal bottom return',flush=True)
  assert not errors,errors;page.close()
 browser.close()
