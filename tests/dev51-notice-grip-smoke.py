"""Short notification gestures and identical inside/outside grip illumination."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json, re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text().replace('  const noticeObserver=new MutationObserver','  window.testNotice=text=>{notice.textContent=text;};\n  const noticeObserver=new MutationObserver',1)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode,w,h in [('html',1500,900),('php',900,600)]:
  page=b.new_page(viewport={'width':w,'height':h});page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body><h1>Test</h1></body></html>')
  page.evaluate('''()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
  cfg={'panelWidth':w-6,'panelHeight':400,'extensionVersion':'1.1.2-dev.51','phpPreview':mode=='php'}
  page.add_script_tag(content=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1));page.wait_for_timeout(450)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  bar=get('#__vwb_statusbar');msg=get('#__vwb_notice_message');stack=get('#__vwb_notice_stack');details=get('#__vwb_notice_details');timer=get('#__vwb_notice_timer')
  def notify(text):page.evaluate('(s)=>testNotice(s)',text);page.wait_for_timeout(350)
  def expanded():return 'expanded' in bar.get_attribute('class')
  def drag(delta):
   r=bar.bounding_box();x=r['x']+r['width']/2;y=r['y']+min(25,r['height']/2)
   page.mouse.move(x,y);page.mouse.down();page.mouse.move(x,y+delta,steps=6);page.mouse.up();page.mouse.move(w-50,100);page.wait_for_timeout(550)
  notify('⚠ Règle CSS partagée');notify('⚠ Erreur de synchronisation CSS');assert stack.is_visible()
  drag(8);assert not expanded() and msg.inner_text()=='⚠ Règle CSS partagée'
  drag(-8);assert not expanded() and msg.inner_text()=='⚠ Règle CSS partagée'
  drag(50 if h>=800 else 38);r=bar.bounding_box();assert expanded() and abs(r['y']+r['height']/2-h/2)<3 and not stack.is_visible(),r
  assert details.get_attribute('aria-hidden')=='false';remaining=timer.text_content();page.wait_for_timeout(350);assert remaining==timer.text_content()
  drag(-8);assert expanded()
  drag(-50 if h>=800 else -38);assert not expanded() and stack.is_visible()
  drag(-24);assert msg.inner_text()=='⚠ Erreur de synchronisation CSS' and not expanded();assert float(timer.text_content().split()[0])>3.5
  drag(-24);assert bar.is_hidden()
  grip=get('#__vwb_width_grip');marker=grip.locator('span');root=get('#__vwb_root')
  assert 'inside' in grip.get_attribute('class')
  def sample():
   return marker.evaluate('''e=>{const b=getComputedStyle(e,'::before');return {p:Number(e.parentNode.style.getPropertyValue('--vwb-grip-proximity')),color:b.backgroundColor,shadow:b.boxShadow,width:b.width,hitbox:getComputedStyle(e).width}}''')
  def measure():
   g=grip.bounding_box();y=g['y']+g['height']*.75;results=[]
   for distance in (65,32,18,0):
    page.mouse.move(g['x']+g['width']+distance,y);page.wait_for_timeout(230);results.append(sample())
   assert results[0]['p']==0 and 0<results[1]['p']<results[2]['p']<results[3]['p']==1,results
   assert len(set(r['color'] for r in results))==4 and results[-1]['shadow']!=results[0]['shadow'],results
   assert all(r['width']=='3px' and r['hitbox']=='8px' for r in results),results
   return results
  inside=measure()
  r=marker.bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2;page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+105,y,steps=8);page.mouse.up();page.wait_for_timeout(450)
  assert 'inside' not in grip.get_attribute('class'),root.bounding_box()
  outside=measure();assert [r['p'] for r in inside]==[r['p'] for r in outside],(inside,outside)
  assert [r['color'] for r in inside]==[r['color'] for r in outside],(inside,outside)
  assert not errors,errors
  print('PASS',mode,w,h,'short expand/collapse, jitter, dismiss, FIFO, timer, identical grip paint and click target',flush=True);page.close()
 b.close()
