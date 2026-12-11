"""Rectangular approach guide, actual occupied bar hit, validated final geometry."""
from pathlib import Path
import subprocess,sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ([a for a in sys.argv[1:] if a in ('html','php')] or ['html','php']):
  page=browser.new_page(viewport={'width':1740,'height':860});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(6000)
  html=subprocess.check_output(['node',str(root/'tests/dm7-controller-html.js')]+(['--php'] if mode=='php' else []),text=True)
  hooks="""window.dmTestLayout=(us,zs,uw,zc,uc)=>{saveDockVertical(urlDock,us);saveDockVertical(zoomDock,zs);urlTopPreferredWidth=uw;zoomCompact=zc;urlCompact=uc;zoomDock.classList.toggle('compact',effectiveZoomCompact());urlDock.classList.toggle('compact',effectiveUrlCompact());setPanelPreferredWidth(560);sharedDrawerHeight=300;syncSharedDrawerHeight();positionZoomDock();};window.dmTestPlan=(name,slot)=>dockSwapPlan(name==='url'?urlDock:zoomDock,slot);window.dmTestState=()=>[dockVertical.get(urlDock),dockVertical.get(zoomDock),urlTopPreferredWidth];window.dmTestApproach=()=>dockMove?dockMoveApproach(dockMove):null;window.dmTestDrift=(name)=>{const d=name==='url'?urlDock:zoomDock;dockGrips.get(d).addEventListener('pointerup',()=>{const original=dockMoveApproach;dockMoveApproach=()=>({side:dockVertical.get(d),valid:true});queueMicrotask(()=>{dockMoveApproach=original;});},{capture:true,once:true});};window.dmTestImpossible=()=>{dmHeaderZone={left:0,right:innerWidth,bottom:innerHeight-8};positionZoomDock();};"""
  html=html.replace('window.parent.postMessage({__vwbNativeReady:true}',hooks+'window.parent.postMessage({__vwbNativeReady:true}',1)
  page.set_content(html.replace('const api=acquireVsCodeApi()', 'window.acquireVsCodeApi=()=>({postMessage(){}});const api=acquireVsCodeApi()',1))
  remote=page.frame_locator('#projection').locator('vwb-isolated-root');panel=remote.locator('#__vwb_root');panel.wait_for();page.wait_for_timeout(350)
  url=remote.locator('#__vwb_url_dock');zoom=remote.locator('#__vwb_zoom_dock');cue=remote.locator('#__vwb_dock_swap_cue');guide=remote.locator('#__vwb_dock_swap_guide')
  def call(name,*args):return panel.evaluate('(e,args)=>e.ownerDocument.defaultView[args[0]](...args.slice(1))',[name,*args])
  def center(r):return r['x']+r['width']/2,r['y']+r['height']/2
  def intersects(a,b):return min(a['x']+a['width'],b['x']+b['width'])-max(a['x'],b['x'])>1 and min(a['y']+a['height'],b['y']+b['height'])-max(a['y'],b['y'])>1
  count=0
  for viewport,preferred,zc,uc in [(1740,460,False,False),(1740,1600,False,False),(1740,1600,True,False),(1200,1000,False,False),(1200,1000,True,True),(920,1000,False,False)]:
   page.set_viewport_size({'width':viewport,'height':860});page.wait_for_timeout(350)
   call('dmTestLayout','top-left','top-right',preferred,zc,uc);page.wait_for_timeout(350)
   for name,dock,other,slot in [('zoom',zoom,url,'top-left'),('url',url,zoom,'top-left')]:
    plan=call('dmTestPlan',name,slot);assert plan['valid'],(mode,viewport,preferred,zc,uc,name,plan)
    dock.hover();page.wait_for_timeout(180);grip=dock.locator('.vwb-dock-move-grip');start=center(grip.bounding_box());page.mouse.move(*start);page.mouse.down();page.wait_for_timeout(30)
    target=remote.locator(f'.__vwb_dock_drop_target[data-side="{slot}"]');assert target.is_visible()
    dest=center(target.bounding_box())
    # Approach from below: hint and moving dashed guide, but not armed.
    occ=other.bounding_box();future=target.bounding_box();near_y=max(occ["y"]+occ["height"],future["y"]+future["height"])+155
    page.mouse.move(center(occ)[0],near_y,steps=8);page.wait_for_timeout(60)
    assert cue.is_visible() and guide.is_visible(),(mode,viewport,preferred,name,'missing approach')
    assert not cue.evaluate('e=>e.classList.contains("active")')
    assert not other.evaluate('e=>e.classList.contains("__vwb_dock_swap_target")')
    path=guide.locator('path');assert path.evaluate('e=>getComputedStyle(e).strokeDasharray')!='none'
    assert path.evaluate('e=>getComputedStyle(e).animationName')=='__vwb_swap_advance'
    # The actual occupied rectangle is also a valid drop, not only its future center.
    occ=other.bounding_box();actual_dest=(occ['x']+occ['width']*.75,occ['y']+occ['height']/2)
    page.mouse.move(*actual_dest,steps=8);page.wait_for_timeout(60)
    assert cue.is_visible() and cue.evaluate('e=>e.classList.contains("active")') and not guide.is_visible(),(mode,viewport,preferred,name,'not armed at occupied bar',plan,actual_dest)
    assert other.evaluate('e=>e.classList.contains("__vwb_dock_swap_target")')
    # Leaving the occupied bar must disarm the swap. This test coordinate
    # can enter the valid lower-slot approach halo on short viewports:
    # an independent "Placer la barre" guide is then correct, not a stale swap.
    page.mouse.move(dest[0],near_y+480);page.wait_for_timeout(80)
    approach=call('dmTestApproach')
    print('LEAVE',mode,viewport,preferred,name,approach,cue.text_content() if cue.is_visible() else 'hidden',flush=True)
    assert not other.evaluate('e=>e.classList.contains("__vwb_dock_swap_target")'),(mode,viewport,name,approach)
    assert not (cue.is_visible() and 'Échanger les barres' in cue.inner_text()),(mode,viewport,name,approach)
    if cue.is_visible() and not cue.evaluate('e=>e.classList.contains("blocked")'):
     assert approach and approach['side']=='bottom' and not approach['swap'] and 'Placer la barre' in cue.inner_text(),(mode,viewport,name,approach)
     assert guide.is_visible()==(not approach['valid']),approach
    elif not cue.is_visible():
     assert not guide.is_visible(),approach
    page.mouse.move(*actual_dest);page.wait_for_timeout(80);assert cue.is_visible() and cue.evaluate('e=>e.classList.contains("active")') and 'Échanger les barres' in cue.inner_text()
    # Simulate hit-test drift between the last visible valid guide and release.
    # Both URL and Zoom must commit the same displayed, still-legal swap.
    if '--baseline' not in sys.argv:call('dmTestDrift',name)
    page.mouse.up();page.wait_for_timeout(520);assert not cue.is_visible() and not guide.is_visible()
    for element,expected in [(dock,plan['target']),(other,plan['displaced'])]:
     actual=element.bounding_box()
     assert all(abs(actual[k]-expected[j])<3 for k,j in [('x','left'),('y','top'),('width','width')]),(mode,viewport,name,actual,expected)
    assert not intersects(url.bounding_box(),zoom.bounding_box())
    assert not intersects(url.bounding_box(),page.locator('#dmbar').bounding_box())
    assert call('dmTestState')[2]==preferred
    count+=1
   print('PASS',mode,viewport,preferred,'compact zoom/url',zc,uc,flush=True)
  # A non-fitting destination must not be offered at all, even if a keyboard
  # command requests it. Simulate an oversized header (e.g. transient geometry).
  call('dmTestImpossible');page.wait_for_timeout(40)
  assert not call('dmTestPlan','url','top-right')['valid']
  assert not errors,errors
  print('PASS',mode,count,'size-aware swaps, approach guide, occupied-bar targeting, exact target rectangles and invalid geometry',flush=True);page.close()
 browser.close()
