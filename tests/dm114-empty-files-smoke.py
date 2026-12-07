from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=browser.new_page(viewport={'width':1000,'height':650});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(5000)
  html=subprocess.check_output(['node',str(root/'tests/dm7-controller-html.js'),'--idle']+(['--php'] if mode=='php' else []),text=True)
  page.set_content(html.replace('const api=acquireVsCodeApi()', 'window.dmOut=[];window.acquireVsCodeApi=()=>({postMessage:m=>dmOut.push(m)});const api=acquireVsCodeApi()',1))
  btn=page.locator('#dmswitch');chooser=page.locator('#dmchooser');notice=page.locator('#dmnotice')
  def publish(rows,refresh=False):page.evaluate('d=>window.postMessage(d,"*")',dict(type='preview-list',rows=rows,refresh=refresh))
  btn.click();publish([]);chooser.wait_for(state='visible');assert chooser.locator('.empty').inner_text()=='Aucun fichier web ouvert.';assert chooser.locator('#dmcount').inner_text()=='0 fichier(s)';assert notice.is_hidden();assert btn.get_attribute('aria-expanded')=='true';assert chooser.locator('.item').count()==0
  row=dict(id='fresh',name='fresh.'+mode,title='Fresh',path='/workspace/fresh.'+mode,unopened=True,current=False)
  publish([row],True);chooser.locator('.item').wait_for();assert chooser.locator('.empty').count()==0
  publish([],True);chooser.locator('.empty').wait_for();assert chooser.is_visible();assert notice.is_hidden()
  page.keyboard.press('Escape');chooser.wait_for(state='hidden');publish([row],True);page.wait_for_timeout(250);assert chooser.is_hidden()
  btn.click();publish([]);chooser.wait_for(state='visible');assert not errors,errors
  print('PASS',mode,'empty initial menu, no notice, live fill/empty, close and reopen',flush=True);page.close()
 browser.close()
