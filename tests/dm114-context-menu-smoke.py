from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  for idle in (False,True):
   page=browser.new_page(viewport={'width':1500,'height':750});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(5000)
   html=subprocess.check_output(['node',str(root/'tests/dm7-controller-html.js')]+(['--php'] if mode=='php' else [])+(['--idle'] if idle else []),text=True)
   page.set_content(html.replace('const api=acquireVsCodeApi()', 'window.dmOut=[];window.acquireVsCodeApi=()=>({postMessage:m=>dmOut.push(m),getState:()=>({dmPinned:true})});const api=acquireVsCodeApi()',1))
   page.locator('#dmswitch').wait_for()
   def canceled(selector): return page.locator(selector).evaluate('e=>!e.dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true,button:2}))')
   for selector in ('#dmstatus','#dmswitch','#dmswitch svg')+(() if idle else ('#dmclose','#dmreveal')):
    assert canceled(selector),(mode,idle,selector)
   assert page.locator('#dmbar').evaluate('e=>JSON.parse(e.dataset.vscodeContext).preventDefaultContextMenuItems')
   page.locator('#dmswitch').click(button='right');assert not page.evaluate('dmOut.some(x=>x.type==="switch-preview")')
   page.locator('#dmswitch').click();assert page.evaluate('dmOut.some(x=>x.type==="switch-preview")')
   page.evaluate('window.postMessage({type:"preview-list",rows:[{id:"a",name:"index.php",title:"Home",path:"/index.php",unopened:true}]},"*")');page.locator('#dmchooser').wait_for()
   assert canceled('.row-hit');assert canceled('#dmfilterbuttons button:first-child');assert not canceled('#dmsearch')
   assert page.locator('#dmsearch').evaluate('e=>JSON.parse(e.dataset.vscodeContext).preventDefaultContextMenuItems===false')
   page.locator('#dmsearch').fill('index');assert page.locator('.row-hit').count()==1
   assert not errors,errors
   print('PASS',mode,'idle' if idle else 'active','context menu canceled, search remains editable',flush=True);page.close()
 browser.close()
