from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=browser.new_page(viewport={'width':1000,'height':650});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(6000)
  html=subprocess.check_output(['node',str(root/'tests/dm7-controller-html.js')]+(['--php'] if mode=='php' else []),text=True)
  page.set_content(html.replace('const api=acquireVsCodeApi()', 'window.dmOut=[];window.acquireVsCodeApi=()=>({postMessage:m=>dmOut.push(m)});const api=acquireVsCodeApi()',1))
  page.frame_locator('#projection').locator('vwb-isolated-root #__vwb_root').wait_for();page.wait_for_timeout(250)
  rows=[{'id':str(i),'title':'Accueil | MiniSite' if i==0 else f'Projet {i:02d}','name':f'page{i:02d}.'+('php' if i%2 else 'html'),'path':f'/workspace/group{i%3}/page{i:02d}.'+('php' if i%2 else 'html'),'current':i==0,'detached':i in (0,1),'unopened':i>2,'kind':'PHP' if i%2 else 'HTML'} for i in range(20)]
  # list is bounded, all cards accessible and scrollable; old cascade is preserved
  page.locator('#dmswitch').click();page.evaluate('rows=>window.postMessage({type:"preview-list",rows},"*")',rows)
  chooser=page.locator('#dmchooser');items=chooser.locator('.item');chooser.wait_for(state='visible');assert items.count()==20
  assert [t.lower() for t in chooser.locator('.section').all_inner_texts()]==['aperçu actuel','aperçus déjà ouverts','fichiers sans aperçu']
  assert chooser.locator('#dmcount').inner_text()=='20 fichier(s)'
  page.wait_for_timeout(40);assert items.nth(1).evaluate('e=>getComputedStyle(e).animationDelay')=='0.022s'
  assert chooser.locator('#dmrows').evaluate('e=>e.scrollHeight>e.clientHeight')
  assert chooser.evaluate('e=>e.getBoundingClientRect().bottom<=innerHeight+1')
  # type and textual search combine; current remains pinned
  chooser.locator('[data-kind=PHP]').click();assert items.count()==11
  chooser.locator('#dmsearch').fill('group2');assert items.count()==4
  assert chooser.locator('#dmcount').inner_text()=='3 / 20'
  chooser.locator('#dmsearch').fill('Projet 19');assert items.count()==2
  # Update in place without losing query/filter or triggering animation again.
  rows.append({'id':'20','title':'Projet 19 secondaire','name':'extra.php','path':'/workspace/extra.php','current':False,'detached':False,'unopened':True,'kind':'PHP'})
  page.evaluate('rows=>window.postMessage({type:"preview-list",rows,refresh:true},"*")',rows);page.wait_for_timeout(50)
  assert items.count()==3;assert chooser.locator('#dmsearch').input_value()=='Projet 19';assert chooser.locator('[data-kind=PHP]').get_attribute('aria-pressed')=='true'
  # Click title in row rather than action button.
  chooser.locator('[data-id="19"] strong').click();chooser.wait_for(state='hidden');assert page.evaluate('dmOut.some(x=>x.type==="switch-target"&&x.id==="19"&&x.mode==="open")')
  assert page.evaluate('dmOut.some(x=>x.type==="chooser-closed")')
  page.locator('#dmswitch').click();page.evaluate('rows=>window.postMessage({type:"preview-list",rows},"*")',rows);chooser.wait_for(state='visible');assert chooser.locator('#dmsearch').input_value()==''
  chooser.locator('#dmsearch').fill('not found');assert items.count()==1;assert chooser.locator('.empty').is_visible()
  page.keyboard.press('Escape');chooser.wait_for(state='hidden')
  # A late refresh must not reopen a closed chooser.
  page.evaluate('rows=>window.postMessage({type:"preview-list",rows,refresh:true},"*")',rows);page.wait_for_timeout(220);assert chooser.is_hidden()
  assert not errors,errors
  print('PASS',mode,'20 cards, scroll, filter, search, live update, stagger, click-to-open, Escape, stale refresh',flush=True);page.close()
 browser.close()
