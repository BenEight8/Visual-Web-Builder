"""Chromium with actual VWB runtime; synthetic location and parent transport (no native network navigation)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,subprocess,re,urllib.request
fixture=Path(__file__).with_name('dev8-dialog-navigation-server.js')
server=subprocess.Popen(['node',str(fixture)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
try:
 d=json.loads(server.stdout.readline());url=d['url'];html=urllib.request.urlopen(url).read().decode();rt=re.search(r'<script id="__vwb_overlay_script">([\s\S]+)</script>\s*</body>',html)[1]
 with sync_playwright() as p:
  b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
  for mode in ('php','html'):
   page=b.new_page(viewport={'width':1350,'height':900});page.set_default_timeout(6000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content('<html><head><title>First</title></head><body><h1>First</h1><a id="link" href="http://127.0.0.1:55555/second.'+mode+'">Next</a> <a id="cancel" href="http://127.0.0.1:55555/second.'+mode+'" onclick="return false">Cancel</a> <a id="hash" href="http://127.0.0.1:55555/index.'+mode+'#x">Hash</a></body></html>')
   page.evaluate('''mode=>{let loc=new URL('http://127.0.0.1:55555/index.'+mode);window.testLocation={get href(){return loc.href},set href(v){loc=new URL(v,loc)},get pathname(){return loc.pathname},get search(){return loc.search},get hash(){return loc.hash},set hash(v){loc.hash=v},get origin(){return loc.origin},get hostname(){return loc.hostname},get protocol(){return loc.protocol},get port(){return loc.port},reload(){},assign(v){loc=new URL(v,loc)}};let m=new Map([['__vwb_php_inspect','0'],['__vwb_edit_mode','0']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async target=>new Response(JSON.stringify({ok:true,pages:[]}),{status:200,headers:{'Content-Type':'application/json'}});window.messages=[];addEventListener('message',e=>{if(e.data?.__vwbHost)messages.push(e.data)});window.EventSource=class{addEventListener(){}close(){}};}''',mode)
   cfg={'panelWidth':1300,'panelHeight':400,'extensionVersion':'1.1.2-dev.8'}
   if mode=='php':cfg.update(phpPreview=True,phpPublicOrigin='http://127.0.0.1:55555')
   else:cfg.update(localFileUrl='file:///fixture/index.html',localPagePath='/index.html')
   script=re.sub(r'const CONFIG = [^\n]+;',lambda _:'const CONFIG = '+json.dumps(cfg)+'; const location=window.testLocation;',rt,count=1)
   page.add_script_tag(content=script);page.wait_for_timeout(650);get=lambda s:page.locator('vwb-isolated-root').locator(s)
   page.locator('#cancel').click();assert not page.evaluate("messages.some(m=>m.__vwbHost==='address-navigate')")
   page.locator('#link').click();page.wait_for_function("messages.some(m=>m.__vwbHost==='address-navigate')")
   assert get('#__vwb_zoom_dock').is_visible() and get('#__vwb_url_dock').is_visible()
   badge=get('#__vwb_loading');badge.hover();tip=get('#__vwb_loading_tooltip');page.wait_for_timeout(220)
   assert 'Cliquer sur × pour annuler' in tip.inner_text() and 'Temps écoulé' not in tip.inner_text(),tip.inner_text()
   cancel=badge.locator('.cancel');svg=cancel.locator('svg');r=badge.bounding_box();c=cancel.bounding_box();s=svg.bounding_box();assert abs(r['y']+r['height']/2-c['y']-c['height']/2)<1.2,(r,c);assert abs(c['x']+c['width']/2-s['x']-s['width']/2)<1.2,(c,s)
   assert tip.evaluate('e=>getComputedStyle(e).opacity')=='1';page.mouse.move(900,90);page.wait_for_timeout(30);assert tip.evaluate('e=>getComputedStyle(e).visibility')=='visible';page.wait_for_timeout(220);assert tip.evaluate('e=>getComputedStyle(e).opacity')=='0';assert tip.evaluate('e=>getComputedStyle(e).visibility')=='hidden'
   page.evaluate("window.postMessage({__vwbHostCommand:'quiet-loading-dom'},'*')");page.wait_for_timeout(60);badge.hover();cancel.click();page.wait_for_function("messages.some(m=>m.__vwbHost==='seamless-cancel')")
   assert not errors,errors;print('PASS',mode,'link routing, preventDefault, visible docks during pending, centered cancel SVG, short tooltip, fade up/down',flush=True);page.close()
  b.close()
finally:
 server.stdin.close();server.wait(timeout=15)
