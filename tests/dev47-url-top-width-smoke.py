"""Independent URL width in detached top placement, actual pointer resize and reattach."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  errors=[]
  cfg={'panelWidth':1480,'panelHeight':400,'extensionVersion':'1.1.2-dev.47','phpPreview':mode=='php'}
  script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1).replace('  function resetPanelWidth(){','  window.testPanelWidth=setPanelPreferredWidth;\n  function resetPanelWidth(){')
  def boot(prefs):
   page=b.new_page(viewport={'width':1920,'height':1000});page.set_default_timeout(5000);page.on('pageerror',lambda e:errors.append(str(e)))
   page.set_content('<html><body><h1>URL width test</h1></body></html>')
   page.evaluate('''prefs=>{let m=new Map(Object.entries(prefs));const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[],pages:['/example.html']}));window.EventSource=class{addEventListener(){}close(){}};}''',prefs)
   page.add_script_tag(content=script);page.wait_for_timeout(650);return page
  page=boot({'__vwb_panel_width_v1':'624','__vwb_url_width_v2':'520'})
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  u=get('#__vwb_url_dock');z=get('#__vwb_zoom_dock');ug=u.locator('.vwb-dock-move-grip');zg=z.locator('.vwb-dock-move-grip');g=u.locator('.vwb-url-resize')
  width=lambda:u.bounding_box()['width']
  def check(w):assert abs(width()-w)<2,(mode,width(),w)
  def move(grip,key):grip.focus();grip.press(key);page.wait_for_timeout(400)
  def resize(delta):
   r=g.bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2
   page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+delta,y,steps=10);page.mouse.up();page.wait_for_timeout(320)
  def pref(k):return page.evaluate('(k)=>localStorage.getItem(k)',k)
  normal='__vwb_url_width_v2';high='__vwb_url_top_width_v1'
  check(520);move(ug,'ArrowUp');check(520);resize(380);check(900);assert pref(normal)=='520' and pref(high)=='900'
  move(zg,'ArrowUp');assert u.bounding_box()['x']+width()+9<z.bounding_box()['x'];check(900)
  move(ug,'ArrowDown');check(520);resize(60);check(580);assert pref(high)=='900' and pref(normal)=='580'
  # Drop indicators preview the independently sized destination, including actual pointer relocation.
  u.hover(position={'x':width()/2,'y':20});page.wait_for_timeout(230);r=ug.bounding_box();x=r['x']+r['width']/2;page.mouse.move(x,r['y']+r['height']/2);page.mouse.down()
  top=get('.__vwb_dock_drop_target[data-side=top]');bottom=get('.__vwb_dock_drop_target[data-side=bottom]');assert abs(top.bounding_box()['width']-900)<2 and abs(bottom.bounding_box()['width']-580)<2
  page.mouse.move(x,55,steps=10);page.mouse.up();page.wait_for_timeout(450);check(900)
  page.evaluate('testPanelWidth(1480)');page.wait_for_timeout(600);assert not ug.is_visible();check(580)
  page.evaluate('testPanelWidth(624)');page.wait_for_timeout(600);check(900)
  # Resize beyond available width: preserve the Zoom lane even when Zoom moves down.
  resize(1200);limit=float(u.evaluate("e=>parseFloat(e.style.getPropertyValue('--vwb-url-available'))"));check(limit);assert u.bounding_box()['x']+width()+9<z.bounding_box()['x'];assert pref(normal)=='580'
  move(zg,'ArrowDown');check(limit);move(zg,'ArrowUp');check(limit)
  saved=pref(high);page.set_viewport_size({'width':1500,'height':950});page.wait_for_timeout(650);assert float(pref(high))==float(saved);assert width()<=1500-24-290-10+2
  page.set_viewport_size({'width':1920,'height':1000});page.wait_for_timeout(650);check(limit)
  # Reset only the top profile, then reset only the normal profile.
  g.dblclick();page.wait_for_timeout(420);check(460);assert pref(high)=='460' and pref(normal)=='580'
  resize(440);check(900);move(ug,'ArrowDown');check(580);g.focus();g.press('Home');page.wait_for_timeout(350);check(460);assert pref(high)=='900' and pref(normal)=='460'
  move(ug,'ArrowUp');check(900)
  page2=boot({'__vwb_panel_width_v1':'624',normal:pref(normal),high:pref(high),'__vwb_url_side_position_v1':'top','__vwb_zoom_side_position_v1':'top'})
  assert abs(page2.locator('vwb-isolated-root').locator('#__vwb_url_dock').bounding_box()['width']-900)<2;page2.close()
  assert not errors,errors
  print('PASS',mode,'independent widths, resize, reset, destination geometry, Zoom reserve, viewport clamp, reattach and persisted boot',flush=True);page.close()
 b.close()
