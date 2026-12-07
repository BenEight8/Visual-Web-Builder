"""Regression: source feedback must not resize the header during edits/history."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('php','html'):
  page=b.new_page(viewport={'width':1800,'height':900});page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body><main id="main"><section class="container"><div class="ad-grid"><article class="ad-card"><a class="ad-card__media"><img id="target" width="80" height="50" data-vwb-node="target"></a></article></div></section><div style="height:1800px"></div></main></body></html>')
  page.evaluate('''()=>{let m=new Map([['__vwb_collapsed','1']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.historyCalls=[];window.fetch=async (u,o)=>{if(u.endsWith('/__vwb/undo')||u.endsWith('/__vwb/redo')){historyCalls.push(u);return new Response(JSON.stringify({ok:true,canUndo:true,canRedo:true,change:{file:historyCalls.length%2?'style.css':'assets/css/very-long-source-file.css',line:227,detail:'CSS'},workspaceChange:{kind:'style',saved:true},version:historyCalls.length}));}return new Response(JSON.stringify({ok:true,canUndo:true,canRedo:true,items:[]}));};window.EventSource=class{addEventListener(){}close(){}};}''')
  cfg={'panelWidth':1720,'panelHeight':400,'extensionVersion':'1.1.2-dev.37','phpPreview':mode=='php'}
  script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1).replace('  function resetPanelWidth(){','  window.testPanelWidth=setPanelPreferredWidth;\n  function resetPanelWidth(){').replace('  async function performHistory(kind){','  window.testHistory=performHistory;\n  async function performHistory(kind){')
  page.add_script_tag(content=script);page.wait_for_timeout(650)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  page.locator('#target').click();page.mouse.move(10,110);page.wait_for_timeout(350)
  def geometry():
   return page.evaluate('''()=>{let r=document.querySelector('vwb-isolated-root').shadowRoot;return Object.fromEntries(['#__vwb_root','#__vwb_top','#__vwb_actions','#__vwb_family_row','#__vwb_undo','#__vwb_redo'].map(s=>{let b=r.querySelector(s).getBoundingClientRect();return [s,[b.x,b.y,b.width,b.height]]}))}''')
  for w in (1720,1350,900,624):
   page.evaluate('(w)=>testPanelWidth(w)',w);page.wait_for_timeout(400)
   label=get('#__vwb_source');label.evaluate("e=>e.textContent=''");page.wait_for_timeout(150)
   before=geometry();origin=page.evaluate('scrollY')
   for kind in ('undo','redo'):
    page.evaluate('(k)=>testHistory(k)',kind);page.wait_for_timeout(350)
    assert label.text_content().endswith(':227'),(mode,w,'missing source feedback')
    after=geometry()
    assert all(abs(a-b)<1 for key in before for a,b in zip(before[key],after[key])),(mode,w,'geometry changed',before,after)
    assert page.evaluate('scrollY')==origin,(mode,w,'scroll changed')
   # Source information is still available in the existing tooltip.
   get('#__vwb_reveal').hover();page.wait_for_timeout(350)
   assert 'Dernière modification' in get('#__vwb_action_tip').inner_text(),(mode,w,'missing source tooltip')
   page.mouse.move(10,110);page.wait_for_timeout(100)
  assert not errors,errors
  print('PASS',mode,'source feedback, undo/redo and stable layout at 4 widths',flush=True);page.close()
 b.close()
