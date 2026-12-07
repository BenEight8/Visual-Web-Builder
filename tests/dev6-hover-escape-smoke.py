from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode,w in [('html',720),('php',1350),('html',1350),('php',720)]:
  page=b.new_page(viewport={'width':w+60,'height':940});page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(f'<body style="margin:0"><iframe id="preview" style="width:{w}px;height:900px;border:0;display:block"></iframe><div>Outside</div></body>')
  page.evaluate("window.watchMessages=[];window.addEventListener('message',e=>{if(e.data?.__vwbHost?.startsWith('hover-watch'))watchMessages.push(e.data)})")
  f=page.frame_locator('#preview');frame=page.frames[1]
  frame.set_content('<html><body style="margin:0"><h1 id="first" style="position:absolute;top:100px;left:30px;width:220px;height:80px;margin:0">First target</h1><h2 id="second" style="position:absolute;top:220px;left:30px;width:220px;height:80px;margin:0">Second target</h2></body></html>')
  frame.evaluate('''()=>{Object.defineProperty(navigator,'platform',{value:'MacIntel'});let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
  cfg={'panelWidth':1480,'panelHeight':400,'extensionVersion':'1.1.2-dev.6','phpPreview':mode=='php'}
  frame.add_script_tag(content=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1));page.wait_for_timeout(300)
  get=lambda s:f.locator('vwb-isolated-root').locator(s)
  hover=get('#__vwb_hover_box');info=get('#__vwb_hover_info');selected=get('#__vwb_box')
  def anim():return hover.evaluate('e=>e.getAnimations({subtree:true}).filter(a=>a.animationName==="__vwb_clockwise_dashes").map(a=>a.currentTime)[0]')
  for target,y in [('first',130),('second',250)]:
   f.locator('#first').click(position={'x':40,'y':20});page.mouse.move(110,y);page.wait_for_timeout(400)
   assert hover.is_visible() and info.is_visible() and selected.is_visible(),(mode,w,target,errors)
   assert target in info.inner_text(),info.inner_text();before=anim();page.keyboard.press('Escape');page.wait_for_timeout(120)
   assert selected.is_hidden() and hover.is_visible() and info.is_visible(),(mode,w,target,errors)
   assert target in info.inner_text() and anim()>before,(target,info.inner_text(),before,anim());page.wait_for_timeout(350)
   assert hover.is_visible() and info.is_visible()
  assert page.evaluate('watchMessages.some(m=>m.__vwbHost==="hover-watch"&&m.width>0)')
  page.wait_for_timeout(5000);assert hover.is_visible() and info.is_visible()
  f.locator('#first').click(position={'x':40,'y':20});page.mouse.move(110,135);page.wait_for_timeout(350)
  # Simulate the native exit message as if OS reported a location outside while no browser mouse event arrived.
  page.evaluate("document.querySelector('iframe').contentWindow.postMessage({__vwbHostCommand:'clear-page-hover'},'*')");page.wait_for_timeout(120)
  assert hover.is_hidden() and info.is_hidden() and selected.is_visible();assert page.evaluate('watchMessages.at(-1).__vwbHost==="hover-watch-stop"')
  page.mouse.move(120,135);page.wait_for_timeout(350);assert hover.is_visible() and info.is_visible()
  page.mouse.move(w+20,135);page.wait_for_timeout(180);assert hover.is_hidden() and info.is_hidden() and selected.is_visible()
  assert not errors,errors;print('PASS',mode,w,'Escape same/different element, animation continuity, stationary, simulated native exit, reentry, true iframe exit',flush=True);page.close()
 b.close()
