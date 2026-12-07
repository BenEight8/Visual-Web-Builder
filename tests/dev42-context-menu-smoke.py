from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('php','html'):
  page=b.new_page(viewport={'width':1450,'height':920}); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body style="margin:20px;min-height:850px"><h1 id="target" data-vwb-node="target">Test VWB</h1></body></html>')
  page.evaluate('''()=>{let m=new Map([['__vwb_edit_mode','0'],['__vwb_php_inspect','0']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
  cfg={'panelWidth':1300,'panelHeight':400,'extensionVersion':'1.1.2-dev.42','phpPreview':mode=='php'}
  page.add_script_tag(content=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1));page.wait_for_timeout(500)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  menu=get('#__vwb_page_menu'); subtitle=menu.locator('.vwb-pm-heading small');toggle=get('#__vwb_toggle')
  assert 'OFF' in toggle.inner_text()
  for x,y in [(600,220),(45,38)]:
   page.mouse.click(x,y,button='right');assert menu.is_visible(); text=subtitle.inner_text();print(mode,'OFF',x,y,text,flush=True)
   if mode=='php': assert text=='Commandes générales',text
   assert menu.get_by_text('Recharger l’aperçu',exact=True).count()==1
   page.keyboard.press('Escape')
  toggle.click();page.wait_for_timeout(250);assert 'ON' in toggle.inner_text()
  page.mouse.click(600,220,button='right');assert menu.is_visible();text=subtitle.inner_text();print(mode,'ON blank',text,flush=True)
  if mode=='php': assert text=='Aucun élément sélectionné · commandes générales',text
  page.keyboard.press('Escape');page.mouse.click(45,38,button='right');assert menu.is_visible(); print(mode,'ON target',subtitle.inner_text(),flush=True);assert 'h1' in subtitle.inner_text();assert not errors,errors
  page.close()
 b.close()
