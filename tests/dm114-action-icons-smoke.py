from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=browser.new_page(viewport={'width':1500,'height':750});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  html=subprocess.check_output(['node',str(root/'tests/dm7-controller-html.js')]+(['--php'] if mode=='php' else []),text=True)
  page.set_content(html.replace('const api=acquireVsCodeApi()', 'window.dmOut=[];window.acquireVsCodeApi=()=>({postMessage:m=>dmOut.push(m),getState:()=>({dmPinned:true})});const api=acquireVsCodeApi()',1))
  page.locator('#dmclose').wait_for();page.wait_for_timeout(350)
  for name in ('dmclose','dmreveal','dmswitch'):
   button=page.locator('#'+name);icon=button.locator('.dm-icon-motion');assert button.locator('svg').count()==1
   page.mouse.move(50,300);page.wait_for_timeout(260);assert icon.evaluate('e=>getComputedStyle(e).transform')=='none'
   button.hover();page.wait_for_timeout(260);assert icon.evaluate('e=>getComputedStyle(e).transform')!='none',(mode,name)
   page.mouse.move(50,300);page.wait_for_timeout(260);assert icon.evaluate('e=>getComputedStyle(e).transform')=='none'
  page.locator('#dmreveal').click();assert page.evaluate('dmOut.some(x=>x.type==="reveal-preview")')
  page.locator('#dmswitch').click();assert page.evaluate('dmOut.some(x=>x.type==="switch-preview")')
  page.emulate_media(reduced_motion='reduce');page.locator('#dmclose').hover();page.wait_for_timeout(250);assert page.locator('#dmclose .dm-icon-motion').evaluate('e=>getComputedStyle(e).transform')=='none'
  assert not errors,errors
  print('PASS',mode,'three SVGs; hover and return; actions preserved; reduced motion',flush=True);page.close()
 browser.close()
