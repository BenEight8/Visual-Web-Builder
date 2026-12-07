from pathlib import Path
from playwright.sync_api import sync_playwright
rt=(Path(__file__).resolve().parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in [1350,720,490]:
  page=b.new_page(viewport={'width':width,'height':850});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><head></head><body><h1>Hello</h1></body></html>');page.evaluate('''()=>{let m=new Map([['__vwb_ui_opacity_v1','25']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response('{}',{status:200})}''');page.add_script_tag(content=rt);page.wait_for_timeout(400)
  get=lambda sel:page.locator('vwb-isolated-root').locator(sel)
  dock=get('#__vwb_url_dock');grip=get('.vwb-url-resize');initial=dock.bounding_box()['width'];avail=float(dock.evaluate("e=>parseFloat(e.style.getPropertyValue('--vwb-url-available'))"));print('width',width,initial,avail)
  if grip.is_visible() and avail>initial+30:
   r=grip.bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2;direction=-1 if '__vwb_stacked' in (dock.get_attribute('class') or '') else 1
   page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+direction*min(140,avail-initial-5),y,steps=8);page.mouse.up();page.wait_for_timeout(300);grown=dock.bounding_box()['width'];assert grown>initial+25,(initial,grown)
   grip.dblclick();page.wait_for_timeout(350);assert abs(dock.bounding_box()['width']-initial)<2,(initial,dock.bounding_box())
   r=grip.bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2;page.mouse.move(x,y);page.mouse.down();page.mouse.move(x-direction*100,y,steps=5);page.mouse.up();assert abs(dock.bounding_box()['width']-initial)<2
  opacity=get('#__vwb_opacity_avatar');toggle=get('#__vwb_opacity_toggle');assert opacity.evaluate('e=>getComputedStyle(e).opacity')=='1';assert opacity.evaluate('e=>getComputedStyle(e).backgroundColor')==toggle.evaluate('e=>getComputedStyle(e).backgroundColor')
  if width>700:
   toggle.hover();page.wait_for_timeout(100);assert opacity.evaluate('e=>getComputedStyle(e).backgroundColor')==toggle.evaluate('e=>getComputedStyle(e).backgroundColor');toggle.click();page.wait_for_timeout(250);assert 'open' in (get('#__vwb_opacity_panel').get_attribute('class') or ''),get('#__vwb_opacity_panel').get_attribute('class');toggle.click()
   get('#__vwb_toggle').click();assert get('#__vwb_tabs').is_visible();assert get('#__vwb_pseudo').is_visible();assert get('#__vwb_media').is_visible()
  assert not errors,errors;page.close()
 b.close()
print('PASS URL resizing/reset/minimum, opacity and navigation chrome')
