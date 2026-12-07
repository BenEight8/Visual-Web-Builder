"""Real-time start, then recovery when WAAPI's finished promise never settles."""
from pathlib import Path
from time import monotonic
from playwright.sync_api import sync_playwright
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for stall in (False,True):
  page=b.new_page(viewport={'width':1350,'height':900},reduced_motion='no-preference');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content('<h1>Title</h1>')
  page.evaluate('''()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response('{}',{status:200});Object.defineProperty(document,'hasFocus',{value:()=>false});}''')
  if stall:
   page.clock.install()
   page.evaluate('''()=>{const animate=Element.prototype.animate;Element.prototype.animate=function(...args){const a=animate.apply(this,args);if(this.classList.contains('vwb-brand-letter'))Object.defineProperty(a,'finished',{get:()=>new Promise(()=>{})});return a}}''')
   source=rt.replace('},nextBrandDelay(first));','},window.testBrandDelay=nextBrandDelay(first));').replace('completionTimer=setTimeout(complete,Math.ceil(Math.min(12500,Number.isFinite(endTime)?endTime:total)+450));','completionTimer=setTimeout(complete,window.testBrandDeadline=Math.ceil(Math.min(12500,Number.isFinite(endTime)?endTime:total)+450));')
  else:source=rt
  start=monotonic();page.add_script_tag(content=source)
  brand=page.locator('vwb-isolated-root').locator('#__vwb_brand_name')
  if not stall:
   page.wait_for_function('''()=>document.querySelector('vwb-isolated-root')?.shadowRoot?.querySelector('#__vwb_brand_name')?.hasAttribute('data-vwb-brand-effect')''',timeout=4500)
   elapsed=monotonic()-start
   assert 1.3<elapsed<4.5,elapsed
   print('PASS real-time automatic start without focus or pointer:',round(elapsed,2),'s',flush=True)
  else:
   page.clock.run_for(100);delay=page.evaluate('testBrandDelay');page.clock.fast_forward(int(delay)+5);assert brand.get_attribute('data-vwb-brand-effect');first=brand.get_attribute('data-vwb-brand-effect')
   deadline=page.evaluate('testBrandDeadline');page.clock.fast_forward(int(deadline)+10)
   assert brand.get_attribute('data-vwb-brand-effect') is None
   delay=page.evaluate('testBrandDelay');assert 4000<=delay<=28000
   page.clock.fast_forward(int(delay)+5);assert brand.get_attribute('data-vwb-brand-effect') not in (None,first)
   print('PASS automatic recovery from never-settling animation completion',flush=True)
  assert not errors,errors
  page.close()
 b.close()
