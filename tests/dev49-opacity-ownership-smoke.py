"""Real pointer and popup interactions, progressive grip geometry in both modes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=b.new_page(viewport={'width':1800,'height':1000});page.set_default_timeout(4500);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body><main id="main"><section id="section"><p>First</p><p>Second</p></section></main></body></html>')
  page.evaluate('''()=>{let m=new Map(Object.entries({'__vwb_panel_width_v1':'900','__vwb_ui_opacity_v1':'40','__vwb_ui_opacity_hover_v1':'1','__vwb_collapsed':'0','__vwb_php_inspect':'1'}));const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,pages:['/test.php'],items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
  cfg={'panelWidth':1480,'panelHeight':400,'extensionVersion':'1.1.2-dev.49','phpPreview':mode=='php'}
  page.add_script_tag(content=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1));page.wait_for_timeout(700)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  root=get('#__vwb_root');u=get('#__vwb_url_dock');z=get('#__vwb_zoom_dock');grip=get('#__vwb_width_grip');marker=grip.locator('span')
  def op(el):return float(el.evaluate('e=>getComputedStyle(e).opacity'))
  def check(r=.4,uv=.4,zv=.4):
   page.wait_for_timeout(250);actual=[op(root),op(u),op(z)];assert all(abs(a-v)<.025 for a,v in zip(actual,[r,uv,zv])),(mode,actual,[r,uv,zv])
  def away():page.mouse.move(1700,220)
  def dismiss():page.keyboard.press('Escape');away();page.wait_for_timeout(250)
  away();check()
  get('#__vwb_search_toggle').click();page.keyboard.type('display');get('#__vwb_search_panel').hover();check(r=1);away();check(r=1);dismiss();check()
  get('#__vwb_dom_search').click();get('#__vwb_dom_search_panel').hover();check(r=1);dismiss();check()
  get('#__vwb_tabs button[data-tab="Essentiel"]').click(button='right');get('#__vwb_category_menu').hover();check(r=1);dismiss();check()
  # Select a parent through the real DOM explorer, then open its children.
  get('#__vwb_dom_search').click();get('#__vwb_dom_search_results button[role=option]').filter(has_text='section#section').first.click();page.wait_for_timeout(200)
  get('#__vwb_child_toggle').click();get('#__vwb_children_panel').hover();check(r=1);get('#__vwb_child_toggle').click();away();check()
  get('.vwb-url-value').click();get('.vwb-url-value').fill('test');get('#__vwb_address_suggestions').hover();check(uv=1);away();check(uv=1);page.keyboard.press('Escape');away();check()
  # Height drag stays opaque even when the pointer is far to the side.
  handle=get('#__vwb_resize_handle');r=handle.bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2
  page.mouse.move(x,y);page.mouse.down();page.mouse.move(1700,y-70,steps=6);check(r=1);page.mouse.up();away();check()
  # Distance controls vertical tracking and illumination; marker stays thin.
  g=grip.bounding_box();cx=g['x']+g['width']/2;mid=g['y']+g['height']/2;y=g['y']+g['height']*.78
  def measure():
   page.wait_for_timeout(200);m=marker.bounding_box();v=float(grip.evaluate("e=>e.style.getPropertyValue('--vwb-grip-proximity')||0"));color=marker.evaluate("e=>getComputedStyle(e,'::before').backgroundColor");return v,m['y']+m['height']/2,color
  page.mouse.move(cx-65,y);a=measure();page.mouse.move(cx-40,y);c=measure();page.mouse.move(cx-23,y);d=measure();page.mouse.move(cx,y);e=measure()
  assert a[0]==0 and 0<c[0]<d[0]<e[0] and e[0]==1,(mode,a,c,d,e)
  assert abs(a[1]-mid)<2 and a[1]<c[1]<d[1]<e[1] and abs(e[1]-y)<2,(mode,a,c,d,e)
  assert len({a[2],c[2],d[2],e[2]})>=3,(mode,a,c,d,e)
  assert marker.evaluate("e=>getComputedStyle(e,'::before').width")=='3px'
  page.mouse.down();page.mouse.move(cx-25,y);check(r=1);page.mouse.up();away();check()
  assert not errors,errors
  print('PASS',mode,'search, DOM, category, children, URL editing, height and width drag, progressive grip and independent opacity',flush=True);page.close()
 b.close()
