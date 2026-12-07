from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
from pin_test_support import test_pin, install_test_crypto
pin_code=test_pin()
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=b.new_page(viewport={'width':1450,'height':920});page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body><main><h1 id="target" data-vwb-node="target">Test VWB</h1><p id="same">A</p><p id="same">B</p><img><input></main></body></html>');page.evaluate('''()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,canUndo:false,canRedo:false,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
  install_test_crypto(page)
  cfg={'panelWidth':1300,'panelHeight':500,'extensionVersion':'1.1.2-dev.41','phpPreview':mode=='php'}
  page.add_script_tag(content=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1));page.wait_for_timeout(450)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  # The category tooltip must retain its layout coordinates during and after its animation.
  cat=get('button[data-tab="Essentiel"]');tip=get('#__vwb_category_tip');cat.scroll_into_view_if_needed();cat.hover();page.wait_for_timeout(540)
  assert 'show' in tip.get_attribute('class')
  def coords():return tip.evaluate('e=>[e.style.left,e.style.top]')
  first=coords();cat.click();page.wait_for_timeout(230);cat.click();page.wait_for_timeout(240);assert coords()==first,(first,coords())
  # Open a different category and click again immediately, before the entry animation completes.
  alt=get('button[data-tab="Position"]');alt.click();page.wait_for_timeout(40);before=coords();alt.click();page.wait_for_timeout(230);assert coords()==before,(before,coords())
  title=get('#__vwb_brand_name');letters=title.locator('.vwb-brand-letter')
  def pos(i):
   r=letters.nth(i).bounding_box();return r['x']+r['width']/2,r['y']+r['height']/2
  for i in [1,8,12]:page.mouse.click(*pos(i))
  page.mouse.move(*pos(1));page.mouse.down();page.wait_for_timeout(1650);page.mouse.up();page.wait_for_timeout(150);page.keyboard.type(pin_code);page.keyboard.press('Enter');page.wait_for_timeout(900)
  tab=get('button[data-tab="Développeur"]');tab.scroll_into_view_if_needed();tab.click();tools=get('#__vwb_developer_tools');demo=tools.locator('.dev-fixture');out=tools.locator('.dev-output').first;audit=tools.locator('.dev-output').last
  def click(name):tools.get_by_role('button',name=name,exact=True).click()
  click('Capturer avant');click('Responsive 320 px');assert demo.evaluate('e=>e.style.width')=='320px';click('Diff avant / après');assert 'width' in out.inner_text();click('Annuler prototype');assert demo.evaluate('e=>e.style.width')=='';click('Rétablir prototype');assert demo.evaluate('e=>e.style.width')=='320px';click('Réorganisation DOM');assert demo.locator('.dev-fixture-item').last.inner_text()=='Carte 1';click('Réinitialiser prototype');assert demo.locator('.dev-fixture-item').first.inner_text()=='Carte 1'
  click('IDs dupliqués');assert 'same × 2' in audit.inner_text();click('Images sans alt');assert 'Images sans attribut alt : 1' in audit.inner_text();click('Champs sans label');assert 'Champs potentiellement sans nom accessible : 1' in audit.inner_text();click('Chronométrer la recherche');assert 'Durée :' in audit.inner_text();click('DOM · statistiques');assert 'Profondeur maximale' in audit.inner_text()
  click('Pile de 20');page.wait_for_timeout(150);assert get('#__vwb_notice_stack .present').count()==3
  # Tests interactifs not intended to modify the original DOM.
  assert page.locator('main p').count()==2
  assert not errors,errors
  print('PASS',mode,'tooltip geometry, responsive, snapshot/diff, undo/redo, order, audits, stack',flush=True);page.close()
 b.close()
