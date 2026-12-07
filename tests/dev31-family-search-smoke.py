"""Deep family trail and full command row at the widths of the reported issue."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=b.new_page(viewport={'width':1500,'height':900});page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body><section><ul><li><ul><li><ul><li id="leaf" style="width:220px">Leaf</li></ul></li></ul></li></ul></section></body></html>')
  page.evaluate('''()=>{let m=new Map([['__vwb_panel_width_v1','1350'],['__vwb_collapsed','1']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
  cfg={'panelWidth':1480,'panelHeight':400,'extensionVersion':'1.1.2-dev.31','phpPreview':mode=='php'}
  script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1).replace('  function resetPanelWidth(){','  window.testPanelWidth=setPanelPreferredWidth;\n  function resetPanelWidth(){')
  page.add_script_tag(content=script);page.wait_for_timeout(650)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  page.locator('#leaf').click();page.wait_for_timeout(150)
  btn=get('#__vwb_dom_search');trail=get('#__vwb_breadcrumbs');pop=get('#__vwb_dom_search_panel');brand=get('#__vwb_brand')
  assert btn.evaluate('e=>e.parentElement.id')=='__vwb_family_row'
  for w in (1480,1350,1120,980,900,680,520):
   page.evaluate('(w)=>testPanelWidth(w)',w);page.wait_for_timeout(240)
   a,t,br=[e.bounding_box() for e in (btn,trail,brand)]
   assert a['x']+a['width']<=t['x']+1,(mode,w,a,t)
   assert abs(a['y']+a['height']/2-t['y']-t['height']/2)<=2,(mode,w,a,t)
   if '__vwb_header_wrap' in get('#__vwb_root').get_attribute('class'):assert a['y']>=br['y']+br['height']-1,(mode,w,a,br)
   btn.click();page.wait_for_timeout(120);assert pop.evaluate("e=>e.classList.contains('open')")
   inp=pop.locator('input');inp.fill('leaf');page.wait_for_timeout(100);assert 'leaf' in pop.inner_text();inp.press('Escape');page.wait_for_timeout(120)
   boxes=get('#__vwb_top').evaluate('''top=>{let r=top.getBoundingClientRect();const a=top.querySelector('#__vwb_actions');return {left:r.left,right:r.right,height:r.height,actionWidth:a.clientWidth,scrollWidth:a.scrollWidth,buttons:[...a.querySelectorAll('button')].filter(e=>e.getBoundingClientRect().width>0).map(e=>{let r=e.getBoundingClientRect();return [e.id,r.left,r.right]})}}''')
   assert all(x[1]>=boxes['left']-1 and x[2]<=boxes['right']+1 for x in boxes['buttons']),(mode,w,boxes)
   assert boxes['scrollWidth']<=boxes['actionWidth']+2,(mode,w,boxes)
  page.locator('#leaf').click();page.keyboard.press('Escape');page.wait_for_timeout(120)
  assert trail.locator('.current').count()==0
  btn.click();page.wait_for_timeout(150);assert pop.evaluate("e=>e.classList.contains('open')");pop.locator('input').press('Escape')
  print('PASS',mode,'deep trail, all command buttons inside panel at seven widths',flush=True)
  assert not errors,errors;page.close()
 b.close()
