from pathlib import Path
from playwright.sync_api import sync_playwright
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in (1350,720):
  page=b.new_page(viewport={'width':width,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content('<h1 id="title" style="width:220px">Hello</h1><p style="height:1300px">Test</p>');page.evaluate("location.hash='url-path-'.repeat(10)");page.evaluate('''()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response('{}',{status:200});}''');page.add_script_tag(content=rt);page.wait_for_timeout(400)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  tip=get('#__vwb_action_tip');address=get('.vwb-url-value');address.hover();page.wait_for_timeout(250);assert tip.evaluate('e=>e.classList.contains("show")'),tip.inner_text()
  grip=get('.vwb-url-resize');r=grip.bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2
  page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+450,y,steps=8);page.mouse.up();page.wait_for_timeout(250)
  address.hover();page.wait_for_timeout(250);print('url field',width,address.bounding_box(),address.input_value(),tip.inner_text(),tip.evaluate('e=>e.classList.contains("show")'),flush=True)
  if width==1350:assert not tip.evaluate('e=>e.classList.contains("show")')
  # User navigates to a shorter address with pointer still over field.
  page.evaluate("location.hash='short'");page.wait_for_timeout(1250);assert not tip.evaluate('e=>e.classList.contains("show")')
  # HTML hover should also clear on genuine document exit and on subsequent scroll.
  page.locator('#title').click();page.locator('#title').hover();page.wait_for_timeout(350);assert get('#__vwb_hover_info').is_visible();page.evaluate("document.documentElement.dispatchEvent(new PointerEvent('pointerleave'))");page.wait_for_timeout(150);assert get('#__vwb_hover_info').is_hidden();assert get('#__vwb_hover_box').is_hidden();page.evaluate('window.scrollTo(0,20)');page.wait_for_timeout(150);assert get('#__vwb_hover_box').is_hidden();assert get('#__vwb_box').is_visible();assert not errors,errors;page.close()
 b.close()
print('PASS URL tooltip truncation, hover exit, scroll invalidation, selection retained')
