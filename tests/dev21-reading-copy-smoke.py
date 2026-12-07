"""Chromium: actual pointer/keyboard gestures, simulated clipboard and VS Code host."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=b.new_page(viewport={'width':1500,'height':1000});page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<iframe id="preview" style="width:1400px;height:930px;border:0"></iframe>')
  page.evaluate('''()=>{window.copies=[];window.addEventListener('message',e=>{if(e.source!==document.querySelector('iframe').contentWindow||e.data?.__vwbHost!=='clipboard-copy')return;copies.push(e.data.value);e.source.postMessage({__vwbHostCommand:'clipboard-result',id:e.data.id,ok:true},'*')})}''')
  frame=page.frames[1]
  frame.set_content('<html><body style="margin:20px"><h1 id="one">Alpha Bravo Charlie</h1><p id="two">Second line</p><input id="field" value="Field selection"><input id="secret" type="password" value="secret"></body></html>')
  frame.evaluate('''()=>{let m=new Map([['__vwb_edit_mode','0'],['__vwb_php_inspect','0']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};window.nativeCopies=[];window.nativeAllowed=false;Object.defineProperty(navigator,'clipboard',{value:{writeText(v){if(!window.nativeAllowed)return Promise.reject(Error('denied'));nativeCopies.push(v);return Promise.resolve()}}});}''')
  cfg={'panelWidth':1480,'panelHeight':400,'extensionVersion':'1.1.2-dev.21','phpPreview':mode=='php'}
  frame.add_script_tag(content=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1));page.wait_for_timeout(500)
  get=lambda s:frame.locator('vwb-isolated-root').locator(s)
  assert 'OFF' in get('#__vwb_toggle').inner_text()
  heading=frame.locator('#one')
  def select_word():
   heading.dblclick(position={'x':20,'y':15});assert frame.evaluate('getSelection().toString()')=='Alpha'
  # Actual Ctrl and Cmd events, denial of native clipboard then host fallback.
  for key in ('Control+c','Meta+c'):
   select_word();page.keyboard.press(key);page.wait_for_timeout(150)
  assert page.evaluate('copies')==['Alpha','Alpha'],(mode,page.evaluate('copies'))
  # Right-click preserves the selected substring and copies it, not full text.
  select_word();heading.click(button='right',position={'x':20,'y':15});item=get('#__vwb_page_menu button').filter(has_text='Copier le texte sélectionné');assert item.count()==1;item.click();page.wait_for_timeout(150);assert page.evaluate('copies')==['Alpha']*3
  frame.locator('#two').click();frame.locator('#two').click(button='right');assert item.count()==0;page.keyboard.press('Escape')
  # Native clipboard success should not call the host.
  frame.evaluate('window.nativeAllowed=true');select_word();page.keyboard.press('Control+c');page.wait_for_timeout(100);assert frame.evaluate('nativeCopies')==['Alpha'];assert len(page.evaluate('copies'))==3
  # Field selection: only selected characters. Passwords never use new bridge.
  field=frame.locator('#field');field.click();field.evaluate('e=>e.setSelectionRange(0,5)');page.keyboard.press('Control+c');page.wait_for_timeout(100);assert frame.evaluate('nativeCopies')==['Alpha','Field']
  secret=frame.locator('#secret');secret.click();secret.evaluate('e=>e.select()');page.keyboard.press('Control+c');page.wait_for_timeout(100);assert frame.evaluate('nativeCopies')==['Alpha','Field']
  # Loupe has no change of scale during actual open/close; search still works.
  toggle=get('#__vwb_search_toggle');toggle.click();page.wait_for_timeout(300);assert get('#__vwb_search_panel').is_visible();assert toggle.evaluate('e=>getComputedStyle(e).transform')=='none';assert toggle.locator('svg').evaluate('e=>getComputedStyle(e).transform')=='none';get('#__vwb_search_input').fill('opacity');page.wait_for_timeout(150);assert 'opacity' in get('#__vwb_search_panel').inner_text().lower();get('#__vwb_search_input').press('Escape')
  # Editing mode still keeps its original inspection context, no reading copy.
  get('#__vwb_toggle').click();page.wait_for_timeout(250);assert 'ON' in get('#__vwb_toggle').inner_text();r=heading.bounding_box();page.mouse.click(r['x']+20,r['y']+15,button='right');assert item.count()==0
  assert not errors,errors
  page.close();print('PASS',mode,'reading copy via Ctrl/Cmd, context menu, browser and host paths, fields, password guard, CSS search',flush=True)
 b.close()
