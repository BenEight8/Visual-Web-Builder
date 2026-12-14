"""DEV.8: frame-by-frame initial alpha and long breadcrumb geometry."""
from pathlib import Path
import json,re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
runtime=(root/'tests/stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for php in (False,True):
  page=browser.new_page(viewport={'width':1500,'height':1000})
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body><main id="target" style="padding:40px">Test</main></body></html>')
  page.evaluate("""()=>{let m=new Map([['__vwb_php_inspect','1'],['__vwb_edit_mode','1'],['__vwb_ui_opacity_v1','37'],['__vwb_ui_opacity_hover_v1','0']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};window.samples=[];window.record=true;function sample(){const h=document.querySelector('vwb-isolated-root'),s=h?.shadowRoot;if(s){for(const id of ['__vwb_root','__vwb_url_dock','__vwb_zoom_dock']){const el=s.getElementById(id);if(el){const c=getComputedStyle(el);if(c.visibility!=='hidden'&&c.display!=='none'&&el.getBoundingClientRect().width) samples.push([id,Number(c.opacity)]);}}}if(record)requestAnimationFrame(sample);}requestAnimationFrame(sample);}""")
  cfg={'panelWidth':1300,'panelHeight':400,'extensionVersion':'1.1.6-dev.8','phpPreview':php}
  script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',runtime,count=1)
  marker='setupDockMoveGrip(urlDock);setupDockMoveGrip(zoomDock);'
  assert marker in script
  hook="window.testCrumb=()=>{const el=document.querySelector('#target');el.id='long-'+('selector-name-'.repeat(35));select(el);};"
  page.add_script_tag(content=script.replace(marker,marker+hook,1))
  ui=page.locator('vwb-isolated-root');ui.locator('#__vwb_root').wait_for()
  page.wait_for_timeout(650)
  samples=page.evaluate("record=false;samples")
  assert len(samples)>3,samples
  assert all(abs(a-.37)<.015 for _,a in samples),samples
  page.evaluate("testCrumb()")
  crumb=ui.locator('.__vwb_crumb.current')
  crumb.wait_for()
  for width in (1500,850,560):
   page.set_viewport_size({'width':width,'height':1000});page.wait_for_timeout(400)
   state=crumb.evaluate("""e=>{const t=e.querySelector('.__vwb_crumb_tag'),a=e.getBoundingClientRect(),b=t.getBoundingClientRect(),c=getComputedStyle(t),h=e.closest('#__vwb_breadcrumbs').getBoundingClientRect();return {single:c.whiteSpace==='nowrap',ellipsis:c.textOverflow==='ellipsis',fits:b.left>=a.left-1&&b.right<=a.right+1&&b.top>=a.top-1&&b.bottom<=a.bottom+1,clipped:t.scrollWidth>t.clientWidth,inRow:a.width<=h.width+1,text:t.textContent};}""")
   assert state['single'] and state['ellipsis'] and state['fits'] and state['inRow'] and state['clipped'],state
  assert not errors,errors
  page.close()
 browser.close()
 print('PASS initial opacity HTML/PHP and responsive long breadcrumb labels',flush=True)
