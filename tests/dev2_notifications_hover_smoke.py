from pathlib import Path
from playwright.sync_api import sync_playwright
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
rt=rt.replace('  const noticeObserver=new MutationObserver', '  window.testNotice=text=>{notice.textContent=text;};\n  const noticeObserver=new MutationObserver',1)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w in [720,1350]:
  page=b.new_page(viewport={'width':w,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<h1 id="target" style="width:220px">Title</h1><p style="height:1200px">Content</p>');page.evaluate('''()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response('{}',{status:200});}''');page.add_script_tag(content=rt);page.wait_for_timeout(450)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  bar=get('#__vwb_statusbar');msg=get('#__vwb_notice_message');close=get('#__vwb_notice_close')
  page.evaluate("testNotice('⚠ Première notification de test')");page.wait_for_timeout(400);assert bar.is_visible();r=bar.bounding_box();assert abs(r['y']-14)<1 and abs(r['x']+r['width']/2-w/2)<1,r
  # Clearing background sink or a routine save must not erase the visible toast.
  page.evaluate("testNotice('Enregistrement…')");page.wait_for_timeout(100);assert 'Première' in msg.inner_text()
  page.evaluate("testNotice('⚠ Deuxième notification de test')");page.wait_for_timeout(100);assert 'Première' in msg.inner_text()
  # Horizontal drag never changes stored position. Short vertical gesture springs back.
  x=r['x']+r['width']/2;y=r['y']+r['height']/2
  page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+55,y-5,steps=4);page.mouse.up();page.wait_for_timeout(350);r2=bar.bounding_box();assert abs(r2['x']-r['x'])<1 and abs(r2['y']-14)<1,r2
  # Swipe the body upward, no dedicated handle required.
  x=r2['x']+r2['width']/2;y=r2['y']+r2['height']-12
  page.mouse.move(x,y);page.mouse.down();page.mouse.move(x,1,steps=5);page.mouse.up();page.wait_for_timeout(700);assert 'Deuxième' in msg.inner_text(),msg.inner_text();assert abs(bar.bounding_box()['y']-14)<1
  close.click();page.wait_for_timeout(500);assert bar.is_hidden(), (bar.get_attribute('class'),msg.inner_text(),bar.evaluate('e=>[getComputedStyle(e).visibility,getComputedStyle(e).opacity]'))
  # No exit/focus event: stationary hover must persist, selected outline remains.
  page.locator('#target').click();page.mouse.move(500,120);page.locator('#target').hover();page.wait_for_timeout(400);assert get('#__vwb_hover_info').is_visible(), (page.locator('#target').bounding_box(),page.evaluate('document.elementFromPoint(42,40)?.outerHTML.slice(0,200)'),errors);assert get('#__vwb_box').is_visible()
  page.wait_for_timeout(5500);assert get('#__vwb_hover_info').is_visible();assert get('#__vwb_hover_box').is_visible();assert get('#__vwb_box').is_visible();page.evaluate("window.dispatchEvent(new Event('blur'))")
  page.evaluate("document.dispatchEvent(new Event('scroll'))");page.wait_for_timeout(150);assert get('#__vwb_hover_info').is_hidden();assert get('#__vwb_hover_box').is_hidden()
  page.mouse.move(500,120);page.locator('#target').hover();page.wait_for_timeout(350);assert get('#__vwb_hover_info').is_visible();page.evaluate("window.dispatchEvent(new Event('blur'))");page.wait_for_timeout(140);assert get('#__vwb_hover_info').is_hidden();assert get('#__vwb_box').is_visible()
  assert not errors,errors;print('PASS top notification, queue, swipe and fallback hover',w,flush=True);page.close()
 b.close()
