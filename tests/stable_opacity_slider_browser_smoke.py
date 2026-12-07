"""V1.1.1 STABLE: real pointer slider movement, 7 anchors, popup positioning and persistence."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
HTML='''<!doctype html><html data-vwb-node="html:1"><head><meta charset="utf-8"></head><body data-vwb-node="html:1/body:1"><p>VWB test</p></body></html>'''
RUNTIME=(root/'tests/stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for viewport in [{'width':1440,'height':860},{'width':720,'height':800}]:
  page=browser.new_page(viewport=viewport)
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_default_timeout(3500)
  print("Testing viewport", viewport, flush=True)
  page.set_content(HTML)
  page.evaluate('''() => {const m=new Map([['__vwb_ui_opacity_v1','0']]);const mk=()=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()});Object.defineProperty(window,'sessionStorage',{value:mk(),configurable:true});Object.defineProperty(window,'localStorage',{value:mk(),configurable:true});window.fetch=async()=>new Response('{}',{status:200});}''')
  page.add_script_tag(content=RUNTIME)
  page.wait_for_timeout(250)
  loc=lambda s:page.locator('vwb-isolated-root').locator(s)
  state=lambda:page.evaluate('''() => {const s=document.querySelector('#__vwb_isolation_host').shadowRoot,p=s.querySelector('#__vwb_opacity_panel'),t=s.querySelector('#__vwb_top'),o=s.querySelector('#__vwb_opacity_range');return {value:Number(o.value),opacities:['__vwb_root','__vwb_zoom_dock','__vwb_url_dock'].map(id=>getComputedStyle(s.getElementById(id)).opacity),popup:p.getBoundingClientRect().toJSON(),toolbar:t.getBoundingClientRect().toJSON(),marks:[...p.querySelectorAll('.vwb-opacity-marks [data-value]')].map(n=>n.textContent),open:p.classList.contains('open')};}''')
  assert state()['value']==10, state() # saved 0% is automatically migrated to 10%.
  loc('#__vwb_opacity_toggle').click()
  page.wait_for_timeout(190)
  s=state()
  assert s['open'] and s['marks']==['10','25','40','55','70','85','100%'], s
  assert s['popup']['left']>=6 and s['popup']['right']<=viewport['width']-5,s
  assert s['popup']['top']>=6 and s['popup']['bottom']<=viewport['height']-5,s
  if s['toolbar']['top']-s['popup']['height']-7>=8:
   assert abs(s['toolbar']['top']-s['popup']['bottom']-7)<=1.1,s
  rng=loc('#__vwb_opacity_range')
  for value in [25,40,55,70,85,100,10]:
   print("  value",value,flush=True)
   rng.fill(str(value))
   page.wait_for_timeout(350)
   current=state()
   assert current['value']==value and current['opacities']==[format(value/100,'g')]*3, current
  # Simulate real pointer operation: drag slider across the track.
  print('  pointer gesture',flush=True)
  box=rng.bounding_box()
  y=box['y']+box['height']/2
  page.mouse.move(box['x']+10,y)
  page.mouse.down();page.mouse.move(box['x']+box['width']-2,y,steps=20);page.mouse.up()
  page.wait_for_timeout(220)
  assert state()['value']==100,state()
  assert not errors,errors
  print(f"{viewport['width']}px viewport: anchors, drag, 0%-migration, shared 7px tooltip offset: OK")
  if viewport['width']>600:
   page.screenshot(path=str(root/'tests/stable_opacity_popup_preview.png'))
  page.close()
 browser.close()
