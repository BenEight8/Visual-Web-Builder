from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=b.new_page(viewport={'width':1500,'height':750});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  html=subprocess.check_output(['node',str(root/'tests/dm7-controller-html.js')]+(['--php'] if mode=='php' else []),text=True)
  html=html.replace('window.parent.postMessage({__vwbNativeReady:true}', 'window.dmTestLayout=()=>{setPanelPreferredWidth(1450);sharedDrawerHeight=3000;syncSharedDrawerHeight();positionZoomDock();};window.parent.postMessage({__vwbNativeReady:true}',1)
  page.set_content(html.replace('const api=acquireVsCodeApi()', 'window.acquireVsCodeApi=()=>({postMessage:m=>{}});const api=acquireVsCodeApi()',1))
  panel=page.frame_locator('#projection').locator('vwb-isolated-root').locator('#__vwb_root');panel.wait_for();page.wait_for_timeout(300)
  panel.evaluate('e=>e.ownerDocument.defaultView.dmTestLayout()');page.wait_for_timeout(400)
  def geometry():return page.evaluate('''()=>{const f=document.querySelector('#projection'),r=f.contentDocument.querySelector('vwb-isolated-root').shadowRoot.getElementById('__vwb_root').getBoundingClientRect(),h=document.querySelector('#dmbar').getBoundingClientRect();return {top:r.top,height:r.height,bottom:h.bottom,gap:r.top-h.bottom}}''')
  a=geometry();assert a['gap']>=19,a
  page.locator('#dmbarcontent').hover();page.wait_for_timeout(230);page.locator('#dmpin').click();page.mouse.move(30,300);page.wait_for_timeout(750);c=geometry();assert abs(a['height']-c['height'])<1,(a,c)
  page.locator('#dmtrigger').hover();page.wait_for_timeout(650);d=geometry();assert d['gap']>=19 and abs(d['height']-a['height'])<1,(a,d)
  assert not errors,errors;print('PASS',mode,'pinned/unpinned max height gap',a,d,flush=True);page.close()
 b.close()
