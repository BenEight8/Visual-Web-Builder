"""Exercise the real generated client with a simulated VS Code host and location."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=b.new_page(viewport={'width':1350,'height':900});page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content('<html><head><title>First</title></head><body><h1 id="target" style="width:220px">First</h1><p style="height:1200px">Content</p></body></html>')
  page.evaluate('''mode=>{let loc=new URL('http://127.0.0.1:55555/public/config/index.'+mode);window.testLocation={get href(){return loc.href},set href(v){loc=new URL(v,loc)},get pathname(){return loc.pathname},get search(){return loc.search},get hash(){return loc.hash},set hash(v){loc.hash=v;window.dispatchEvent(new HashChangeEvent('hashchange'))},get origin(){return loc.origin},get hostname(){return loc.hostname},get protocol(){return loc.protocol},get port(){return loc.port},reload(){},assign(v){loc=new URL(v,loc)}};let m=new Map([['__vwb_url_width_v1','540']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async target=>new Response(JSON.stringify(String(target).includes('navigation-pages')?{ok:true,pages:['/public/config/index.'+mode,'/public/config/second.'+mode]}:String(target).includes('navigation-check')?{ok:true}:{}),{status:200,headers:{'Content-Type':'application/json'}});window.messages=[];addEventListener('message',e=>{if(e.data?.__vwbHost)messages.push(e.data)});window.EventSource=class{addEventListener(){}close(){}};}''',mode)
  cfg={'panelWidth':1480,'panelHeight':400}
  if mode=='html':cfg.update(localFileUrl='file:///fixture/public/config/index.html',localPagePath='/public/config/index.html')
  else:cfg.update(phpPreview=True,phpPublicOrigin='http://127.0.0.1:8000',phpDocker=True)
  script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+'; const location=window.testLocation;',rt,count=1)
  # Expose only in this test build, not in the distributed runtime.
  script=script.replace('  async function submitAddress(raw,historyIndex=null){','  window.testDestination=addressDestination;\n  async function submitAddress(raw,historyIndex=null){')
  page.add_script_tag(content=script);page.wait_for_timeout(450);get=lambda s:page.locator('vwb-isolated-root').locator(s)
  assert not errors,errors
  destination=lambda x:page.evaluate('x=>testDestination(x)',x)
  assert destination('google.com')=={'external':True,'url':'https://google.com/'}
  assert destination('example.org/docs')['url']=='https://example.org/docs'
  assert destination('www.youtube.com')['url']=='https://www.youtube.com/'
  assert destination('comment fonctionne PHP')['url']=='https://www.google.com/search?q=comment%20fonctionne%20PHP'
  assert destination('second.'+mode)['url']=='http://127.0.0.1:55555/public/config/second.'+mode
  assert destination('../index.'+mode)['url']=='http://127.0.0.1:55555/public/index.'+mode
  if mode=='php': assert destination('localhost:8000')['external']==False
  for bad in ['javascript:alert(1)','data:text/html,test','/__vwb/history','http://user:pass@example.com/']:
   assert page.evaluate('x=>{try{testDestination(x);return false}catch(_){return true}}',bad),bad
  address=get('.vwb-url-value');address.click();address.fill('google.com');address.press('Enter');assert get('#__vwb_external_nav').is_visible();assert 'https://google.com/' in get('#__vwb_external_nav').inner_text();get('#__vwb_external_nav [data-action=cancel]').click();get('#__vwb_external_nav').wait_for(state='hidden')
  print('PASS domain, local paths, search, validation and external dialog',mode,flush=True)
  dock=get('#__vwb_url_dock');assert abs(dock.bounding_box()['width']-460)<1,dock.bounding_box()
  grip=get('.vwb-url-resize');r=grip.bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2
  page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+100,y,steps=6);page.mouse.up();page.wait_for_timeout(350);assert dock.bounding_box()['width']>530,dock.bounding_box();grip.dblclick();page.wait_for_timeout(400);assert abs(dock.bounding_box()['width']-460)<1,dock.bounding_box()
  # All five navigation buttons retain their 29px size.
  assert all(abs(get(s).bounding_box()['width']-29)<.1 for s in ['#__vwb_nav_back','#__vwb_nav_forward','#__vwb_nav_reload','[data-url=compact]','[data-url=copy]'])
  badge=get('#__vwb_environment');tip=get('#__vwb_action_tip');badge.hover();page.wait_for_timeout(250);assert tip.evaluate('e=>e.classList.contains("show")'),(tip.inner_text(),errors);assert mode.upper() in tip.inner_text(),tip.inner_text()
  if mode=='php': assert 'Docker' in tip.inner_text() and '8000' in tip.inner_text()
  page.mouse.move(500,100);page.wait_for_timeout(250);assert not tip.evaluate('e=>e.classList.contains("show")')
  print('PASS 460px and context tooltip',mode,flush=True)
  zoom=get('.vwb-zoom-value');sign=zoom.locator('.vwb-opacity-percent-sign');sign.evaluate('e=>window.zoomSign=e');range_=get('#__vwb_zoom_dock input[type=range]')
  def setzoom(n):range_.evaluate('(e,v)=>{e.value=String(v);e.dispatchEvent(new Event("input",{bubbles:true}))}',n)
  setzoom(110);page.wait_for_timeout(25);assert zoom.locator('.vwb-opacity-digit-roll.enter.up').count()==1,zoom.inner_text();page.wait_for_timeout(300)
  assert ''.join(zoom.locator('.vwb-opacity-digit-still').all_text_contents()).strip()=='110'
  setzoom(95);page.wait_for_timeout(25);assert zoom.locator('.vwb-opacity-digit-roll.enter.down').count()==3;page.wait_for_timeout(300)
  assert ''.join(zoom.locator('.vwb-opacity-digit-still').all_text_contents()).strip()=='95';assert sign.evaluate('e=>e===window.zoomSign')
  assert ''.join(get('.pct').locator('.vwb-opacity-digit-still').all_text_contents()).strip()=='95'
  setzoom(100);page.wait_for_timeout(300)
  print('PASS zoom roll directions, carry, compact counter and fixed sign',mode,flush=True)
  brand=get('#__vwb_brand_name');brand.hover();page.wait_for_timeout(240)
  assert brand.locator('.vwb-brand-letter').count()==len('Visual Web Builder')
  # Full automatic cadence and effect-family tests live in dev2_brand_idle_smoke.py.
  page.emulate_media(reduced_motion='reduce');page.wait_for_timeout(150)
  assert brand.get_attribute('data-vwb-brand-effect') is None
  page.emulate_media(reduced_motion='no-preference');page.mouse.move(500,100)
  page.locator('#target').click();page.locator('#target').hover();page.wait_for_timeout(350);assert get('#__vwb_hover_info').is_visible();page.evaluate("window.dispatchEvent(new Event('blur'))");page.wait_for_timeout(150);assert get('#__vwb_hover_info').is_hidden();assert get('#__vwb_hover_box').is_hidden();assert get('#__vwb_box').is_visible();page.evaluate('window.scrollTo(0,20)');page.wait_for_timeout(200);assert get('#__vwb_hover_box').is_hidden()
  page.mouse.move(500,100);page.locator('#target').hover();page.wait_for_timeout(350);assert get('#__vwb_hover_info').is_visible();page.evaluate("window.postMessage({__vwbHostCommand:'clear-page-hover'},'*')");page.wait_for_timeout(200);assert get('#__vwb_hover_box').is_hidden();assert get('#__vwb_hover_info').is_hidden()
  assert not errors,errors
  print('PASS blur, host clear, scroll and selection retention',mode,flush=True);page.close()
 b.close()
