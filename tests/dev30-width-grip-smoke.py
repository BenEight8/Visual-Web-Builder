"""Real pointer interaction, both preview modes, marker geometry and motion."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=b.new_page(viewport={'width':1600,'height':1000});page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body><h1>Test</h1><p>Content</p></body></html>')
  page.evaluate('''()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
  cfg={'panelWidth':1480,'panelHeight':400,'extensionVersion':'1.1.2-dev.30','phpPreview':mode=='php'}
  script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1)
  page.add_script_tag(content=script);page.wait_for_timeout(650)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  grip=get('#__vwb_width_grip');marker=grip.locator('span');root=get('#__vwb_root')
  center=lambda e: e.bounding_box()['y']+e.bounding_box()['height']/2
  def check_marker(y,tol=2): assert abs(center(marker)-y)<tol,(mode,center(marker),y)
  def bounds():
   g=grip.bounding_box();m=marker.bounding_box();assert m['y']>=g['y']-1 and m['y']+m['height']<=g['y']+g['height']+1,(g,m);return g
  g=bounds();check_marker(center(grip));x=g['x']+g['width']/2;top=g['y']+35;bottom=g['y']+g['height']-35
  assert bottom-top>30,g
  page.mouse.move(x,top);page.wait_for_timeout(220);check_marker(top)
  page.mouse.move(x,bottom);page.wait_for_timeout(65);check_marker(bottom)
  # Sustained movement: sample just after each pointer update, before the next.
  page.mouse.move(x,top);page.wait_for_timeout(90);check_marker(top)
  errors_follow=[]
  for y in [top+(bottom-top)*i/12 for i in range(13)]:
   page.mouse.move(x,y);page.wait_for_timeout(34);errors_follow.append(abs(center(marker)-y))
  assert max(errors_follow)<(bottom-top)/12+2,(mode,errors_follow)
  assert marker.evaluate('(e)=>getComputedStyle(e).transitionDuration').startswith('0.024s')
  print('tracking max error',mode,round(max(errors_follow),2),'px',flush=True)
  page.mouse.move(x,g['y']+1);page.wait_for_timeout(200);bounds();check_marker(g['y']+marker.bounding_box()['height']/2)
  page.mouse.move(x,g['y']+g['height']-1);page.wait_for_timeout(200);bounds();check_marker(g['y']+g['height']-marker.bounding_box()['height']/2)
  page.mouse.move(10,100);assert marker.evaluate('(e)=>getComputedStyle(e).transitionDuration').startswith('0.16s');page.wait_for_timeout(220);check_marker(center(grip))
  # Actual width drag, with vertical movement outside the original hit target.
  original=root.bounding_box();page.mouse.move(x,top);page.mouse.down();page.mouse.move(x+110,bottom,steps=8);page.wait_for_timeout(240);check_marker(bottom);page.mouse.up();page.wait_for_timeout(400)
  r=root.bounding_box();assert abs(r['width']-(original['width']-220))<3,(r,original);assert abs(r['x']+r['width']/2-original['x']-original['width']/2)<2
  grip.dblclick();page.wait_for_timeout(500);assert abs(root.bounding_box()['width']-original['width'])<3
  page.mouse.move(10,100);page.wait_for_timeout(220);check_marker(center(grip));bounds()
  # Reduced motion and panel maximum (inside placement).
  page.emulate_media(reduced_motion='reduce');g=bounds();x=g['x']+g['width']/2;page.mouse.move(x,g['y']+30);page.wait_for_timeout(30);check_marker(g['y']+30)
  page.mouse.down();page.mouse.move(0,g['y']+45,steps=8);page.mouse.up();page.wait_for_timeout(400);assert 'inside' in grip.get_attribute('class');bounds()
  page.mouse.move(50,100);page.wait_for_timeout(40);check_marker(center(grip))
  # Collapsed and expanded marker stays inside the full-height hit target.
  toggle=get('#__vwb_collapse') if get('#__vwb_collapse').count() else get('#__vwb_toggle')
  if toggle.count():
   toggle.click();page.wait_for_timeout(500);bounds();check_marker(center(grip))
   toggle.click();page.wait_for_timeout(500);bounds();check_marker(center(grip))
  assert not errors,errors
  print('PASS',mode,'pointer slide, clamping, exit, centered resizing/reset, reduced motion',flush=True);page.close()
 b.close()
