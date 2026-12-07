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
  cfg={'panelWidth':1480,'panelHeight':400,'extensionVersion':'1.1.2-dev.33','phpPreview':mode=='php'}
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
  # Single child is a future target, with temporary hover and committed click.
  setpos(125);open_dom();result('p#visible').click();wait()
  assert get('.__vwb_crumb.current').inner_text()=='p#visible'
  future=get('.__vwb_crumb.future');assert future.count()==1 and future.inner_text()=='strong#single'
  assert get('#__vwb_child_toggle').count()==0
  future.hover();wait();future.click();wait();assert get('.__vwb_crumb.current').inner_text()=='strong#single'
  assert get('.__vwb_crumb.future').count()==0
  # Actual right click after preview scrolling; keep menu open and restore on dismissal.
  open_dom();result('p#far').click();wait();outside();original=pos()
  parent=get('.__vwb_crumb').filter(has_text='section#section');parent.hover();wait();hovered=pos();assert hovered!=original,(mode,hovered,original)
  parent.click(button='right');wait();menu=get('#__vwb_crumb_menu');assert menu.is_visible(),(mode,'first right click');assert pos()==hovered,(mode,pos(),hovered)
  menu.locator('button').first.hover();wait();assert menu.is_visible();assert pos()==hovered
  page.keyboard.press('Escape');wait();assert not menu.is_visible();assertpos(original,'context close')
  outside()
  # Proximity zone must track without being a resize target.
  grip=get('#__vwb_width_grip');marker=grip.locator('span');root=get('#__vwb_root')
  g=grip.bounding_box();x=g['x']-14;y=g['y']+min(35,g['height']/3);old=root.bounding_box()['width']
  page.mouse.move(x,y);page.wait_for_timeout(100);m=marker.bounding_box();assert abs(m['y']+m['height']/2-y)<2,(mode,g,m,y)
  page.mouse.down();page.mouse.move(x-18,y,steps=4);page.mouse.up();wait();assert abs(root.bounding_box()['width']-old)<2,(mode,'proximity triggered resize')
  # Start on real marker, drag from there and verify centered width change.
  g=grip.bounding_box();x=g['x']+g['width']/2;y=g['y']+g['height']/2;page.mouse.move(x-12,y);wait();page.mouse.move(x,y);wait();m=marker.bounding_box();assert abs(m['y']+m['height']/2-y)<2
  page.mouse.down();page.mouse.move(x+55,y,steps=6);page.mouse.up();page.wait_for_timeout(400);assert abs(root.bounding_box()['width']-(old-110))<3,(mode,root.bounding_box(),old)
  # Proximity from the panel side also works; only the real grip accepts reset.
  g=grip.bounding_box();x=g['x']+g['width']/2;y=g['y']+g['height']/2
  page.mouse.move(g['x']+g['width']+14,y);wait();m=marker.bounding_box();assert abs(m['y']+m['height']/2-y)<2
  page.mouse.move(x,y);wait();page.mouse.dblclick(x,y,delay=65);page.wait_for_timeout(600);assert abs(root.bounding_box()['width']-1480)<3,(mode,'reset',root.bounding_box())
  outside();page.wait_for_timeout(200);g=grip.bounding_box();m=marker.bounding_box();assert abs(m['y']+m['height']/2-(g['y']+g['height']/2))<2
  assert not errors,errors
  print('PASS',mode,'single child, first right click, proximity-only tracking and actual marker drag',flush=True);page.close()
 b.close()
