"""Pointer preview and selection: document and nested scroll positions."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=b.new_page(viewport={'width':1500,'height':1000});page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('''<html><body style="margin:20px"><main id="main"><section id="section"><p id="visible"><strong id="single">Alpha text</strong></p><div style="height:1300px"></div><p id="far">Bottom child</p><div id="nested" style="height:180px;overflow:auto;scroll-behavior:smooth"><div style="height:600px"></div><p id="deep">Nested child</p></div><div style="height:900px"></div></section></main></body></html>''')
  page.evaluate('''()=>{let m=new Map([['__vwb_panel_width_v1','900'],['__vwb_collapsed','1']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
  cfg={'panelWidth':1480,'panelHeight':400,'extensionVersion':'1.1.2-dev.36','phpPreview':mode=='php'}
  page.add_script_tag(content=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1));page.wait_for_timeout(900)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  pos=lambda:page.evaluate('()=>[scrollX,scrollY,document.getElementById("nested").scrollTop]')
  def wait():page.wait_for_timeout(180)
  def setpos(y,n=0):page.evaluate('([y,n])=>{scrollTo({left:0,top:y,behavior:"instant"});document.getElementById("nested").scrollTo({top:n,behavior:"instant"})}',[y,n]);wait()
  def outside():page.mouse.move(8,100);wait()
  def assertpos(expected,label):assert pos()==expected,(mode,label,expected,pos())
  def result(name):return get('#__vwb_dom_search_results button[role=option]').filter(has_text=name).first
  def open_dom():get('#__vwb_dom_search').click();wait()
  def preview():return get('#__vwb_preview_box').is_visible()
  # Proximity zone must track without being a resize target.
  grip=get('#__vwb_width_grip');marker=grip.locator('span');root=get('#__vwb_root')
  # Validate the actual CSS paint geometry and invisible hitbox, not only coordinates.
  def paint():return marker.evaluate("""el=>{const s=getComputedStyle(el),b=getComputedStyle(el,'::before');return {background:s.backgroundColor,width:b.width,hitbox:s.width,transition:s.transitionDuration,height:el.getBoundingClientRect().height}}""")
  def thin(label):
   p=paint();assert p['background']=='rgba(0, 0, 0, 0)' and p['width']=='3px' and p['hitbox']=='8px' and p['height']<=26.1,(mode,label,p)
  thin('idle')
  g=grip.bounding_box();x=g['x']+g['width']/2;mid=g['y']+g['height']/2
  page.mouse.move(x-8,mid);thin('near')
  page.mouse.move(x-65,g['y']+g['height']*.75);page.wait_for_timeout(220);m=marker.bounding_box();assert abs(m['y']+m['height']/2-mid)<1.1,(mode,'outside progressive anticipation (DEV.49)',m,mid)
  # Enter from outside at a different vertical coordinate. Observe intermediate
  # geometry, then require exact convergence without any more pointer events.
  g=grip.bounding_box();y=g['y']+g['height']*.78
  page.mouse.move(x-8,y);m=marker.bounding_box();first=m['y']+m['height']/2
  assert first<y-1,(mode,'approach jumped',first,y)
  page.wait_for_timeout(45);m=marker.bounding_box();second=m['y']+m['height']/2
  assert mid<second<y,(mode,'no intermediate position',mid,second,y)
  page.wait_for_timeout(150);m=marker.bounding_box();assert abs(m['y']+m['height']/2-y)<1.1
  # Rapid direction changes without artificial delays between pointer events.
  for side in (-8,8,0):
   for fraction in (.25,.75,.35,.65,.5):
    g=grip.bounding_box();y=g['y']+g['height']*fraction
    page.mouse.move(x+side,y)
    m=marker.bounding_box();expected=max(g['y']+m['height']/2,min(g['y']+g['height']-m['height']/2,y))
    assert abs(m['y']+m['height']/2-expected)<1.1,(mode,side,fraction,m,expected)
    thin('fast tracking');assert paint()['transition']=='0s',(mode,paint())
  page.mouse.move(x,mid);thin('hover');page.mouse.down();thin('pressed');page.mouse.move(x+12,mid+4);thin('drag');page.mouse.up();page.wait_for_timeout(350)
  # Reset to max width, then verify the marker still tracks from the inside.
  g=grip.bounding_box();x=g['x']+g['width']/2;y=g['y']+g['height']/2;page.mouse.move(x,y);page.mouse.dblclick(x,y,delay=65);page.wait_for_timeout(600)
  assert abs(root.bounding_box()['width']-1480)<3,(mode,'reset',root.bounding_box())
  g=grip.bounding_box();y=g['y']+g['height']*.75;page.mouse.move(g['x']+g['width']+8,y);page.wait_for_timeout(180);m=marker.bounding_box();assert abs(m['y']+m['height']/2-y)<1.1,(mode,'max inside',g,m,y);thin('max inside')
  page.mouse.move(300,100);page.wait_for_timeout(220);g=grip.bounding_box();m=marker.bounding_box();assert abs(m['y']+m['height']/2-(g['y']+g['height']/2))<1.1;thin('exit')
  assert not errors,errors
  print('PASS',mode,'constant 3px paint, rapid tracking, proximity, drag, reset',flush=True);page.close()
 b.close()
