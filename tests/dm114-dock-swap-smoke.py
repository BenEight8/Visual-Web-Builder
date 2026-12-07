"""DM V3 real pointer tracking and top-dock exchange in the Chromium shell."""
from pathlib import Path
import subprocess,math,sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in (sys.argv[1:] or ['html','php']):
  page=browser.new_page(viewport={'width':1740,'height':860});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(6000)
  html=subprocess.check_output(['node',str(root/'tests/dm7-controller-html.js')]+(['--php'] if mode=='php' else []),text=True)
  html=html.replace('window.parent.postMessage({__vwbNativeReady:true}', 'window.dmTestLayout=(width,height,us,zs,uw,bw)=>{saveDockVertical(urlDock,us);saveDockVertical(zoomDock,zs);urlTopPreferredWidth=uw;urlPreferredWidth=bw;setPanelPreferredWidth(width);sharedDrawerHeight=height;syncSharedDrawerHeight();positionZoomDock();};window.dmTestDocks=()=>[dockVertical.get(urlDock),dockVertical.get(zoomDock),urlTopPreferredWidth,urlPreferredWidth];window.parent.postMessage({__vwbNativeReady:true}',1)
  page.set_content(html.replace('const api=acquireVsCodeApi()', 'window.acquireVsCodeApi=()=>({postMessage(){}});const api=acquireVsCodeApi()',1))
  remote=page.frame_locator('#projection').locator('vwb-isolated-root');panel=remote.locator('#__vwb_root');panel.wait_for();page.wait_for_timeout(350)
  url=remote.locator('#__vwb_url_dock');zoom=remote.locator('#__vwb_zoom_dock');max_error=0
  def state():return panel.evaluate('e=>e.ownerDocument.defaultView.dmTestDocks()')
  def layout(us,zs,uw=780,bw=460):
   panel.evaluate('(e,args)=>e.ownerDocument.defaultView.dmTestLayout(...args)',[1000,400,us,zs,uw,bw]);page.wait_for_timeout(450)
  def center(b):return b['x']+b['width']/2,b['y']+b['height']/2
  def overlap(a,b):return min(a['x']+a['width'],b['x']+b['width'])-max(a['x'],b['x'])>1 and min(a['y']+a['height'],b['y']+b['height'])-max(a['y'],b['y'])>1
  def move(dock,slot,expected,swap=False,cancel=False,blocked=None):
   global max_error
   dock.hover();page.wait_for_timeout(190);grip=dock.locator('.vwb-dock-move-grip');start=center(grip.bounding_box());page.mouse.move(*start);page.mouse.down();page.wait_for_timeout(60)
   assert grip.evaluate('e=>getComputedStyle(e).outlineStyle')=='none', 'pointer focus ring'
   target=remote.locator(f'.__vwb_dock_drop_target[data-side="{slot}"]');assert target.is_visible(),(mode,slot)
   assert target.evaluate('e=>e.classList.contains("swap")')==swap
   if blocked:assert not remote.locator(f'.__vwb_dock_drop_target[data-side="{blocked}"]').is_visible()
   dest=center(target.bounding_box());widths=[]
   for i in range(1,17):
    x=start[0]+(dest[0]-start[0])*i/16;y=start[1]+(dest[1]-start[1])*i/16
    page.mouse.move(x,y);page.wait_for_timeout(12);g=center(grip.bounding_box());err=math.hypot(g[0]-x,g[1]-y);max_error=max(max_error,err);widths.append(dock.bounding_box()['width']);assert err<2,(mode,slot,i,err,g,(x,y))
   cue=remote.locator('#__vwb_dock_swap_cue')
   if swap:
    assert cue.is_visible() and ' '.join(cue.inner_text().split())=='⇄ Échanger les barres',(cue.is_visible(),cue.text_content())
    assert not overlap(cue.bounding_box(),url.bounding_box()) and not overlap(cue.bounding_box(),zoom.bounding_box())
    assert not overlap(cue.bounding_box(),grip.bounding_box())
    assert target.evaluate('e=>getComputedStyle(e,"::before").content') in ('none','normal')
   if cancel:page.keyboard.press('Escape')
   elif swap:
    # Sample actual rendered rectangles of the automatically displaced bar.
    panel.evaluate('''e=>{const w=e.ownerDocument.defaultView,m=e.getRootNode();w.swapSamples=[];const start=w.performance.now();function sample(){const a=m.querySelector('#__vwb_url_dock'),b=m.querySelector('#__vwb_zoom_dock');w.swapSamples.push([...[a,b].map(d=>{const r=d.getBoundingClientRect(),s=w.getComputedStyle(d);return [r.x,r.y,r.width,s.opacity,s.filter]}),w.performance.now()-start]);if(w.performance.now()-start<500)w.requestAnimationFrame(sample)}w.requestAnimationFrame(sample)}''')
   page.mouse.up();page.wait_for_timeout(550);
   assert not cue.is_visible()
   if swap and not cancel:
    samples=panel.evaluate('e=>e.ownerDocument.defaultView.swapSamples')
    k=1 if dock==url else 0
    xs=[r[k][0] for r in samples];ys=[r[k][1] for r in samples];start,end=xs[0],xs[-1]
    assert any(min(start,end)+5<x<max(start,end)-5 for x in xs),('no intermediate x',xs)
    assert max(ys)-min(ys)>10,('no separate slide lane',ys)
    assert all(float(r[k][3])>.95 and r[k][4]=='none' for r in samples),('unexpected fade',samples)
   assert state()[:2]==expected,(mode,slot,state(),expected)
   assert not overlap(url.bounding_box(),zoom.bounding_box()),(url.bounding_box(),zoom.bounding_box())
   assert not overlap(url.bounding_box(),panel.bounding_box()),(url.bounding_box(),panel.bounding_box())
   assert not overlap(url.bounding_box(),page.locator('#dmbar').bounding_box())
   assert state()[2:]==[780,460],state()
   if slot=='bottom' and not cancel and dock==url:assert max(widths)-min(widths)>10,widths
  layout('top-right','bottom');move(url,'bottom',['bottom','bottom']);move(url,'top-right',['top-right','bottom']);move(zoom,'top-left',['top-right','top-left'],blocked='top-right');move(url,'top-left',['top-right','top-left'],swap=True,cancel=True);move(url,'top-left',['top-left','top-right'],swap=True);move(zoom,'top-left',['top-right','top-left'],swap=True);move(url,'bottom',['bottom','top-left']);move(url,'top-right',['top-right','top-left'],blocked='top-left');
  # Keyboard exchanges both slots atomically as well.
  url.locator('.vwb-dock-move-grip').focus();page.keyboard.press('ArrowLeft');page.wait_for_timeout(500);assert state()[:2]==['top-left','top-right'],state()
  assert not errors,errors;print('PASS',mode,'pointer max error',round(max_error,3),'px; swap both directions, cancellation, occupied corner guard, preferences, keyboard',flush=True);page.close()
 browser.close()
