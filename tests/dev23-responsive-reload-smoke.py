"""DEV.23: real Chromium, both modes; deep trail, lateral docks, pure vertical capsule and hover transfer."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=b.new_page(viewport={'width':1919,'height':1000});page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body style="margin:20px"><div id="game-container"><div id="character-creation"><div id="starting-skills"><ul><li id="leaf" style="width:220px">Skill</li></ul></div></div></div></body></html>')
  page.evaluate('''()=>{let m=new Map([['__vwb_panel_width_v1','1290'],['__vwb_collapsed','1']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};window.messages=[];addEventListener('message',e=>{if(e.data?.__vwbHost)messages.push(e.data)});}''')
  cfg={'panelWidth':1480,'panelHeight':400,'extensionVersion':'1.1.2-dev.23','phpPreview':mode=='php'}
  script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1)
  script=script.replace('  function resetPanelWidth(){','  window.testPanelWidth=setPanelPreferredWidth;\n  function resetPanelWidth(){')
  page.add_script_tag(content=script);page.wait_for_timeout(950)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  root=get('#__vwb_root');u=get('#__vwb_url_dock');z=get('#__vwb_zoom_dock');badge=get('#__vwb_loading');crumb=get('#__vwb_breadcrumbs');top=get('#__vwb_top');tip=get('#__vwb_action_tip')
  page.locator('#leaf').click();page.wait_for_timeout(200)
  for w in (1290,1120,980,930,634,520,1480):
   page.evaluate('(w)=>testPanelWidth(w)',w);page.wait_for_timeout(450)
   r,t,c=root.bounding_box(),top.bounding_box(),crumb.bounding_box()
   info=crumb.evaluate('e=>[...e.querySelectorAll(".__vwb_crumb")].map(n=>({s:n.textContent,w:n.offsetWidth,h:n.offsetHeight}))')
   print(mode,w,'height',t['height'],'trail',c['width'],root.get_attribute('class'),info,flush=True)
   assert c['width']>=250 or c['width']>r['width']*.85,(mode,w,r,c)
   assert all(v['h']<=45 for v in info),(mode,w,info)
   assert t['height']<150,(mode,w,t)
   assert c['x']>=r['x']-1 and c['x']+c['width']<=r['x']+r['width']+1
  # DEV.25: restore DEV.22 anchors at the viewport edges, still aligned to the panel bottom.
  for w in (624,520):
   page.evaluate('(w)=>testPanelWidth(w)',w);page.wait_for_timeout(450)
   r,a,c=root.bounding_box(),u.bounding_box(),z.bounding_box()
   assert abs(a['x']-12)<2 and abs(1919-c['x']-c['width']-12)<2,(r,a,c)
   assert a['x']+a['width']<r['x'] and c['x']>r['x']+r['width'],(r,a,c)
   grip=u.locator('.vwb-url-resize').bounding_box();assert abs(grip['x']+grip['width']-a['x']-a['width'])<4,(grip,a)
   assert abs(r['y']+r['height']-a['y']-a['height'])<2 and abs(r['y']+r['height']-c['y']-c['height'])<2,(r,a,c)
  # Reload state: CSS disables only the retiring page's element-resize hitboxes.
  reload=get('#__vwb_nav_reload');reload.hover();page.wait_for_timeout(200);assert 'show' in tip.get_attribute('class')
  assert page.evaluate('messages.some(m=>m.__vwbHost==="action-hover-point"&&m.point?.key==="__vwb_nav_reload")'),page.evaluate('messages.slice(-8)')
  point=page.evaluate('messages.filter(m=>m.__vwbHost==="action-hover-point"&&m.point).at(-1).point')
  # Simulate the host's reload signal; compare horizontal position throughout animation.
  page.evaluate("window.postMessage({__vwbHostCommand:'quiet-loading-start'},'*')");page.wait_for_timeout(60)
  assert root.evaluate('e=>e.getRootNode().host.classList.contains("__vwb_reload_pending")')
  assert 'show' in tip.get_attribute('class')
  transform=badge.evaluate('e=>{const m=new DOMMatrix(getComputedStyle(e).transform);return [m.m41,m.m42]}');assert abs(transform[0])<.01 and abs(transform[1])>.1,transform
  assert reload.evaluate('e=>getComputedStyle(e).cursor')=='pointer'
  page.wait_for_timeout(300);page.evaluate("window.postMessage({__vwbHostCommand:'quiet-complete'},'*')");page.wait_for_timeout(200)
  assert not root.evaluate('e=>e.getRootNode().host.classList.contains("__vwb_reload_pending")')
  # Same identity at same coordinates restores without entry animation; wrong identity is ignored.
  page.evaluate('(point)=>window.postMessage({__vwbHostCommand:"restore-action-hover",point},"*")',point);page.wait_for_timeout(100);assert 'show' in tip.get_attribute('class')
  page.mouse.move(20,20);page.wait_for_timeout(200);assert 'show' not in tip.get_attribute('class')
  page.evaluate('(point)=>window.postMessage({__vwbHostCommand:"restore-action-hover",point:{...point,key:"zoom:reset"}},"*")',point);page.wait_for_timeout(120);assert 'show' not in tip.get_attribute('class')
  # Credits are still delayed by the existing hover Easter egg.
  version=get('#__vwb_brand_version');assert version.get_attribute('data-vwb-action-tip')=='👋😀'
  assert not errors,errors
  print('PASS',mode,'responsive trail, viewport edge anchors, vertical loading, tooltip tracking and credits',flush=True);page.close()
 b.close()
