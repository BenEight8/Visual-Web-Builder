"""DEV.20 real Chromium layout, runtime generated from the source fragments."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=b.new_page(viewport={'width':1919,'height':1000});page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body><h1>Test VWB</h1><p>Content</p></body></html>')
  page.evaluate('''()=>{let m=new Map([['__vwb_panel_width_v1','624']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
  cfg={'panelWidth':1480,'panelHeight':400,'extensionVersion':'1.1.2-dev.20','phpPreview':mode=='php'}
  page.add_script_tag(content=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1));page.wait_for_timeout(650)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  root=get('#__vwb_root');u=get('#__vwb_url_dock');z=get('#__vwb_zoom_dock');g=get('#__vwb_width_grip');ur=u.locator('.vwb-url-resize');shell=get('#__vwb_search_shell');panel=get('#__vwb_search_panel');toggle=get('#__vwb_search_toggle');inp=get('#__vwb_search_input')
  def boxes():return root.bounding_box(),u.bounding_box(),z.bounding_box()
  r,a,c=boxes();print(mode,'initial',r,a,c,flush=True)
  assert a['x']+a['width']<r['x'] and c['x']>r['x']+r['width'],(r,a,c)
  assert abs(a['y']+a['height']-r['y']-r['height'])<2 and abs(c['y']-a['y'])<2
  # Collapsed panel (the exact situation shown in the report).
  get('#__vwb_collapse').click();page.wait_for_timeout(650);r,a,c=boxes();assert a['x']+a['width']<r['x'] and c['x']>r['x']+r['width'];assert abs(a['y']+a['height']-r['y']-r['height'])<2
  get('#__vwb_collapse').click();page.wait_for_timeout(650)
  # Open compact search; the actual field must be in the popup, usable and searchable.
  toggle.click();page.wait_for_timeout(300);assert shell.evaluate('e=>e.parentElement.id')=='__vwb_search_panel';assert inp.bounding_box()['width']>180;inp.fill('opacity');page.wait_for_timeout(250);assert 'opacity' in panel.inner_text().lower();inp.press('Escape');page.wait_for_timeout(250);assert 'open' not in panel.get_attribute('class')
  # Cursor values (normal and pointer captured).
  for grip in (g,ur):
   grip.hover();assert grip.evaluate('e=>getComputedStyle(e).cursor')=='grab';page.mouse.down();assert grip.evaluate('e=>getComputedStyle(e).cursor')=='grabbing';page.mouse.up()
  # Same appearance and transform timing as DOM explorer.
  op=get('#__vwb_opacity_panel');dom=get('#__vwb_dom_search_panel');props=['backgroundColor','borderColor','borderRadius','boxShadow','transformOrigin','transitionDuration','transitionTimingFunction','transform']
  for prop in props:
   if prop=='transformOrigin':continue # pixel-valued because the popovers have different widths/heights
   a1=op.evaluate('(e,p)=>getComputedStyle(e)[p]',prop);a2=dom.evaluate('(e,p)=>getComputedStyle(e)[p]',prop);assert a1==a2,(prop,a1,a2)
  get('#__vwb_opacity_toggle').click();page.wait_for_timeout(250);assert op.is_visible();get('#__vwb_opacity_toggle').click();page.wait_for_timeout(250)
  if mode=='php':
   t=get('#__vwb_toggle');
   if 'ON' in t.inner_text():t.click();page.wait_for_timeout(400)
   assert 'Édition OFF' in get('#__vwb_reveal').get_attribute('aria-label') and 'Édition ON' in get('#__vwb_reveal').get_attribute('aria-label')
  # Manual width change must actually occupy intermediate values.
  for dock,attr in [(z,'zoom'),(u,'url')]:
   for action in ('compact','expand'):
    page.wait_for_timeout(350)
    samples=dock.evaluate('''async (d,arg)=>{let b=d.querySelector('[data-'+arg[0]+'="'+arg[1]+'"]');let w=()=>d.getBoundingClientRect().width,values=[w()];b.click();let t=performance.now();while(performance.now()-t<380){await new Promise(requestAnimationFrame);values.push(w())}return values}''',[attr,action])
    lo,hi=sorted([samples[0],samples[-1]]);assert hi-lo>80 and any(lo+10<v<hi-10 for v in samples[1:-1]),(mode,attr,action,samples)
  print('PASS manual animated widths and cursors, compact search, opacity match',mode,flush=True)
  # Auto safety in a small viewport, sample the actual width on resize.
  def auto_resize(width,height):
   page.evaluate('''()=>{const h=document.querySelector('vwb-isolated-root').shadowRoot;const docks=['#__vwb_url_dock','#__vwb_zoom_dock'].map(s=>h.querySelector(s));window.dockTrace=[];const until=performance.now()+650;function sample(){window.dockTrace.push(docks.map(d=>{let r=d.getBoundingClientRect();return [r.width,r.x,r.y]}));if(performance.now()<until)requestAnimationFrame(sample)}sample()}''')
   page.set_viewport_size({'width':width,'height':height});page.wait_for_timeout(680)
   trace=page.evaluate('window.dockTrace')
   for i in range(2):
    lo,hi=sorted([trace[0][i][0],trace[-1][i][0]]);assert hi-lo>70 and any(lo+10<s[i][0]<hi-10 for s in trace[1:-1]),(mode,width,i,trace)
   return trace
  auto_resize(320,900);assert 'compact' in z.get_attribute('class') and 'compact' in u.get_attribute('class')
  auto_resize(1919,1000);assert 'compact' not in z.get_attribute('class') and 'compact' not in u.get_attribute('class');r,a,c=boxes();assert a['x']+a['width']<r['x'] and c['x']>r['x']+r['width']
  # Restore full panel width using actual grip; both bars return above the panel.
  page.evaluate('''()=>{const h=document.querySelector('vwb-isolated-root').shadowRoot;const ds=['#__vwb_url_dock','#__vwb_zoom_dock'].map(s=>h.querySelector(s));window.positionTrace=[];const until=performance.now()+900;function tick(){window.positionTrace.push(ds.map(d=>d.getBoundingClientRect().top));if(performance.now()<until)requestAnimationFrame(tick)}tick()}''')
  g.dblclick();page.wait_for_timeout(900);r,a,c=boxes();print('wide',r,a,c,flush=True);assert a['y']+a['height']<=r['y'] and c['y']+c['height']<=r['y']
  trace=page.evaluate('window.positionTrace');
  for i in range(2):
   lo,hi=sorted([trace[0][i],trace[-1][i]]);assert hi-lo>100 and any(lo+10<v[i]<hi-10 for v in trace[1:-1]),(mode,trace)
  toggle.click();page.wait_for_timeout(350);assert shell.evaluate('e=>e.parentElement.id')=='__vwb_search_control';assert inp.bounding_box()['width']>180
  assert not errors,errors
  page.close();print('PASS automatic layout, restored preference and wide search',mode,flush=True)
 b.close()
