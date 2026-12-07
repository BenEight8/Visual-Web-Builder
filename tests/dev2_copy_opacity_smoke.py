from pathlib import Path
from playwright.sync_api import sync_playwright
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width,alpha in [(1350,.25),(720,.57),(490,.1)]:
  page=b.new_page(viewport={'width':width,'height':850});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><head></head><body><h1>Hello</h1></body></html>');page.evaluate("location.hash='long-address-'.repeat(15)");page.evaluate('''alpha=>{let m=new Map([['__vwb_ui_opacity_v1',String(Math.round(alpha*100))]]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response('{}',{status:200});window.copies=[];window.failCopy=false;Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{if(window.failCopy)throw Error('fail');window.copies.push(t)}}});document.execCommand=()=>false;}''',alpha);page.add_script_tag(content=rt);page.wait_for_timeout(400)
  get=lambda sel:page.locator('vwb-isolated-root').locator(sel)
  page.evaluate('''()=>{window.samples=[];window.sample=true;const tick=()=>{const h=document.querySelector('vwb-isolated-root').shadowRoot;window.samples.push(['#__vwb_url_dock','#__vwb_zoom_dock'].map(x=>+getComputedStyle(h.querySelector(x)).opacity));if(window.sample)requestAnimationFrame(tick)};requestAnimationFrame(tick)}''')
  get('#__vwb_hide').evaluate('e=>e.click()');page.wait_for_timeout(520)
  # FAB uses pointerup, not a click handler; dispatch actual pointer interaction.
  get('#__vwb_fab').click(force=True);page.wait_for_timeout(900)
  samples=page.evaluate('()=>{window.sample=false;return window.samples}');assert len(samples)>20
  assert max(abs(v-alpha) for row in samples for v in row)<.012,(width,alpha,min(min(x) for x in samples),max(max(x) for x in samples))
  assert get('#__vwb_root').is_visible()
  print('opacity',width,alpha,len(samples),flush=True)
  if width==1350:
   btn=get('[data-url="copy"]');tip=get('#__vwb_dock_tip');hover=get('#__vwb_action_tip');btn.hover();page.wait_for_timeout(240);assert hover.evaluate('e=>getComputedStyle(e).visibility')=='visible';btn.click();page.wait_for_timeout(50);assert tip.get_attribute('data-copy-level')=='1';assert hover.evaluate('e=>getComputedStyle(e).visibility')=='hidden';btn.click();page.wait_for_timeout(100);assert tip.get_attribute('data-copy-level')=='1';assert len(page.evaluate('window.copies'))==2
   for level in range(2,26):
    page.wait_for_timeout(2300 if level>10 else 2000 if level>4 else 1600)
    assert tip.evaluate('e=>getComputedStyle(e).visibility')=='hidden',(level,tip.inner_text())
    assert hover.evaluate('e=>getComputedStyle(e).visibility')=='hidden'
    btn.click();page.wait_for_timeout(80);assert tip.get_attribute('data-copy-level')==str(level),(level,tip.inner_text());assert hover.evaluate('e=>getComputedStyle(e).visibility')=='hidden';print('copy',level,flush=True)
   btn.click();page.wait_for_timeout(50);assert tip.get_attribute('data-copy-level')=='25'
   page.wait_for_timeout(2300);page.mouse.move(400,100);btn.hover();page.wait_for_timeout(240);assert hover.evaluate('e=>getComputedStyle(e).visibility')=='visible'
   page.wait_for_timeout(1850);btn.click();page.wait_for_timeout(80);assert tip.get_attribute('data-copy-level')=='1'
   page.wait_for_timeout(1600)
   address=get('.vwb-url-value');address.hover();page.wait_for_timeout(220);assert hover.evaluate('e=>getComputedStyle(e).visibility')=='visible';assert hover.inner_text()==page.url
   page.mouse.move(400,100);page.wait_for_timeout(220);address.focus();page.wait_for_timeout(220);assert hover.evaluate('e=>getComputedStyle(e).visibility')=='hidden'
   page.evaluate('''()=>{window.failCopy=true;document.execCommand=()=>true;window.hoverFrames=[];window.trackHover=true;const h=document.querySelector('vwb-isolated-root').shadowRoot;const tick=()=>{const e=h.querySelector('#__vwb_action_tip');window.hoverFrames.push([e.textContent,getComputedStyle(e).visibility]);if(window.trackHover)requestAnimationFrame(tick)};requestAnimationFrame(tick)}''')
   btn.click();page.wait_for_timeout(200);assert tip.get_attribute('data-copy-level')=='2';assert hover.evaluate('e=>getComputedStyle(e).visibility')=='hidden';page.wait_for_timeout(1450)
   assert not any(t==page.url and v=='visible' for t,v in page.evaluate('()=>{window.trackHover=false;return window.hoverFrames}'))
   address.hover();page.wait_for_timeout(220);assert hover.evaluate('e=>getComputedStyle(e).visibility')=='visible';assert hover.inner_text()==page.url
   page.evaluate('document.execCommand=()=>false');btn.click();page.wait_for_timeout(100);assert tip.get_attribute('data-copy-tone')=='error';assert tip.get_attribute('data-copy-level')=='0';assert hover.evaluate('e=>getComputedStyle(e).visibility')=='hidden'
   print('PASS 4000ms reset; address hover only; fallback success and failure',flush=True)
  assert not errors,errors;page.close()
 b.close()
print('PASS opacity across animation; 25 copy levels, 4000ms reset, fallback and hover suppression')
