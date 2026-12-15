"""Closed opacity controls must pass through pointer input even in separate mode."""
from pathlib import Path
import json,re,sys
from playwright.sync_api import sync_playwright
baseline='--baseline' in sys.argv
runtime=Path(sys.argv[1]).read_text() if baseline else (Path(__file__).parent/'stable_runtime.generated.js').read_text()
cfg={'panelWidth':670,'panelHeight':400,'extensionVersion':'1.1.6-pre-dev.13','phpPreview':True,'phpPublicOrigin':'http://localhost:8080'}
script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',runtime,count=1)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':1384,'height':880},reduced_motion='reduce')
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<html><body><main style="min-height:100vh"><pre>PHP output</pre><a id="real-link" href="#real">Real link</a></main></body></html>')
 page.evaluate("""()=>{let m=new Map([['__vwb_ui_opacity_v1','40'],['__vwb_ui_opacity_profile_v1',JSON.stringify({mode:'separate',common:40,panel:40,url:40,zoom:40,initialized:true})],['__vwb_ui_opacity_hover_v1','1'],['__vwb_edit_mode','0'],['__vwb_php_inspect','0'],['__vwb_page_zoom_v1','200'],['__vwb_collapsed','1'],['__vwb_url_dock_compact_v1','1'],['__vwb_page_zoom_compact_v1','1']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}""")
 page.add_script_tag(content=script)
 ui=page.locator('vwb-isolated-root');root=ui.locator('#__vwb_root');popup=ui.locator('#__vwb_opacity_panel')
 root.wait_for();page.wait_for_timeout(650)
 assert 'open' not in (popup.get_attribute('class') or '')
 target=popup.locator('[data-opacity-target=panel]')
 def probe(point):
  x,y=point
  page.mouse.move(x,y);page.wait_for_timeout(200)
  return page.evaluate("""([x,y])=>{const s=document.querySelector('vwb-isolated-root').shadowRoot;const n=s.elementFromPoint(x,y),outer=document.elementFromPoint(x,y);return {owner:n?.closest?.('#__vwb_opacity_panel')?.id||null,hit:n?.id||n?.getAttribute?.('data-opacity-target')||null,cursor:getComputedStyle(n||outer).cursor,outer:outer?.tagName,alpha:+getComputedStyle(s.getElementById('__vwb_root')).opacity}}""",[x,y])
 def center(loc):
  r=loc.bounding_box()
  return (r['x']+r['width']/2,r['y']+r['height']/2)
 pt=center(target);initial=probe(pt)
 print('initial closed target:',pt,initial,flush=True)
 if baseline:
  assert initial['owner']=='__vwb_opacity_panel' and initial['alpha']>.98,initial
  print('REPRODUCED DEV.12 invisible opacity target and false hover',flush=True)
 else:
  assert initial['owner'] is None and initial['alpha']<.42 and initial['outer']!='VWB-ISOLATED-ROOT',initial
  for key in ('url','panel','zoom'):
   hit=probe(center(popup.locator('[data-opacity-target='+key+']')))
   assert hit['owner'] is None and hit['alpha']<.42,hit
  root.locator('#__vwb_opacity_toggle').click()
  assert 'open' in (popup.get_attribute('class') or '')
  target.click();assert target.get_attribute('aria-pressed')=='true'
  pt=center(target);page.keyboard.press('Escape');page.wait_for_timeout(50)
  hit=probe(pt);assert hit['owner'] is None,hit
  root.locator('#__vwb_opacity_toggle').hover();page.wait_for_timeout(200)
  assert float(root.evaluate('e=>getComputedStyle(e).opacity'))>.98
  page.mouse.move(450,300);page.wait_for_timeout(200)
  assert float(root.evaluate('e=>getComputedStyle(e).opacity'))<.42
  assert not errors,errors
  print('PASS closed popup, native page hit, true VWB hover and functional open controls',flush=True)
 b.close()
