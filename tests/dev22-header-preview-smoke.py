"""Chromium: actual hover of child elements, select option proxy and loading badge layout."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=b.new_page(viewport={'width':1500,'height':1000});page.set_default_timeout(3000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body style="margin:20px"><main id="main"><section id="section"><label>Classe <select id="player-class"><option>Guerrier</option><option>Magicien</option></select></label><p id="visible">Alpha text</p><div style="height:1200px"></div><p id="far">Bottom child</p></section></main></body></html>')
  page.evaluate('''()=>{let m=new Map([['__vwb_panel_width_v1','520']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
  cfg={'panelWidth':1480,'panelHeight':400,'extensionVersion':'1.1.2-dev.22','phpPreview':mode=='php'}
  page.add_script_tag(content=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1));page.wait_for_timeout(1700)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  root=get('#__vwb_root');u=get('#__vwb_url_dock');badge=get('#__vwb_loading');preview=get('#__vwb_preview_box');crumb=get('#__vwb_breadcrumbs');top=get('#__vwb_top');toggle=get('#__vwb_child_toggle');children=get('#__vwb_children_tree')
  assert badge.evaluate('e=>e.parentElement.id')=='__vwb_url_dock';assert not badge.is_visible()
  page.locator('#visible').click();page.wait_for_timeout(180)
  get('.__vwb_crumb').filter(has_text='section#section').click();page.wait_for_timeout(100);toggle.click();page.wait_for_timeout(250)
  for name in ('p#visible','p#far','p#visible','p#far'):
   row=children.locator('.__vwb_child_row').filter(has_text=name).first;row.hover();page.wait_for_timeout(220)
   assert preview.is_visible(),(mode,name,'no preview');r=preview.bounding_box();t=page.locator('#'+name[2:]).bounding_box();assert abs(r['y']-t['y'])<2,(mode,name,r,t)
  page.mouse.move(10,100);page.wait_for_timeout(150);assert not preview.is_visible(),(mode,'exit')
  page.evaluate('window.scrollTo(0,0)');label=children.locator('.__vwb_child_row').filter(has_text='label').first;label.locator('.twisty').click();page.wait_for_timeout(320)
  sel=children.locator('.__vwb_child_row').filter(has_text='select#player-class').first;sel.locator('.twisty').click();page.wait_for_timeout(320)
  opt=children.locator('.__vwb_child_row').filter(has_text='Magicien').first;opt.hover();page.wait_for_timeout(300);assert preview.is_visible();r=preview.bounding_box();t=page.locator('#player-class').bounding_box();assert abs(r['x']-t['x'])<2 and abs(r['width']-t['width'])<2,(r,t);assert 'contour du select' in get('#__vwb_crumb_info').inner_text()
  page.mouse.move(10,100);page.wait_for_timeout(150);assert not preview.is_visible()
  get('#__vwb_children_panel .head button').click();page.wait_for_timeout(250)
  assert crumb.bounding_box()['width']>root.bounding_box()['width']*.85,(crumb.bounding_box(),root.bounding_box())
  before=top.bounding_box();page.evaluate("window.postMessage({__vwbHostCommand:'quiet-loading-start'},'*')");page.wait_for_timeout(100)
  mid=badge.evaluate('e=>[getComputedStyle(e).opacity,getComputedStyle(e).transform]');page.wait_for_timeout(300);assert badge.is_visible();assert '~10%' in badge.inner_text();after=top.bounding_box();assert before==after,(before,after);r=badge.bounding_box();d=u.bounding_box();assert abs(r['x']+r['width']-d['x']-d['width'])<3 and r['y']+r['height']<d['y'];assert 0<float(mid[0])<1,mid
  u.locator('[data-url="compact"]').click();page.wait_for_timeout(350);assert badge.bounding_box()['width']<=u.bounding_box()['width'];assert badge.locator('.spin').evaluate('e=>getComputedStyle(e).display')=='none'
  page.evaluate("window.postMessage({__vwbHostCommand:'quiet-loading-dom'},'*')");page.wait_for_timeout(120);assert '~70%' in badge.inner_text();page.evaluate("window.postMessage({__vwbHostCommand:'quiet-complete'},'*')");page.wait_for_timeout(400);assert '100%' in badge.inner_text();page.wait_for_timeout(730);assert badge.evaluate('e=>e.classList.contains("fading")');page.wait_for_timeout(350);assert not badge.is_visible();assert top.bounding_box()==before
  assert not errors,errors
  print('PASS',mode,'repeated hovers, native option proxy, mouse exit, full-width breadcrumb, URL badge and compact mode',flush=True);page.close()
 b.close()
