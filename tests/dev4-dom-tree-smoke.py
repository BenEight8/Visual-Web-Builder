from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  for width in (720,1350):
   page=b.new_page(viewport={'width':width,'height':900});page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.set_content('<html><head><title>Tree</title></head><body><main id="main"><section id="section"><article id="article"><div id="deep"><p id="needle">Leaf</p></div></article><p id="sibling">Sibling</p></section><aside id="aside">Aside</aside></main></body></html>')
   page.evaluate('''()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
   cfg={'panelWidth':1480,'panelHeight':400,'extensionVersion':'1.1.2-dev.4','phpPreview':mode=='php'}
   page.add_script_tag(content=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1));page.wait_for_timeout(250)
   get=lambda s:page.locator('vwb-isolated-root').locator(s)
   get('#__vwb_dom_search').click();page.wait_for_timeout(200)
   rows=get('.vwb-dom-tree-row');labels=lambda:rows.evaluate_all('rs=>rs.map(r=>[r.querySelector(".path").textContent,Number(r.dataset.depth)])')
   assert labels()==[['main#main',0],['section#section',1],['article#article',2],['div#deep',3],['p#needle',4],['p#sibling',2],['aside#aside',1]],labels()
   get('.vwb-dom-tree-toggle[aria-label$="article#article"]').click();assert not any(x[0]=='p#needle' for x in labels());assert any(x[0]=='p#sibling' for x in labels())
   get('.vwb-dom-tree-toggle[aria-label$="section#section"]').click();assert labels()==[['main#main',0],['section#section',1],['aside#aside',1]]
   get('.vwb-dom-tree-toggle[aria-label$="section#section"]').click();assert not any(x[0]=='p#needle' for x in labels())
   inp=get('#__vwb_dom_search_panel input');inp.fill('#needle');assert labels()==[['main#main',0],['section#section',1],['article#article',2],['div#deep',3],['p#needle',4]],labels()
   assert get('.vwb-dom-tree-context').count()==4
   inp.fill('');assert not any(x[0]=='p#needle' for x in labels())
   get('.vwb-dom-tree-toggle[aria-label$="article#article"]').click();get('button[role=option]').filter(has_text='p#needle').click()
   assert page.locator('#needle').evaluate('(e)=>e.classList.contains("__vwb_selected")');assert not get('#__vwb_dom_search_panel').evaluate('e=>e.classList.contains("open")')
   page.keyboard.press('Escape');assert get('#__vwb_box').is_hidden()
   get('#__vwb_dom_search').click();inp.fill('#needle');page.keyboard.press('ArrowDown');page.keyboard.press('Enter');assert page.locator('#needle').evaluate('(e)=>e.classList.contains("__vwb_selected")')
   page.keyboard.press('Escape');assert get('#__vwb_box').is_hidden()
   assert get('label[data-field-prop=width] input[data-role=number]').is_disabled();assert not errors,errors
   page.close();print('PASS tree and Escape',mode,width,flush=True)
 b.close()
