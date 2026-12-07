from pathlib import Path
from playwright.sync_api import sync_playwright
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
rt=rt.replace('  const noticeObserver=new MutationObserver', '  window.testNotice=text=>{notice.textContent=text;};\n  const noticeObserver=new MutationObserver',1)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for w,h in [(1350,900),(720,600)]:
  page=b.new_page(viewport={'width':w,'height':h});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<h1>Test</h1>');page.evaluate('''()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response('{}',{status:200});window.EventSource=class{addEventListener(){}close(){}};}''');page.add_script_tag(content=rt);page.wait_for_timeout(450)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  bar=get('#__vwb_statusbar');details=get('#__vwb_notice_details');close=get('#__vwb_notice_close')
  page.evaluate("testNotice('⚠ Déplacement impossible · Règle CSS partagée (input · 3 éléments).')");page.wait_for_timeout(450)
  assert bar.is_visible();r=bar.bounding_box();assert abs(r['y']-14)<2,r;assert details.get_attribute('aria-hidden')=='true'
  def drag(delta):
   r=bar.bounding_box();x=r['x']+r['width']/2;y=r['y']+min(25,r['height']/2)
   page.mouse.move(x,y);page.mouse.down();page.mouse.move(x,y+delta,steps=12);page.mouse.up();page.wait_for_timeout(450)
  drag(28);assert 'expanded' not in bar.get_attribute('class');assert abs(bar.bounding_box()['y']-14)<2
  drag(160);rr=bar.bounding_box();assert 'expanded' in bar.get_attribute('class');assert abs(rr['y']+rr['height']/2-h/2)<3,rr;assert rr['width']>=r['width'];assert rr['height']>r['height']+35;assert details.get_attribute('aria-hidden')=='false';assert 'classe unique' in details.inner_text()
  page.mouse.move(8,h-8);page.wait_for_timeout(4700);assert bar.is_visible()
  drag(-160);assert 'expanded' not in bar.get_attribute('class');assert abs(bar.bounding_box()['y']-14)<2
  close.click();page.wait_for_timeout(450);assert bar.is_hidden();assert not errors,errors
  print('PASS notice expand, center, pause, collapse, close',w,h,flush=True);page.close()
 b.close()
