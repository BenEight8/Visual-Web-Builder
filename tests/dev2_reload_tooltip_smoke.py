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
  script=script.replace("  const loadingUi=root.querySelector", "  window.testReloadState=loading=>{if(loading)navReload.dataset.loading='1';else delete navReload.dataset.loading;syncAddressReloadState();};\n  const loadingUi=root.querySelector")
  page.add_script_tag(content=script);page.wait_for_timeout(450);get=lambda s:page.locator('vwb-isolated-root').locator(s)
  assert not errors,errors
  reload=get('#__vwb_nav_reload');tip=get('#__vwb_action_tip')
  reload.hover();page.wait_for_timeout(250)
  assert tip.evaluate('e=>e.classList.contains("show")'),tip.inner_text()
  assert 'Auto-reload actif' in tip.inner_text() and 'mettre en pause' in tip.inner_text(),tip.inner_text()
  tip.evaluate("e=>{window.tipFlickers=[];window.tipObserver=new MutationObserver(records=>{for(const r of records)if(r.attributeName==='class' && !r.oldValue.split(' ').includes('show'))window.tipFlickers.push(r.oldValue)});window.tipObserver.observe(e,{attributes:true,attributeOldValue:true,attributeFilter:['class']});}")
  for i in range(6):
   reload.click(button='right');page.wait_for_timeout(80)
   assert tip.evaluate('e=>e.classList.contains("show")'),(i,tip.inner_text())
   paused=i%2==0
   assert ('Auto-reload en pause' if paused else 'Auto-reload actif') in tip.inner_text(),tip.inner_text()
   assert ('Clic droit : reprendre' if paused else 'Clic droit : mettre en pause') in tip.inner_text()
   assert reload.evaluate('e=>e.classList.contains("vwb-reload-paused")')==paused
  page.evaluate('testReloadState(true)');page.wait_for_timeout(60);assert 'Arrêter le chargement' in tip.inner_text()
  reload.click(button='right');page.wait_for_timeout(80);assert 'Arrêter le chargement' in tip.inner_text() and 'Auto-reload en pause' in tip.inner_text()
  page.evaluate('testReloadState(false)');page.wait_for_timeout(60);assert 'Actualiser la page' in tip.inner_text() and 'Auto-reload en pause' in tip.inner_text()
  assert page.evaluate('tipFlickers')==[],page.evaluate('tipFlickers')
  page.mouse.move(600,150);page.wait_for_timeout(250);assert not tip.evaluate('e=>e.classList.contains("show")')
  page.evaluate('testReloadState(true)');page.wait_for_timeout(150);assert not tip.evaluate('e=>e.classList.contains("show")')
  page.evaluate('testReloadState(false)');reload.hover();page.wait_for_timeout(250);assert 'Auto-reload en pause' in tip.inner_text()
  assert not errors,errors
  print('PASS',mode,'right-click live text, no fade restart, loading state, hover exit',flush=True);page.close()
 b.close()
