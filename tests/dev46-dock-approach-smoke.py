"""Visual proximity, pulse lifecycle and unchanged drop envelope in both preview modes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=b.new_page(viewport={'width':1920,'height':1000});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body><h1>Test VWB</h1></body></html>')
  page.evaluate('''()=>{let m=new Map([['__vwb_panel_width_v1','624']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
  cfg={'panelWidth':1480,'panelHeight':400,'extensionVersion':'1.1.2-dev.46','phpPreview':mode=='php'}
  page.add_script_tag(content=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1));page.wait_for_timeout(650)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  top=get('.__vwb_dock_drop_target[data-side=top]');bottom=get('.__vwb_dock_drop_target[data-side=bottom]')
  def start(d):
   d.hover(position={'x':d.bounding_box()['width']/2,'y':20});page.wait_for_timeout(230);g=d.locator('.vwb-dock-move-grip').bounding_box();x=g['x']+g['width']/2;page.mouse.move(x,g['y']+g['height']/2);page.mouse.down();return x
  def clean(d):
   assert not top.is_visible() and not bottom.is_visible();assert not d.evaluate("e=>e.classList.contains('__vwb_dock_drop_ready')");assert top.evaluate("e=>!e.classList.contains('near')&&!e.classList.contains('active')&&!e.style.getPropertyValue('--vwb-drop-proximity')")
  def near():return float(top.evaluate("e=>e.style.getPropertyValue('--vwb-drop-proximity')"))
  def pulse():return top.evaluate("e=>getComputedStyle(e,'::after').animationName")
  for ident in ('url','zoom'):
   d=get('#__vwb_'+ident+'_dock');original=d.bounding_box();x=start(d)
   page.mouse.move(x,300);assert not top.evaluate("e=>e.classList.contains('near')||e.classList.contains('active')")
   page.mouse.move(x,190);page.wait_for_timeout(180);assert top.evaluate("e=>e.classList.contains('near')&&!e.classList.contains('active')");v=near();assert 0<v<1
   page.mouse.move(x,150);page.wait_for_timeout(180);assert near()>v;assert pulse()=='none';assert not d.evaluate("e=>e.classList.contains('__vwb_dock_drop_ready')")
   # Near alone must not permit a drop.
   page.mouse.up();page.wait_for_timeout(350);clean(d);assert abs(d.bounding_box()['y']-original['y'])<2
   x=start(d);page.mouse.move(x,80);page.wait_for_timeout(180);assert pulse()=='__vwb_dock_target_pulse';assert d.evaluate("e=>e.classList.contains('__vwb_dock_drop_ready')")
   # Moving inside a valid zone must not recreate its animation.
   top.evaluate("e=>{window.testPulse=e.getAnimations({subtree:true}).find(a=>a.animationName==='__vwb_dock_target_pulse')}")
   page.mouse.move(x,60);page.wait_for_timeout(80);assert top.evaluate("e=>!!window.testPulse&&e.getAnimations({subtree:true}).includes(window.testPulse)")
   page.mouse.move(1920-x,60);assert pulse()=='none';assert not top.evaluate("e=>e.classList.contains('active')||e.classList.contains('near')")
   page.mouse.move(x,60);assert pulse()=='__vwb_dock_target_pulse'
   page.emulate_media(reduced_motion='reduce');page.wait_for_timeout(50);assert pulse()=='none';assert top.evaluate("e=>getComputedStyle(e,'::after').opacity")=='0.8'
   page.mouse.up();page.wait_for_timeout(350);clean(d);assert abs(d.bounding_box()['y']-10)<2
   page.emulate_media(reduced_motion='no-preference');x=start(d);page.mouse.move(x,original['y']+20);assert bottom.evaluate("e=>e.classList.contains('active')");page.keyboard.press('Escape');page.mouse.up();page.wait_for_timeout(350);clean(d);assert abs(d.bounding_box()['y']-10)<2
  assert not errors,errors
  print('PASS',mode,'both docks: proximity intensity, near-only rejected, active pulse stable, wrong side, reduced motion, cancellation',flush=True);page.close()
 b.close()
