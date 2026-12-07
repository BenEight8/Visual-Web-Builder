"""DEV.45: pointer drag, inverted grip geometry, visible drop targets, and persisted preferences."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=b.new_page(viewport={'width':1920,'height':1000});page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e:errors.append(e.stack))
  page.set_content('<html><body><h1>Test VWB</h1><p>Content</p></body></html>')
  page.evaluate('''()=>{let m=new Map([['__vwb_panel_width_v1','624']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[],pages:['/example.html','/other.php']}));window.EventSource=class{addEventListener(){}close(){}};}''')
  cfg={'panelWidth':1480,'panelHeight':400,'extensionVersion':'1.1.2-dev.45','phpPreview':mode=='php'}
  script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1).replace('  function resetPanelWidth(){','  window.testPanelWidth=setPanelPreferredWidth;\n  function resetPanelWidth(){')
  page.add_script_tag(content=script);page.wait_for_timeout(650)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  root=get('#__vwb_root');u=get('#__vwb_url_dock');z=get('#__vwb_zoom_dock');ug=u.locator('.vwb-dock-move-grip');zg=z.locator('.vwb-dock-move-grip')
  def boxes():return root.bounding_box(),u.bounding_box(),z.bounding_box()
  def check(dock,top):
   r=dock.bounding_box();assert abs(r['y']-(10 if top else root.bounding_box()['y']+root.bounding_box()['height']-r['height']))<2,(mode,top,r,root.bounding_box())
  def drag(dock,grip,x,y):
   dock.hover(position={'x':dock.bounding_box()['width']/2,'y':20});page.wait_for_timeout(230);assert float(grip.evaluate('e=>getComputedStyle(e).opacity'))>.95
   r=grip.bounding_box();d=dock.bounding_box();top=dock.evaluate("e=>e.classList.contains('__vwb_dock_top')")
   assert abs(r['x']+r['width']/2-d['x']-d['width']/2)<1
   assert abs((r['y'] if top else r['y']+r['height'])-(d['y']+d['height'] if top else d['y']))<=2,(mode,top,r,d)
   assert grip.locator('svg').evaluate('e=>getComputedStyle(e).transform')==('matrix(-1, 0, 0, -1, 0, 0)' if top else 'none')
   page.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2);page.wait_for_timeout(210);assert float(grip.evaluate('e=>getComputedStyle(e).opacity'))>.95
   page.mouse.down();assert grip.evaluate('e=>getComputedStyle(e).cursor')=='grabbing';assert get('.__vwb_dock_drop_target:visible').count()==2
   targets=get('.__vwb_dock_drop_target:visible');assert all(t.evaluate("e=>{let s=getComputedStyle(e);return s.borderTopWidth==='2px'&&s.borderTopStyle==='dashed'&&s.opacity==='1'&&s.pointerEvents==='none'&&s.boxShadow!=='none'}") for t in targets.all())
   assert get('.__vwb_dock_drop_target.active:visible').count()==1
   page.mouse.move(x,y,steps=12);page.wait_for_timeout(150)
   if get('.__vwb_dock_drop_target.active:visible').count():
    active=get('.__vwb_dock_drop_target.active:visible');assert active.evaluate("e=>getComputedStyle(e).borderTopColor")=='rgb(185, 226, 255)'
   page.mouse.up();page.wait_for_timeout(400);assert get('.__vwb_dock_drop_target:visible').count()==0
  r,a,c=boxes();assert a['x']+a['width']<r['x'] and c['x']>r['x']+r['width'];check(u,False);check(z,False)
  page.mouse.move(900,200);page.wait_for_timeout(230);assert float(ug.evaluate('e=>getComputedStyle(e).opacity'))<.01
  drag(u,ug,c['x']+c['width']/2,12);check(u,False);check(z,False)
  drag(u,ug,a['x']+a['width']/2,12);check(u,True);check(z,False);assert abs(u.bounding_box()['width']-a['width'])<1
  address=u.locator('.vwb-url-value');address.click();address.fill('example');page.wait_for_timeout(200);suggest=get('#__vwb_address_suggestions');assert suggest.is_visible() and suggest.bounding_box()['y']>=u.bounding_box()['y']+u.bounding_box()['height'];address.press('Escape')
  drag(z,zg,c['x']+c['width']/2,12);check(u,True);check(z,True)
  drag(u,ug,c['x']+c['width']/2,12);check(u,True);check(z,True)
  for dock,grip in ((u,ug),(z,zg)):
   page.mouse.move(900,200);page.wait_for_timeout(230);assert float(grip.evaluate('e=>getComputedStyle(e).opacity'))<.01
   assert grip.evaluate('e=>new DOMMatrix(getComputedStyle(e).transform).m42')==-15
   dock.hover(position={'x':dock.bounding_box()['width']/2,'y':20});page.wait_for_timeout(230);assert float(grip.evaluate('e=>getComputedStyle(e).opacity'))>.95
  drag(u,ug,a['x']+a['width']/2,500);check(u,True)
  drag(z,zg,c['x']+c['width']/2,root.bounding_box()['y']+root.bounding_box()['height']-50);check(z,False);check(u,True)
  assert page.evaluate("localStorage.getItem('__vwb_url_side_position_v1')")=='top';assert page.evaluate("localStorage.getItem('__vwb_zoom_side_position_v1')")=='bottom'
  page.evaluate('testPanelWidth(1480)');page.wait_for_timeout(600);assert not ug.is_visible() and not zg.is_visible();r,a,c=boxes();assert a['y']+a['height']<=r['y'] and c['y']+c['height']<=r['y']
  page.evaluate('testPanelWidth(624)');page.wait_for_timeout(600);check(u,True);check(z,False)
  # Keyboard reposition, then cancel a pointer drag with Escape.
  ug.focus();ug.press('ArrowDown');page.wait_for_timeout(400);check(u,False);ug.press('ArrowUp');page.wait_for_timeout(400);check(u,True)
  u.hover(position={'x':u.bounding_box()['width']/2,'y':20});page.wait_for_timeout(230);r=ug.bounding_box();page.mouse.move(r['x']+21,r['y']+7);page.mouse.down();page.mouse.move(200,850,steps=8);page.keyboard.press('Escape');page.mouse.up();page.wait_for_timeout(400);check(u,True)
  # Narrow screen forces existing stacked layout, preferences stay intact.
  page.set_viewport_size({'width':650,'height':800});page.wait_for_timeout(600);assert not ug.is_visible() and not zg.is_visible()
  page.set_viewport_size({'width':1920,'height':1000});page.wait_for_timeout(600);check(u,True);check(z,False)
  # Boot a separate preview from the persisted preferences.
  page2=b.new_page(viewport={'width':1920,'height':1000});page2.set_content('<html><body>Reload</body></html>');page2.evaluate('''()=>{let m=new Map([['__vwb_panel_width_v1','624'],['__vwb_url_side_position_v1','top'],['__vwb_zoom_side_position_v1','bottom']]);let s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''');page2.add_script_tag(content=script);page2.wait_for_timeout(650);assert abs(page2.locator('vwb-isolated-root').locator('#__vwb_url_dock').bounding_box()['y']-10)<2;page2.close()
  assert not errors,errors
  print('PASS',mode,'inverted grips, contrast, hover continuity, drag both docks, invalid targets, keyboard, Escape, resize, stored positions',flush=True);page.close()
 b.close()
