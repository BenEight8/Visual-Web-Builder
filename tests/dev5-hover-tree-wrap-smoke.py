from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
long_id='a_very_long_identifier_without_spaces_'*5
long_text='Long text content with no truncation. '*5+'ENDING'
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode,w in [('html',720),('php',1350),('html',1350),('php',720)]:
  page=b.new_page(viewport={'width':w+60,'height':940});page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content(f'<body style="margin:0"><iframe id="preview" style="width:{w}px;height:900px;border:0;display:block"></iframe><div>Outside</div></body>')
  f=page.frame_locator('#preview');frame=page.frames[1]
  frame.set_content(f'<html><body style="margin:0"><main id="main"><section id="section"><article id="article"><div id="{long_id}"><p id="needle">{long_text}</p></div></article><p id="sibling">Sibling</p></section><aside id="aside">Aside</aside></main><h1 id="hover" style="position:absolute;top:105px;left:30px;width:220px;height:80px;margin:0">Hover target</h1></body></html>')
  frame.evaluate('''()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
  cfg={'panelWidth':1480,'panelHeight':400,'extensionVersion':'1.1.2-dev.5','phpPreview':mode=='php'}
  frame.add_script_tag(content=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1));page.wait_for_timeout(300)
  get=lambda s:f.locator('vwb-isolated-root').locator(s)
  hover=get('#__vwb_hover_box');info=get('#__vwb_hover_info');selected=get('#__vwb_box')
  f.locator('#hover').click(position={'x':40,'y':20});page.mouse.move(110,135);page.wait_for_timeout(400);assert hover.is_visible() and info.is_visible() and selected.is_visible(),(hover.is_visible(),info.is_visible(),selected.is_visible(),errors,frame.evaluate("[document.elementFromPoint(110,135)?.outerHTML.slice(0,200),document.hasFocus()]"))
  def anim_time():return hover.evaluate('e=>e.getAnimations({subtree:true}).filter(a=>a.animationName==="__vwb_clockwise_dashes").map(a=>a.currentTime)')
  before=anim_time();page.wait_for_timeout(5300);assert hover.is_visible() and info.is_visible() and selected.is_visible();after=anim_time();assert before and after and after[0]>before[0]+5000,(before,after)
  page.mouse.move(w+20,135);page.wait_for_timeout(180);assert hover.is_hidden() and info.is_hidden() and selected.is_visible()
  frame.evaluate("document.dispatchEvent(new Event('scroll'))");page.wait_for_timeout(100);assert hover.is_hidden()
  page.mouse.move(110,135);page.wait_for_timeout(350);assert hover.is_visible() and info.is_visible()
  page.evaluate("document.querySelector('iframe').contentWindow.postMessage({__vwbHostCommand:'clear-page-hover'},'*')");page.wait_for_timeout(120);assert hover.is_hidden() and info.is_hidden() and selected.is_visible()
  page.mouse.move(120,135);page.wait_for_timeout(350);assert hover.is_visible();frame.evaluate("window.dispatchEvent(new Event('blur'))");page.wait_for_timeout(120);assert hover.is_hidden() and selected.is_visible()
  get('#__vwb_dom_search').click();page.wait_for_timeout(200)
  toggle=get('.vwb-dom-tree-toggle[aria-label$="article#article"]')
  toggle.evaluate('e=>e.click()');ghost=get('.vwb-dom-tree-exiting');assert ghost.count()==1;h0=ghost.evaluate('e=>e.getBoundingClientRect().height');page.wait_for_timeout(65);h1=ghost.evaluate('e=>e.getBoundingClientRect().height');assert h0>h1>0,(h0,h1);page.wait_for_timeout(240);assert ghost.count()==0
  toggle.evaluate('e=>e.click()');leaf=get('.vwb-dom-tree-row').filter(has_text='p#needle');h0=leaf.evaluate('e=>e.getBoundingClientRect().height');page.wait_for_timeout(65);h1=leaf.evaluate('e=>e.getBoundingClientRect().height');page.wait_for_timeout(240);h2=leaf.evaluate('e=>e.getBoundingClientRect().height');assert h0<h1<=h2,(h0,h1,h2)
  path=get('button[role=option] .path').filter(has_text=long_id);detail=get('button[role=option] .detail').filter(has_text='ENDING');assert path.count()==1 and detail.count()==1
  def wrap(item):
   m=item.evaluate('e=>({w:e.clientWidth,sw:e.scrollWidth,h:e.clientHeight,lh:parseFloat(getComputedStyle(e).lineHeight),white:getComputedStyle(e).whiteSpace})');assert m['sw']<=m['w']+1 and m['h']>m['lh'] and m['white']=='normal',m
  wrap(path);wrap(detail)
  path.click();page.wait_for_timeout(180)
  crumb=get('.__vwb_crumb.current .__vwb_crumb_tag');assert long_id in crumb.inner_text();wrap(crumb)
  get('#__vwb_child_toggle').click();page.wait_for_timeout(300);label=get('#__vwb_children_panel .__vwb_child_row .label');assert 'ENDING' in label.inner_text();wrap(label)
  title=get('#__vwb_children_panel .head .title');assert long_id in title.inner_text();wrap(title)
  assert not errors,errors;print('PASS',mode,w,'stationary hover, actual iframe exit, host exit, reentry, animation and wrapping',flush=True);page.close()
 b.close()
