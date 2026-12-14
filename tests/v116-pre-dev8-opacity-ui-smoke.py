"""PRE-DEV.8: slide, hover frame, switch press and dock-aware target order."""
from pathlib import Path
import json,re
from playwright.sync_api import sync_playwright
runtime=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
cfg={'panelWidth':1300,'panelHeight':400,'extensionVersion':'1.1.6-pre-dev.8'}
script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',runtime,count=1)
marker='setupDockMoveGrip(urlDock);setupDockMoveGrip(zoomDock);'
assert marker in script
script=script.replace(marker,marker+"window.testDockVisible=v=>setDockPreviewVisibility(v);window.testDockPosition=()=>positionZoomDock();window.testDockMotion=(d,x,auto)=>{const el=d==='url'?urlDock:zoomDock,r=el.getBoundingClientRect();return !!animateDockFrom(el,{left:r.left+x,top:r.top,right:r.right+x,bottom:r.bottom,width:r.width,height:r.height},auto);};window.testSlots=(u,z)=>{saveDockVertical(urlDock,u);saveDockVertical(zoomDock,z);positionZoomDock();};window.testUrlWidth=n=>{resizeUrlBy(n);return {bottom:urlPreferredWidth,top:urlTopPreferredWidth,limit:urlResizeLimit()};};",1)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':1500,'height':1000});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<html><body><main>Test</main></body></html>')
 page.evaluate("""()=>{let m=new Map([['__vwb_ui_opacity_v1','40']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}""")
 page.add_script_tag(content=script)
 ui=page.locator('vwb-isolated-root');ui.locator('#__vwb_root').wait_for()
 page.wait_for_timeout(500)
 update=ui.locator('#__vwb_update')
 assert update.is_disabled()
 assert 'PRE-DEV et PRE-PUBLIC' in update.get_attribute('data-vwb-action-tip') and update.get_attribute('title') is None
 snapshot="e=>{const c=getComputedStyle(e);return [c.cursor,c.color,c.backgroundColor,c.borderColor,c.opacity,c.transform]}"
 before=update.evaluate(snapshot);update.hover();page.wait_for_timeout(350)
 assert before==update.evaluate(snapshot) and before[0]=='not-allowed',before
 tip=ui.locator('#__vwb_action_tip');assert 'show' in (tip.get_attribute('class') or '') and 'PRE-DEV et PRE-PUBLIC' in tip.inner_text()
 ui.locator('#__vwb_opacity_toggle').click()
 slide=ui.locator('.vwb-opacity-target-slide');assert slide.get_attribute('aria-hidden')=='true'
 ui.locator('[data-opacity-mode=separate]').click();page.wait_for_timeout(350)
 assert slide.get_attribute('aria-hidden')=='false'
 assert slide.evaluate("e=>e.getBoundingClientRect().height")>20
 order=lambda:ui.locator('[data-opacity-target]').evaluate_all("els=>els.map(e=>e.dataset.opacityTarget)")
 assert order()==['url','panel','zoom']
 url=ui.locator('[data-opacity-target=url]');url.hover();page.wait_for_timeout(220)
 assert ui.locator('.vwb-opacity-target-frame.show').count()==1
 popup=ui.locator('#__vwb_opacity_panel')
 arrow=ui.locator('.vwb-opacity-target-arrow.show');assert arrow.count()==1
 assert arrow.get_attribute('data-side') in ('left','right','top','bottom')
 path=arrow.locator('.vwb-opacity-arrow-line').get_attribute('d')
 coords=list(map(float,re.findall(r'[-+]?[0-9]*\.?[0-9]+',path)))
 assert len(coords)==4 and ((coords[2]-coords[0])**2+(coords[3]-coords[1])**2)**.5>35,path
 assert ui.locator('.vwb-opacity-target-frame.show').evaluate("e=>getComputedStyle(e).borderTopWidth")=='3px'
 before=popup.bounding_box();page.wait_for_timeout(300);after=popup.bounding_box()
 assert abs(before['x']-after['x'])<1 and abs(before['y']-after['y'])<1
 frame=ui.locator('.vwb-opacity-target-frame.show').bounding_box();dock=ui.locator('#__vwb_url_dock').bounding_box()
 assert abs(frame['x']-dock['x'])<2 and abs(frame['width']-dock['width'])<2
 assert dock['x']-1<=coords[2]<=dock['x']+dock['width']+1 and dock['y']-1<=coords[3]<=dock['y']+dock['height']+1
 assert popup.evaluate("e=>!getComputedStyle(e).transitionProperty.split(',').map(s=>s.trim()).some(s=>s==='top'||s==='left'||s==='all')")
 def intersects(a,b):
  return min(a['x']+a['width'],b['x']+b['width'])>max(a['x'],b['x'])+1 and min(a['y']+a['height'],b['y']+b['height'])>max(a['y'],b['y'])+1
 assert not intersects(after,dock) and not intersects(after,ui.locator('#__vwb_zoom_dock').bounding_box())
 ui.locator('[data-opacity-target=panel]').hover();page.wait_for_timeout(220)
 frame=ui.locator('.vwb-opacity-target-frame.show')
 shell=ui.locator('#__vwb_shell')
 assert frame.evaluate("e=>getComputedStyle(e).borderRadius")==shell.evaluate("e=>getComputedStyle(e).borderRadius")
 assert frame.bounding_box()==shell.bounding_box()
 assert arrow.count()==1
 page.mouse.move(2,2);page.wait_for_timeout(220);assert arrow.count()==0
 # Cover all legal slot combinations, including one upper bar only.
 for u,z,left in [('bottom','top-left','url'),('bottom','top-right','url'),('top-left','bottom','url'),('top-right','bottom','url'),('top-left','top-right','url'),('top-right','top-left','zoom'),('bottom','bottom','url')]:
  page.evaluate('slots=>testSlots(...slots)',[u,z])
  page.wait_for_timeout(150)
  assert order()==[left,'panel','zoom' if left=='url' else 'url'],(u,z,order())
 # Verify the latest position is also respected after reopening.
 ui.locator('#__vwb_opacity_toggle').click()
 page.evaluate("testSlots('bottom','top-left')")
 ui.locator('#__vwb_opacity_toggle').click();page.wait_for_timeout(350)
 assert order()==['url','panel','zoom']
 # The expanded URL can now be manually reduced to 350px; preserve top/bottom preferences.
 page.evaluate("testSlots('top-left','top-right')");page.wait_for_timeout(350)
 result=page.evaluate("testUrlWidth(100)");assert result['top']==350 and result['bottom']==460,result
 page.wait_for_timeout(350)
 assert abs(ui.locator('#__vwb_url_dock').bounding_box()['width']-350)<2
 page.evaluate("testSlots('bottom','bottom')");page.wait_for_timeout(350)
 result=page.evaluate("testUrlWidth(380)");assert result['bottom']==380 and result['top']==350,result
 page.wait_for_timeout(350)
 assert abs(ui.locator('#__vwb_url_dock').bounding_box()['width']-380)<2
 result=page.evaluate("testUrlWidth(100)");assert result['bottom']==350,result
 toggle=ui.locator('#__vwb_opacity_hover');toggle.hover();page.mouse.down();page.wait_for_timeout(230)
 transform=toggle.evaluate("e=>getComputedStyle(e,'::after').transform")
 assert transform.startswith('matrix(') and abs(float(transform[7:-1].split(',')[4])-7)<.3,transform
 page.mouse.up();page.wait_for_timeout(230);assert toggle.is_checked()
 # Drag in both directions, reverse while held, and commit only on release.
 box=toggle.bounding_box();x=box['x'];y=box['y']+box['height']/2
 page.mouse.move(x+box['width']-9,y);page.mouse.down()
 page.mouse.move(x+9,y,steps=6)
 assert toggle.is_checked()
 assert abs(float(toggle.evaluate("e=>getComputedStyle(e,'::after').transform")[7:-1].split(',')[4]))<1
 page.mouse.move(x+box['width']-9,y,steps=6)
 assert toggle.is_checked()
 page.mouse.move(x+9,y,steps=6);page.mouse.up();page.wait_for_timeout(230)
 assert not toggle.is_checked()
 page.mouse.move(x+9,y);page.mouse.down();page.mouse.move(x+box['width']-9,y,steps=6)
 assert not toggle.is_checked()
 page.mouse.up();page.wait_for_timeout(230);assert toggle.is_checked()
 ui.locator('[data-opacity-mode=common]').click();page.wait_for_timeout(350)
 assert slide.get_attribute('aria-hidden')=='true'
 assert slide.evaluate("e=>e.getBoundingClientRect().height")<2
 assert ui.locator('.vwb-opacity-target-frame.show').count()==0
 # A mode switch must keep the popup anchored through every animation frame,
 # while restoring the odometer animation on actual value changes.
 mode=ui.locator('[data-opacity-mode=separate]');common=ui.locator('[data-opacity-mode=common]')
 slider=ui.locator('#__vwb_opacity_range');value=ui.locator('#__vwb_opacity_value')
 slider.evaluate("(e)=>{e.value=80;e.dispatchEvent(new Event('input',{bubbles:true}));}")
 page.wait_for_timeout(650)
 mode.click();page.wait_for_timeout(400)
 slider.evaluate("(e)=>{e.value=10;e.dispatchEvent(new Event('input',{bubbles:true}));}")
 page.wait_for_timeout(650)
 def switch_and_sample(button,expected):
  before=popup.bounding_box()
  # Sample actual top/left and the animated digits concurrently with the click.
  samples=button.evaluate("""e=>new Promise(resolve=>{const p=e.closest('#__vwb_opacity_panel'),samples=[],start=performance.now();e.click();function tick(){const r=p.getBoundingClientRect();samples.push({x:r.x,y:r.y,h:r.height,roll:!!p.querySelector('.vwb-opacity-digit-roll.enter')});if(performance.now()-start<550)requestAnimationFrame(tick);else resolve(samples);}requestAnimationFrame(tick);})""")
  assert all(abs(q['x']-before['x'])<1 and abs(q['y']-before['y'])<1 for q in samples),samples
  assert any(q['roll'] for q in samples),samples
  assert max(q['h'] for q in samples)-min(q['h'] for q in samples)>5,samples
  page.wait_for_timeout(250)
  assert slider.input_value()==str(expected)
  assert re.sub(r'\s+','',value.text_content())==str(expected)+'%',repr(value.text_content())
  assert value.locator('.vwb-opacity-digit-roll').count()==0
  tops=value.locator('.vwb-opacity-digit-still').evaluate_all("els=>els.map(e=>e.getBoundingClientRect().top)")
  assert max(tops)-min(tops)<.5,tops
 for _ in range(2):
  switch_and_sample(common,80);switch_and_sample(mode,10)
 # Target changes should animate too, not just common/separate.
 target=ui.locator('[data-opacity-target=url]')
 samples=target.evaluate("""e=>new Promise(resolve=>{const p=e.closest('#__vwb_opacity_panel');let seen=false;const start=performance.now();e.click();function tick(){seen=seen||!!p.querySelector('.vwb-opacity-digit-roll.enter');if(performance.now()-start<350)requestAnimationFrame(tick);else resolve(seen);}requestAnimationFrame(tick);})""")
 assert samples
 page.wait_for_timeout(400)
 assert value.locator('.vwb-opacity-digit-roll').count()==0
 # Simulate a hidden preview that is refreshed at transient viewport sizes.
 # The automatic FLIP must not play when it is revealed again.
 popup.evaluate("e=>e.classList.remove('open')")
 page.wait_for_timeout(450)
 page.evaluate("testDockVisible(false)")
 page.set_viewport_size({'width':60,'height':60});page.wait_for_timeout(80)
 page.set_viewport_size({'width':620,'height':360});page.wait_for_timeout(80)
 page.set_viewport_size({'width':1500,'height':1000});page.evaluate("testDockVisible(true)")
 for _ in range(12):
  assert not ui.locator('#__vwb_url_dock').evaluate("e=>e.getAnimations().some(a=>a.__vwbAutomatic&&a.playState==='running')")
  assert not ui.locator('#__vwb_zoom_dock').evaluate("e=>e.getAnimations().some(a=>a.__vwbAutomatic&&a.playState==='running')")
  page.wait_for_timeout(35)
 # Threshold applies only to automatic motion; normal drag/drop still animates.
 assert not page.evaluate("testDockMotion('url',5,true)")
 assert page.evaluate("testDockMotion('url',5,false)")
 page.wait_for_timeout(320)
 assert page.evaluate("testDockMotion('url',30,true)")
 page.wait_for_timeout(300)
 assert not errors,errors
 b.close()
 print('PASS animated opacity mode, target preview, switch and swapped docks',flush=True)
