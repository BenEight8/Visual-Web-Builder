from pathlib import Path
import subprocess,json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
marker='dmNotifyLoading=()=>{if(dmNative&&dmChannel&&!NATIVE_DM)queueMicrotask(dmSnapshot);};'
probe='''window.testSave=(dm)=>{setPanelPreferredWidth(880);sharedDrawerHeight=240;syncSharedDrawerHeight();localStorage.setItem('__vwb_drawer_height','240');setUiOpacity(85,true);setCollapsed(true,false);setTab('Fond');saveDockVertical(urlDock,'top-left');saveDockVertical(zoomDock,'top-right');positionZoomDock();setUrlPreferredWidth(640);if(!dm){applyPageZoom(125);setEditMode(false);sessionStorage.setItem('__vwb_sel_node','123');}};window.testRead=()=>({width:panelPreferredWidth,height:sharedDrawerHeight,opacity:uiOpacityPercent,collapsed:root.classList.contains('collapsed'),tab:STATE.tab,url: dockVertical.get(urlDock),zoom:dockVertical.get(zoomDock),urlWidth:localStorage.getItem('__vwb_url_top_width_v1'),pageZoom,edit:PHP_PREVIEW?INSPECT_ONLY:STATE.edit,selected:STATE.selection.length});'''
# Native HTML stores the embedded srcdoc as JSON escaped text. The marker is unchanged.
setup='''<script>window.patches=[];window.fetch=async (u,o={})=>{if(o.body)try{const p=JSON.parse(o.body);if(p.previewPreferences)patches.push(p.previewPreferences)}catch(_){}return new Response(JSON.stringify({ok:true,state:{}}),{status:200})};window.EventSource=class{addEventListener(){}close(){}};const storage=()=>{const m=new Map;return{getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};Object.defineProperty(window,'localStorage',{value:storage()});Object.defineProperty(window,'sessionStorage',{value:storage()});</script>'''
def render(mode,prefs,php):
 return subprocess.check_output(['node',str(root/'tests/session-persistence-render.js'),mode,json.dumps(prefs)]+(['--php'] if php else []),text=True)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for php in (False,True):
  page=b.new_page(viewport={'width':1500,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  def load(prefs):
   html=render('classic',prefs,php);assert marker in html
   html=html.replace(marker,marker+probe).replace('</head>',setup+'</head>',1)
   page.set_content(html);page.wait_for_function('typeof testRead==="function"');page.wait_for_timeout(300)
  load({});page.evaluate('testSave(false)');page.wait_for_timeout(350)
  prefs=page.evaluate('Object.assign({},...patches)');print('classic',php,prefs,flush=True)
  assert prefs['__vwb_panel_width_v1']=='880' and prefs['__vwb_page_zoom_v1']=='125' and prefs['__vwb_tab']=='Fond',prefs
  assert '__vwb_sel_node' not in prefs and prefs['__vwb_collapsed']=='1'
  page.close();page=b.new_page(viewport={'width':1500,'height':900});page.on('pageerror',lambda e:errors.append(str(e)))
  load(prefs);r=page.evaluate('testRead()');assert r['width']==880 and r['height']==240 and r['opacity']==85 and r['collapsed'] and r['tab']=='Fond' and r['url']=='top-left' and r['zoom']=='top-right' and r['pageZoom']==125 and not r['edit'] and not r['selected'],r
  page.close();page=b.new_page(viewport={'width':1500,'height':900});page.on('pageerror',lambda e:errors.append(str(e)))
  def load_dm(prefs):
   html=render('dm',prefs,php);assert marker in html
   # JSON-escaped srcdoc string: escape quote characters just as JSON serialization does.
   html=html.replace(marker,marker+json.dumps(probe)[1:-1]);html=html.replace('const api=acquireVsCodeApi()', 'window.dmOut=[];window.saved={};window.acquireVsCodeApi=()=>({postMessage:m=>dmOut.push(m),getState:()=>saved,setState:s=>{saved=s}});const api=acquireVsCodeApi()',1)
   page.set_content(html);f=page.frame_locator('#projection').locator('vwb-isolated-root #__vwb_root');f.wait_for();page.wait_for_timeout(350);return f
  f=load_dm({});f.evaluate('e=>e.ownerDocument.defaultView.testSave(true)');page.wait_for_timeout(400);page.locator('#dmpin').evaluate('e=>e.click()');page.wait_for_timeout(500)
  layout=page.evaluate('saved.vwbDm.layout');assert layout['__vwb_panel_width_v1']=='880' and layout['__vwb_tab']=='Fond' and layout['__vwb_dm_pinned']=='0' and layout['__vwb_url_top_width_v1']=='640',layout
  assert page.evaluate('saved.vwbDm.entry').endswith('.php' if php else '.html')
  page.close();page=b.new_page(viewport={'width':1500,'height':900});page.on('pageerror',lambda e:errors.append(str(e)))
  f=load_dm(layout);r=f.evaluate('e=>e.ownerDocument.defaultView.testRead()');assert r['width']==880 and r['height']==240 and r['opacity']==85 and r['collapsed'] and r['tab']=='Fond' and r['url']=='top-left' and r['zoom']=='top-right' and r['urlWidth']=='640',r
  assert page.locator('#dmpin').get_attribute('aria-pressed')=='false';assert not errors,errors
  print('PASS', 'PHP' if php else 'HTML','classic preferences and native DM serialized layout, fresh webview, no selection, pin',flush=True);page.close()
 b.close()
