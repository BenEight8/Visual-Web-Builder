"""Pointer preview and selection: document and nested scroll positions."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=b.new_page(viewport={'width':1500,'height':1000});page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('''<html><body style="margin:20px"><main id="main"><section id="section"><p id="visible">Alpha text</p><div style="height:1300px"></div><p id="far">Bottom child</p><div id="nested" style="height:180px;overflow:auto;scroll-behavior:smooth"><div style="height:600px"></div><p id="deep">Nested child</p></div><div style="height:900px"></div></section></main></body></html>''')
  page.evaluate('''()=>{let m=new Map([['__vwb_panel_width_v1','900'],['__vwb_collapsed','1']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
  cfg={'panelWidth':1480,'panelHeight':400,'extensionVersion':'1.1.2-dev.32','phpPreview':mode=='php'}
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
  setpos(125);origin=pos();open_dom();row=result('p#far');row.hover();wait();assert pos()[1]>origin[1]+300,(mode,'dom hover',pos());assert preview();row=result('p#deep');row.hover();wait();assert pos()[2]>100,(mode,'nested hover',pos());outside();assertpos(origin,'dom leave');assert not preview()
  result('p#deep').hover();wait();get('#__vwb_dom_search_panel input').hover();wait();assertpos(origin,'input hover')
  result('p#deep').hover();wait();page.keyboard.press('Escape');wait();assertpos(origin,'escape')
  open_dom();result('p#far').hover();wait();result('p#far').click();wait();committed=pos();assert committed[1]>500;outside();assertpos(committed,'dom click');assert get('.__vwb_crumb.current').inner_text()=='p#far'
  parent=get('.__vwb_crumb').filter(has_text='section#section');parent.hover();wait();assert pos()!=committed,(mode,'crumb hover',pos());outside();assertpos(committed,'crumb leave');parent.hover();wait();parent.click();wait();new=pos();outside();assertpos(new,'crumb click')
  setpos(125);origin=pos();get('#__vwb_child_toggle').click();wait();child=get('#__vwb_children_tree .__vwb_child_row').filter(has_text='p#far').first;child.hover();wait();assert pos()[1]>500 and preview(),(mode,'child hover',pos());outside();assertpos(origin,'child leave');assert not preview();child.hover();wait();child.click();wait();new=pos();outside();assertpos(new,'child click');assert new[1]>500;assert get('.__vwb_crumb.current').inner_text()=='p#far'
  assert not errors,errors
  print('PASS',mode,'document/nested scroll, row switch, input, Escape, commit, breadcrumb and child list',flush=True);page.close()
 b.close()
