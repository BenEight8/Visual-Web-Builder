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
  page.set_content('<html><body><main><h1 id="target" data-vwb-node="target">Test VWB</h1></main></body></html>');page.evaluate('''()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,canUndo:false,canRedo:false,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
  install_test_crypto(page)
  cfg={'panelWidth':1300,'panelHeight':400,'extensionVersion':'1.1.2-dev.40','phpPreview':mode=='php'}
  page.add_script_tag(content=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1));page.wait_for_timeout(500)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  title=get('#__vwb_brand_name');letters=title.locator('.vwb-brand-letter');tab=get('button[data-tab="Développeur"]');assert tab.count()==0,errors
  def pos(i):
   r=letters.nth(i).bounding_box();return r['x']+r['width']/2,r['y']+r['height']/2
  def click(i):page.mouse.click(*pos(i))
  def press(i,t):page.mouse.move(*pos(i));page.mouse.down();page.wait_for_timeout(t)
  click(8);click(12);press(1,1600);page.mouse.up();assert tab.count()==0
  click(1);click(8);click(12);press(1,650)
  assert tab.count()==0
  colors=title.evaluate("e=>[...e.querySelectorAll('.vwb-brand-letter')].map(x=>getComputedStyle(x).color)")
  assert colors[0]!=colors[-1],colors
  page.mouse.up();page.wait_for_timeout(200);assert tab.count()==0
  press(1,1600);page.mouse.up();page.wait_for_timeout(150);assert get('#__vwb_developer_pin').is_visible();page.keyboard.type(pin_code);page.keyboard.press('Enter');page.wait_for_timeout(900)
  assert tab.count()==1 and title.evaluate("e=>e.classList.contains('__vwb_developer_title')"),errors
  assert letters.first.evaluate('e=>getComputedStyle(e).color')==letters.last.evaluate('e=>getComputedStyle(e).color')
  assert get('#__vwb_tabs button[data-tab]').last.get_attribute('data-tab')=='Développeur'
  tab.scroll_into_view_if_needed();tab.click();get('#__vwb_developer_tools').get_by_role('button',name=re.compile('Lancer les')).click()
  fails=get('.dev-fail').all();print(mode,get('.dev-summary').inner_text(),[(f.locator('..').inner_text(),f.locator('..').get_attribute('title')) for f in fails],flush=True)
  assert not fails
  tab.click(button='right');assert not get('#__vwb_category_menu').is_visible()
  # The existing category ordering menu must never move a normal category after Developer.
  normal=get('button[data-tab="Essentiel"]');normal.scroll_into_view_if_needed();normal.click(button='right');get('#__vwb_category_menu').get_by_text('Placer en dernière position',exact=True).click();page.wait_for_timeout(300)
  assert get('#__vwb_tabs button[data-tab]').last.get_attribute('data-tab')=='Développeur'
  tab.scroll_into_view_if_needed();r=tab.bounding_box();page.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2);page.mouse.down();page.wait_for_timeout(900);page.mouse.move(r['x']-200,r['y']+r['height']/2,steps=8);page.mouse.up();assert get('#__vwb_tabs button[data-tab]').last.get_attribute('data-tab')=='Développeur'
  # Exercise real search and opacity controls.
  tools=get('#__vwb_developer_tools');tools.get_by_role('button',name='Recherche CSS',exact=True).click();page.wait_for_timeout(300);assert get('#__vwb_search_panel').is_visible();get('#__vwb_search_input').fill('opacity');page.wait_for_timeout(200);assert 'opacity' in get('#__vwb_search_panel').inner_text().lower();get('#__vwb_search_toggle').click();
  tools.get_by_role('button',name='Opacité',exact=True).click();page.wait_for_timeout(250);assert get('#__vwb_opacity_panel').is_visible();get('#__vwb_opacity_toggle').click()
  get('#__vwb_developer_tools').get_by_role('button',name='Pile de 8').click();page.wait_for_timeout(300);assert get('#__vwb_notice_stack .present').count()==3
  page.screenshot(path='/tmp/vwb40-'+mode+'.png')
  # Return to normal state with reverse progress; release early preserves it.
  press(1,700);assert title.evaluate("e=>e.classList.contains('__vwb_developer_title')");page.mouse.up();page.wait_for_timeout(80);assert tab.count()==1
  press(1,1600);page.mouse.up();page.wait_for_timeout(350);assert tab.count()==0 and get('#__vwb_developer_tools').count()==0
  assert not errors,errors
  print('PASS',mode,'secret, cancellation, red fill, fixed tab, diagnostics, notices, reverse',flush=True);page.close()
 b.close()
