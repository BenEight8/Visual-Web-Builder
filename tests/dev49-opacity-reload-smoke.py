"""Real Chromium two-frame swap with generated VWB host and offline srcdoc fixtures."""
from pathlib import Path
import json,re,subprocess
from playwright.sync_api import sync_playwright
server=subprocess.Popen(['node',str(Path(__file__).with_name('dev8-dialog-navigation-server.js'))],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
try:
 data=json.loads(server.stdout.readline());url=data['url'];rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
 host=re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>','',data['html'])
 host=re.sub(r'(<iframe id="vwb-frame" src=")[^"]+',r'\1about:blank',host,count=1)
 host=host.replace('<script nonce=', '<script>window.acquireVsCodeApi=()=>({getState:()=>({}),setState:()=>{},postMessage:()=>{}});window.trace=[];addEventListener("message",e=>{if(e.data?.__vwbHost)trace.push(e.data)});</script><script nonce=',1)
 # Test fixture only: substitute offline documents for proxy URLs while retaining actual host swap logic.
 host=host.replace('current=new URL(f.src,initialUrl)','current=new URL(initialUrl)')
 host=host.replace('next.src=target.href;f.after(next);fit();','next.srcdoc=window.testNextDocument;f.after(next);fit();')
 setup='''let loc=new URL(URL_HERE);window.testLocation={get href(){return loc.href},set href(v){loc=new URL(v,loc)},get pathname(){return loc.pathname},get search(){return loc.search},get hash(){return loc.hash},set hash(v){loc.hash=v},get origin(){return loc.origin},get hostname(){return loc.hostname},get protocol(){return loc.protocol},get port(){return loc.port},reload(){},assign(v){loc=new URL(v,loc)}};let m=new Map([['__vwb_php_inspect','0'],['__vwb_edit_mode','0'],['__vwb_ui_opacity_v1','40'],['__vwb_ui_opacity_hover_v1','1']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async target=>new Response(JSON.stringify({ok:true,pages:[]}),{status:200,headers:{'Content-Type':'application/json'}});window.EventSource=class{addEventListener(){}close(){}};'''
 def document(mode,title):
  target=url # actual host uses PHP proxy origin; exercise both runtime modes
  cfg={'panelWidth':1300,'panelHeight':400,'extensionVersion':'1.1.2-dev.49','phpPreview':mode=='php'}
  if mode=='php':cfg.update(phpPublicOrigin=target.rsplit('/',1)[0])
  else:cfg.update(localFileUrl='file:///fixture/index.html',localPagePath='/index.html')
  script=re.sub(r'const CONFIG = [^\n]+;',lambda _:'const CONFIG = '+json.dumps(cfg)+'; const location=window.testLocation;',rt,count=1)
  return '<!doctype html><html><head><title>'+title+'</title></head><body><h1>'+title+'</h1><script>'+setup.replace('URL_HERE',json.dumps(target))+'</script><script>'+script+'</script></body></html>'
 with sync_playwright() as p:
  b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
  for mode in ('html','php'):
   page=b.new_page(viewport={'width':1500,'height':1000});page.set_default_timeout(6000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(host)
   page.evaluate('src=>document.querySelector("#vwb-frame").srcdoc=src',document(mode,'Before'))
   frame=page.frame_locator('#vwb-frame');get=lambda s:frame.locator('vwb-isolated-root').locator(s)
   reload=get('#__vwb_nav_reload');reload.wait_for(state='visible');page.wait_for_timeout(650)
   # Click reload and hold the mouse stationary during the actual swap.
   page.evaluate('src=>window.testNextDocument=src',document(mode,'After'))
   reload.hover();page.wait_for_timeout(180);assert 'show' in get('#__vwb_action_tip').get_attribute('class')
   reload.click();frame.locator('h1').filter(has_text='After').wait_for();page.wait_for_timeout(240)
   assert 'show' in get('#__vwb_action_tip').get_attribute('class'),(mode,errors,page.evaluate('trace.slice(-12)'),get('#__vwb_action_tip').inner_text())
   assert float(get('#__vwb_url_dock').evaluate('e=>getComputedStyle(e).opacity'))>.98,(mode,'URL opacity after reload',page.evaluate('trace.slice(-12)'))
   # CTRL+R while hovering a different button, stationary cursor.
   page.evaluate('src=>window.testNextDocument=src',document(mode,'Again'))
   plus=get('[data-zoom=plus]');plus.hover();page.wait_for_timeout(200);assert 'Augmenter' in get('#__vwb_action_tip').inner_text()
   page.keyboard.press('Control+r');frame.locator('h1').filter(has_text='Again').wait_for();page.wait_for_timeout(240)
   assert 'show' in get('#__vwb_action_tip').get_attribute('class') and 'Augmenter' in get('#__vwb_action_tip').inner_text(),(mode,errors,page.evaluate('trace.slice(-12)'))
   assert float(get('#__vwb_zoom_dock').evaluate('e=>getComputedStyle(e).opacity'))>.98,(mode,'zoom opacity after reload')
   page.evaluate('src=>window.testNextDocument=src',document(mode,'Panel'))
   get('#__vwb_top').hover(position={'x':100,'y':12});page.wait_for_timeout(250);page.keyboard.press('Control+r');frame.locator('h1').filter(has_text='Panel').wait_for();page.wait_for_timeout(350)
   assert float(get('#__vwb_root').evaluate('e=>getComputedStyle(e).opacity'))>.98,(mode,'panel opacity after reload',page.evaluate('trace.slice(-12)'))
   page.evaluate('src=>document.querySelector("#vwb-frame").srcdoc=src',document(mode,'Native'))
   frame.locator('h1').filter(has_text='Native').wait_for();page.wait_for_timeout(500)
   assert float(get('#__vwb_root').evaluate('e=>getComputedStyle(e).opacity'))>.98,(mode,'native replacement',page.evaluate('trace.slice(-12)'))
   page.mouse.move(20,30);page.wait_for_timeout(230);assert 'show' not in (get('#__vwb_action_tip').get_attribute('class') or '')
   assert abs(float(get('#__vwb_root').evaluate('e=>getComputedStyle(e).opacity'))-.4)<.02
   assert not errors,errors;print('PASS',mode,'actual two-frame replacement: mouse reload and Ctrl+R tooltip preserved; exit cleared',flush=True);page.close()
  b.close()
finally:
 server.stdin.close();server.wait(timeout=15)
