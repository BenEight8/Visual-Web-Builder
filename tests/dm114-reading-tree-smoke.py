"""Read-only tree: hover stays temporary; result click and Enter are no-ops."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=b.new_page(viewport={'width':1450,'height':940});page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body><main id="main"><h1 id="one">Alpha</h1><p id="two">Beta</p></main></body></html>')
  page.evaluate('''()=>{let m=new Map([['__vwb_edit_mode','0'],['__vwb_php_inspect','0']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
  cfg={'panelWidth':1380,'panelHeight':400,'extensionVersion':'1.1.4-dev.22','phpPreview':mode=='php'}
  page.add_script_tag(content=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1));page.wait_for_timeout(350)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  assert 'OFF' in get('#__vwb_toggle').inner_text()
  get('#__vwb_dom_search').click();page.wait_for_timeout(200)
  menu=get('#__vwb_dom_search_panel');preview=get('#__vwb_preview_box');row=get('button[role=option]').filter(has_text='h1#one');row.hover();assert preview.is_visible();row.click();assert menu.is_visible() and preview.is_visible();assert not page.locator('#one').evaluate('e=>e.classList.contains("__vwb_selected")');page.keyboard.press('Enter');assert menu.is_visible();page.mouse.move(10,10);page.wait_for_timeout(150);assert preview.is_hidden();assert menu.is_visible()
  toggle=get('.vwb-dom-tree-toggle[aria-label$="main#main"]');toggle.click();assert row.count()==0;toggle.click();row.wait_for()
  page.keyboard.press('Escape');assert preview.is_hidden();get('#__vwb_toggle').click();page.wait_for_timeout(150);assert 'ON' in get('#__vwb_toggle').inner_text();get('#__vwb_dom_search').click();row.click();assert page.locator('#one').evaluate('e=>e.classList.contains("__vwb_selected")');assert not menu.evaluate('e=>e.classList.contains("open")');assert not errors,errors
  print('PASS classic',mode,'hover, click no-op, Enter no-op, exit cleanup, branch toggles, ON selection',flush=True);page.close()
 b.close()
