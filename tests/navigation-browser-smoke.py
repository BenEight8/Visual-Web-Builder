"""Offline Chromium exercise of the real client runtime; location, fetch and parent transport simulated."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=b.new_page(viewport={'width':1350,'height':900});page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content('<html><head><title>First</title></head><body><h1>First</h1></body></html>')
  page.evaluate('''mode=>{let loc=new URL('http://127.0.0.1:55555/index.'+mode);window.testLocation={get href(){return loc.href},set href(v){loc=new URL(v,loc)},get pathname(){return loc.pathname},get search(){return loc.search},get hash(){return loc.hash},set hash(v){loc.hash=v;window.dispatchEvent(new HashChangeEvent('hashchange'))},get origin(){return loc.origin},get hostname(){return loc.hostname},get protocol(){return loc.protocol},get port(){return loc.port},reload(){},assign(v){loc=new URL(v,loc)}};let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async target=>new Response(JSON.stringify(String(target).includes('navigation-pages')?{ok:true,pages:['/index.'+mode,'/second.'+mode,'/other.'+mode]}:String(target).includes('navigation-check')?{ok:true}:{}),{status:200,headers:{'Content-Type':'application/json'}});window.messages=[];addEventListener('message',e=>{if(e.data?.__vwbHost)messages.push(e.data)});window.EventSource=class{addEventListener(){}close(){}};}''',mode)
  cfg={'panelWidth':1480,'panelHeight':400}
  if mode=='html':cfg.update(localFileUrl='file:///fixture/index.html',localPagePath='/index.html')
  else:cfg.update(phpPreview=True,phpPublicOrigin='http://127.0.0.1:8000',phpDocker=True)
  script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+'; const location=window.testLocation;',rt,count=1)
  page.add_script_tag(content=script);page.wait_for_timeout(500);get=lambda s:page.locator('vwb-isolated-root').locator(s)
  assert get('#__vwb_environment').inner_text()==mode.upper(),errors
  assert get('#__vwb_toggle').inner_text()=='Édition ON'
  assert get('#__vwb_url_dock #__vwb_nav_back').count()==1
  assert get('#__vwb_root #__vwb_nav_back').count()==0
  sizes=[get(selector).bounding_box() for selector in ['#__vwb_nav_back','#__vwb_nav_forward','#__vwb_nav_reload','[data-url=compact]','[data-url=copy]']]
  assert all(abs(r['width']-sizes[0]['width'])<.1 and abs(r['height']-sizes[0]['height'])<.1 for r in sizes),sizes
  print('PASS button size equality',mode,[(r['width'],r['height']) for r in sizes],flush=True)
  address=get('.vwb-url-value');old=address.input_value();address.click();assert address.evaluate('e=>!e.readOnly');address.fill('second');page.wait_for_timeout(250)
  assert get('#__vwb_address_suggestions').is_visible(), (mode, errors, address.input_value())
  address.press('ArrowDown');address.press('Enter');page.wait_for_function("messages.some(m=>m.__vwbHost==='address-navigate'&&m.url.includes('/second.'))")
  assert address.input_value()==old
  page.evaluate("window.postMessage({__vwbHostCommand:'seamless-reload-cancelled'},'*')");page.wait_for_timeout(500)
  if get('#__vwb_statusbar').is_visible():get('#__vwb_notice_close').click();page.wait_for_timeout(300)
  for bad in ['javascript:alert(1)','data:text/html,hi','/__vwb/history','/%252e%252e/secret.html','http://user:pass@example.com/']:
   address.click();address.fill(bad);address.press('Enter');page.wait_for_timeout(250);print('bad',bad,address.input_value(),address.evaluate('e=>[e.readOnly,e.getRootNode().activeElement===e]'),get('#__vwb_notice').inner_text(),errors,flush=True);assert 'Adresse refusée' in get('#__vwb_notice').inner_text(),(bad,get('#__vwb_notice').inner_text());address.press('Escape');get('#__vwb_notice_close').click() if get('#__vwb_statusbar').is_visible() else None;page.wait_for_timeout(300)
  address.click();address.fill('https://example.com/');address.press('Enter');assert get('#__vwb_external_nav').is_visible();assert not get('#__vwb_external_nav [data-action=inspect]').is_visible();assert get('#__vwb_external_nav [data-action=native]').is_visible();page.evaluate('''()=>{const f=window.fetch;window.fetch=async (url,opts)=>{if(String(url).includes('open-address')){window.nativePayload=JSON.parse(opts.body);return new Response(JSON.stringify({ok:true}));}return f(url,opts);};}''');get('#__vwb_external_nav [data-action=native]').click();page.wait_for_function("window.nativePayload?.target==='integrated'&&window.nativePayload.url==='https://example.com/'");get('#__vwb_external_nav').wait_for(state='hidden')
  address.click();address.fill('draft');page.wait_for_timeout(1250);assert address.input_value()=='draft';address.press('Escape');assert address.input_value()==old
  get('#__vwb_nav_reload').click(button='right');assert 'vwb-reload-paused' in get('#__vwb_nav_reload').get_attribute('class');get('#__vwb_nav_reload').click(button='right');assert 'vwb-reload-paused' not in get('#__vwb_nav_reload').get_attribute('class')
  assert not errors,errors
  print('PASS offline runtime',mode,old,flush=True)
  page.close()
 b.close()
