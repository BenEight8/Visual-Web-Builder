"""Destination-width hit testing, symmetric edges, transient width and local hover opacity."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  errors=[]
  cfg={'panelWidth':1480,'panelHeight':400,'extensionVersion':'1.1.2-dev.48','phpPreview':mode=='php'}
  script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1)
  def boot(enabled='0'):
   page=b.new_page(viewport={'width':1920,'height':1000});page.set_default_timeout(5000);page.on('pageerror',lambda e:errors.append(str(e)))
   page.set_content('<html><body><h1>VWB test</h1></body></html>')
   page.evaluate('''enabled=>{let m=new Map(Object.entries({'__vwb_panel_width_v1':'624','__vwb_url_width_v2':'460','__vwb_url_top_width_v1':'1200','__vwb_ui_opacity_v1':'40','__vwb_ui_opacity_hover_v1':enabled}));const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''',enabled)
   page.add_script_tag(content=script);page.wait_for_timeout(650);return page
  page=boot();get=lambda s:page.locator('vwb-isolated-root').locator(s)
  u=get('#__vwb_url_dock');z=get('#__vwb_zoom_dock');root=get('#__vwb_root');ug=u.locator('.vwb-dock-move-grip');zg=z.locator('.vwb-dock-move-grip')
  def w():return u.bounding_box()['width']
  def checkwidth(x):assert abs(w()-x)<2,(mode,w(),x)
  def start(d,g):
   d.hover(position={'x':d.bounding_box()['width']/2,'y':20});page.wait_for_timeout(230);r=g.bounding_box();page.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2);page.mouse.down()
  def checkprefs():assert page.evaluate("[localStorage.getItem('__vwb_url_width_v2'),localStorage.getItem('__vwb_url_top_width_v1')]")==['460','1200']
  top=get('.__vwb_dock_drop_target[data-side=top]');bottom=get('.__vwb_dock_drop_target[data-side=bottom]')
  lower_gap=1000-u.bounding_box()['y']-u.bounding_box()['height'];checkwidth(460)
  start(u,ug);page.mouse.move(1100,300);checkwidth(460)
  page.mouse.move(1100,180);mid=w();assert 460<mid<1200,(mode,mid)
  page.mouse.move(1100,140);assert mid<w()<1200,(mode,w(),mid)
  page.mouse.move(1100,60);assert top.evaluate("e=>e.classList.contains('active')");checkwidth(1200)
  # Grip center must remain under the cursor during the width interpolation.
  r=ug.bounding_box();assert abs(r['x']+r['width']/2-1100)<2,r
  page.mouse.up();page.wait_for_timeout(450);checkwidth(1200);assert abs(u.bounding_box()['y']-lower_gap)<2;checkprefs()
  start(u,ug);page.mouse.move(230,800);assert 460<w()<1200,(mode,w());page.mouse.move(230,950);checkwidth(460);assert bottom.evaluate("e=>e.classList.contains('active')")
  page.keyboard.press('Escape');page.mouse.up();page.wait_for_timeout(450);checkwidth(1200);checkprefs()
  start(u,ug);page.mouse.move(1700,60);assert not top.evaluate("e=>e.classList.contains('active')");page.mouse.up();page.wait_for_timeout(450);checkwidth(1200)
  start(u,ug);page.mouse.move(230,950);page.mouse.up();page.wait_for_timeout(450);checkwidth(460);checkprefs()
  zg.focus();zg.press('ArrowUp');page.wait_for_timeout(400);assert abs(z.bounding_box()['y']-lower_gap)<2
  def op(el):return float(el.evaluate('e=>getComputedStyle(e).opacity'))
  def check_op(r=.4,uval=.4,zval=.4):
   page.wait_for_timeout(250);actual=[op(root),op(u),op(z)];assert all(abs(a-v)<.02 for a,v in zip(actual,[r,uval,zval])),(mode,actual,[r,uval,zval])
  page.mouse.move(950,300);check_op();u.hover();check_op()
  get('#__vwb_opacity_toggle').click();toggle=get('#__vwb_opacity_hover');assert not toggle.is_checked();toggle.check();assert page.evaluate("localStorage.getItem('__vwb_ui_opacity_hover_v1')")=='1';page.mouse.move(950,300);check_op();u.hover();check_op(uval=1);z.hover();check_op(zval=1);root.locator('#__vwb_top').hover();check_op(r=1);page.mouse.move(950,300);check_op()
  # Change configured opacity while the popup is open, then use each target.
  get('#__vwb_opacity_toggle').click() if not toggle.is_visible() else None
  get('#__vwb_opacity_panel button[data-value="70"]').click();page.mouse.move(950,300);check_op(.7,.7,.7);u.hover();check_op(.7,1,.7);assert page.evaluate("localStorage.getItem('__vwb_ui_opacity_v1')")=='70'
  page2=boot('1');u2=page2.locator('vwb-isolated-root').locator('#__vwb_url_dock');u2.hover();page2.wait_for_timeout(250);assert op(u2)>.98;page2.close()
  assert not errors,errors
  print('PASS',mode,'asymmetric destination hit-test, width interpolation, grip tracking, cancel, edge symmetry, per-interface hover opacity, persistence',flush=True);page.close()
 b.close()
