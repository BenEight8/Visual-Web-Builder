from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=b.new_page(viewport={'width':1500,'height':750});page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('''<html style="scroll-behavior:smooth"><body><main id="main"><section id="section"><p id="visible">Alpha text</p><div style="height:1300px"></div><p id="far">Bottom child</p><div style="height:900px"></div></section></main></body></html>''')
  page.evaluate('''()=>{let m=new Map([['__vwb_panel_width_v1','624'],['__vwb_collapsed','1']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.historyCalls=[];window.historyDelay=0;window.fetch=async (u,o)=>{if(u.endsWith('/__vwb/undo')||u.endsWith('/__vwb/redo')){historyCalls.push(u);await new Promise(r=>setTimeout(r,historyDelay));return new Response(JSON.stringify({ok:true,canUndo:true,canRedo:true,workspaceChange:{kind:'style',saved:true},version:historyCalls.length}));}return new Response(JSON.stringify({ok:true,canUndo:true,canRedo:true,items:[]}));};window.EventSource=class{addEventListener(){}close(){}};}''')
  cfg={'panelWidth':1480,'panelHeight':400,'extensionVersion':'1.1.2-dev.36','phpPreview':mode=='php'}
  script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1).replace('  function resetPanelWidth(){','  window.testPanelWidth=setPanelPreferredWidth;\n  function resetPanelWidth(){').replace('  async function performHistory(kind){','  window.testHistory=performHistory;\n  async function performHistory(kind){')
  page.add_script_tag(content=script);page.wait_for_timeout(700)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  for w,h in ((624,750),(624,470),(1150,600),(520,420)):
   page.set_viewport_size({'width':1500,'height':h});page.evaluate('(w)=>testPanelWidth(w)',w);page.wait_for_timeout(280)
   get('#__vwb_search_toggle').click();inp=get('#__vwb_search_input');pop=get('#__vwb_search_panel')
   assert inp.evaluate('e=>e.getRootNode().activeElement===e'),(mode,w,h,'autofocus')
   page.keyboard.type('opacity');page.wait_for_timeout(280);assert inp.input_value()=='opacity',(mode,w,h,inp.input_value())
   r=pop.bounding_box();assert r['y']>=7 and r['y']+r['height']<=h-7,(mode,w,h,r)
   assert 'opacity' in pop.inner_text().lower();get('#__vwb_search_clear').click();page.keyboard.press('Escape');page.wait_for_timeout(220)
  # With sufficient space, the results sit directly above the panel, even
  # when overlapping the URL or zoom dock.
  page.set_viewport_size({'width':1500,'height':750});page.evaluate('testPanelWidth(1450)');page.wait_for_timeout(300)
  get('#__vwb_search_toggle').click();page.wait_for_timeout(350)
  r=pop.bounding_box();panel=get('#__vwb_root').bounding_box();gap=panel['y']-r['y']-r['height'];assert 6<=gap<=10,(mode,'popup gap',gap,r,panel)
  # At least one dock is actually overlapped, and popup is painted above it.
  overlap=False
  for dock in ('#__vwb_url_dock','#__vwb_zoom_dock'):
   d=get(dock).bounding_box();l=max(r['x'],d['x']);t=max(r['y'],d['y']);rr=min(r['x']+r['width'],d['x']+d['width']);bb=min(r['y']+r['height'],d['y']+d['height'])
   if rr>l+2 and bb>t+2:
    overlap=True;assert pop.evaluate('(e,p)=>e.contains(e.getRootNode().elementFromPoint(...p))',[(l+rr)/2,(t+bb)/2]),(mode,'dock occludes results')
  assert overlap,(mode,'test did not exercise dock overlap')
  page.keyboard.press('Escape');page.wait_for_timeout(220)
  # Expanded VWB in a short viewport: the popup may overlap the panel but not the screen edge.
  page.set_viewport_size({'width':1500,'height':470});page.evaluate('testPanelWidth(624)');page.wait_for_timeout(250);get('#__vwb_collapse').click();page.wait_for_timeout(450);get('#__vwb_search_toggle').click();page.keyboard.type('display');page.wait_for_timeout(250);assert inp.input_value()=='display';r=pop.bounding_box();assert r['y']>=7 and r['y']+r['height']<=463,(mode,'expanded search bounds',r);get('#__vwb_search_clear').click();page.keyboard.press('Escape');page.wait_for_timeout(220);get('#__vwb_collapse').click();page.wait_for_timeout(420)
  page.set_viewport_size({'width':1900,'height':900});page.evaluate('testPanelWidth(1480)');page.wait_for_timeout(250);get('#__vwb_search_toggle').click();page.keyboard.type('color');page.evaluate('testPanelWidth(624)');page.wait_for_timeout(300);assert inp.evaluate('e=>e.getRootNode().activeElement===e');page.keyboard.type(' blue');assert inp.input_value()=='color blue';get('#__vwb_search_clear').click();page.keyboard.press('Escape');page.wait_for_timeout(200)
  page.evaluate('testPanelWidth(900)');page.wait_for_timeout(250);get('#__vwb_dom_search').click();page.wait_for_timeout(150);get('#__vwb_dom_search_results button[role=option]').filter(has_text='p#far').click();page.wait_for_timeout(200);page.mouse.move(8,100);page.wait_for_timeout(150)
  origin=page.evaluate('scrollY');parent=get('.__vwb_crumb').filter(has_text='section#section');parent.hover();page.wait_for_timeout(160);assert page.evaluate('scrollY')!=origin,(mode,'hover',origin)
  page.evaluate('''()=>{window.historyDelay=180;void testHistory('undo');void testHistory('redo')}''');page.wait_for_timeout(400);assert len(page.evaluate('historyCalls'))==1,(mode,'overlapping history',page.evaluate('historyCalls'));assert page.evaluate('scrollY')==origin,(mode,'history captured preview instead of real position',origin,page.evaluate('scrollY'))
  page.mouse.move(8,100);page.wait_for_timeout(100);parent.evaluate("e=>e.dispatchEvent(new PointerEvent('pointerenter',{clientX:0,clientY:0}))");page.wait_for_timeout(120);assert page.evaluate('scrollY')==origin,(mode,'stationary layout enter',origin,page.evaluate('scrollY'))
  parent.hover();page.wait_for_timeout(150);assert page.evaluate('scrollY')!=origin;page.mouse.move(8,100);page.wait_for_timeout(150);assert page.evaluate('scrollY')==origin
  # Select a parent with multiple children, open and close the list without
  # moving the pointer. The tooltip must return on the same button.
  parent.click();page.wait_for_timeout(200);toggle=get('#__vwb_child_toggle');tip=get('#__vwb_crumb_info');children=get('#__vwb_children_panel')
  toggle.hover();page.wait_for_timeout(200);assert 'show' in (tip.get_attribute('class') or '')
  toggle.click();page.wait_for_timeout(260);assert 'open' in (children.get_attribute('class') or '')
  toggle.click();page.wait_for_timeout(300);assert 'open' not in (children.get_attribute('class') or '')
  assert 'show' in (tip.get_attribute('class') or '') and 'explorer les enfants' in tip.inner_text(),(mode,'tooltip not restored',tip.inner_text(),tip.get_attribute('class'))
  page.mouse.move(8,100);page.wait_for_timeout(200);assert 'show' not in (tip.get_attribute('class') or '')
  assert not errors,errors
  print('PASS',mode,'immediate typing, 4 viewport sizes, focus after reparent, history serialization, temporary preview restored',flush=True);page.close()
 b.close()
