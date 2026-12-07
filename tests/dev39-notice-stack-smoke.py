from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text().replace('  const noticeObserver=new MutationObserver','  window.testNotice=text=>{notice.textContent=text;};\n  const noticeObserver=new MutationObserver',1)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode,w,h in [('html',1350,900),('php',720,600)]:
  page=b.new_page(viewport={'width':w,'height':h});page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body><h1>Test</h1></body></html>');page.evaluate('''()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
  cfg={'panelWidth':1300,'panelHeight':400,'extensionVersion':'1.1.2-dev.39','phpPreview':mode=='php'}
  page.add_script_tag(content=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1));page.wait_for_timeout(450)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  bar=get('#__vwb_statusbar');msg=get('#__vwb_notice_message');timer=get('#__vwb_notice_timer');stack=get('#__vwb_notice_stack');cards=stack.locator('.present');details=get('#__vwb_notice_details');count=stack.locator('.__vwb_notice_stack_count')
  def notify(text):page.evaluate('(s)=>testNotice(s)',text);page.wait_for_timeout(35)
  def remaining():return float(timer.text_content().split()[0])
  def drag(delta):
   r=bar.bounding_box();x=r['x']+r['width']/2;y=r['y']+min(25,r['height']/2)
   page.mouse.move(x,y);page.mouse.down();page.mouse.move(x,y+delta,steps=12);page.mouse.up();page.mouse.move(8,h-8);page.wait_for_timeout(650)
  page.mouse.move(8,h-8);notify('⚠ Notification 0');page.wait_for_timeout(350);r=bar.bounding_box();old=remaining()
  for i in range(1,8):notify(f'⚠ Notification {i}')
  notify('⚠ Notification 3');page.wait_for_timeout(400)
  assert msg.inner_text()=='⚠ Notification 0' and cards.count()==3 and count.inner_text()=='7 notifications en attente'
  assert [c.text_content() for c in cards.all()]==[f'⚠ Notification {i}' for i in range(1,4)]
  assert stack.is_visible() and stack.evaluate('e=>getComputedStyle(e).pointerEvents')=='none'
  assert stack.locator('button,#__vwb_notice_timer,#__vwb_notice_progress').count()==0
  assert all(abs(r[k]-bar.bounding_box()[k])<1 for k in r),(r,bar.bounding_box())
  assert remaining()<old
  notify('⚠ Notification 0');assert remaining()>4.2
  assert cards.first.bounding_box()['y']+cards.first.bounding_box()['height']>r['y']+r['height']+6
  if mode=='html':page.screenshot(path='/tmp/vwb39-stack.png')
  drag(160);assert 'expanded' in bar.get_attribute('class') and not stack.is_visible()
  rr=bar.bounding_box();assert abs(rr['y']+rr['height']/2-h/2)<3,rr
  assert '7 notifications en attente' in details.inner_text()
  old=remaining();notify('⚠ Notification 8');notify('⚠ Notification 8');page.wait_for_timeout(4600)
  assert msg.inner_text()=='⚠ Notification 0' and remaining()==old and not stack.is_visible()
  assert '8 notifications en attente' in details.inner_text()
  if mode=='html':page.screenshot(path='/tmp/vwb39-expanded.png')
  notify('⚠ Notification 0');assert remaining()>=4.3 and 'expanded' in bar.get_attribute('class')
  drag(-160);assert 'expanded' not in bar.get_attribute('class') and stack.is_visible() and count.inner_text()=='8 notifications en attente'
  page.wait_for_function("document.querySelector('vwb-isolated-root').shadowRoot.querySelector('#__vwb_notice_message').textContent==='⚠ Notification 1'",timeout=6500)
  assert remaining()>4.0 and count.inner_text()=='7 notifications en attente'
  for i in range(1,9):
   assert msg.inner_text()==f'⚠ Notification {i}',(i,msg.inner_text())
   get('#__vwb_notice_close').click();page.mouse.move(8,h-8);page.wait_for_timeout(450)
  assert bar.is_hidden() and stack.is_hidden() and cards.count()==0
  assert not errors,errors
  print('PASS',mode,w,h,'FIFO (8 queued), dedup, passive deck, expansion pause, collapse, promotion, all dismissed',flush=True);page.close()
 b.close()
