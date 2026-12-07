from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=browser.new_page(viewport={'width':1400,'height':1000});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(6000)
  html=subprocess.check_output(['node',str(root/'tests/dm7-controller-html.js')]+(['--php'] if mode=='php' else []),text=True)
  page.set_content(html.replace('const api=acquireVsCodeApi()', 'window.dmOut=[];window.acquireVsCodeApi=()=>({postMessage:m=>dmOut.push(m)});const api=acquireVsCodeApi()',1))
  remote=page.frame_locator('#projection').locator('vwb-isolated-root');remote.locator('#__vwb_root').wait_for();page.wait_for_timeout(300)
  s={'document':'a'*32,'selection':0,'available':True,'edit':True,'editable':False,'mode':mode.upper(),'address':'http://127.0.0.1:1234/index.'+mode,'pageName':'MiniSite','zoom':100,'values':{},'loading':{},'family':[]}
  page.evaluate('s=>window.postMessage({type:"state",state:s},"*")',s);page.locator('#dmstatus').filter(has_text='MiniSite').wait_for()
  assert page.locator('#dmactions button').count()==3
  for id in ['dmoptions','dmtools','dmprofile','dmperf','dmmetrics','dmfull','dmquiet','dmlock']:assert page.locator('#'+id).count()==0,id
  page.locator('#dmswitch').click()
  page.evaluate('window.postMessage({type:"local-notice",message:"Aucun autre aperçu VWB ouvert."},"*")');page.locator('#dmnotice').wait_for(state='visible');assert page.locator('#dmnotice').inner_text()=='Aucun autre aperçu VWB ouvert.'
  page.locator('#dmswitch').click()
  page.evaluate('window.postMessage({type:"preview-list",rows:[{id:"a",title:"Accueil",name:"index.php",path:"/a/index.php",current:true,detached:true},{id:"b",title:"Contact",name:"contact.php",path:"/b/contact.php",current:false,detached:true},{id:"c",title:"About",name:"about.html",path:"/c/about.html",current:false,detached:false}]},"*")')
  page.locator('#dmchooser').wait_for(state='visible');assert page.locator('#dmchooser .item').count()==3
  assert page.locator('#dmchooser .current').inner_text().find('Contrôlé ici')>=0
  chooser=page.locator('#dmchooser');items=chooser.locator('.item');page.wait_for_timeout(40)
  assert chooser.evaluate('e=>e.classList.contains("open")')
  delays=items.evaluate_all('els=>els.map(e=>getComputedStyle(e).animationDelay)');assert delays==['0s','0.022s','0.044s'],delays
  items.nth(1).locator('strong').click();assert chooser.evaluate('e=>e.inert&&!e.classList.contains("open")');chooser.wait_for(state='hidden');assert page.evaluate('dmOut.some(x=>x.type==="switch-target"&&x.id==="b"&&x.mode==="merge")')
  page.locator('#dmswitch').click();page.evaluate('window.postMessage({type:"preview-list",rows:[{id:"a",title:"Accueil",name:"index.php",path:"/a/index.php",current:true,detached:true},{id:"c",title:"About",name:"about.html",path:"/c/about.html",current:false,detached:false}]},"*")');chooser.wait_for(state='visible');chooser.locator('.item').nth(1).locator('strong').click();chooser.wait_for(state='hidden');assert page.evaluate('dmOut.some(x=>x.type==="switch-target"&&x.id==="c"&&x.mode==="reuse")')
  link=remote.locator('.__vwb_dm_page_link');assert link.inner_text()=='MiniSite';assert 'Clique un élément depuis MiniSite'==remote.locator('.__vwb_canvas_label').inner_text()
  s['pageName']='Contact | MiniSite';page.evaluate('s=>window.postMessage({type:"state",state:s},"*")',s);page.locator('#dmstatus').filter(has_text='Contact | MiniSite').wait_for();page.wait_for_timeout(80);assert link.inner_text()=='Contact | MiniSite'
  link.click();page.wait_for_timeout(80);assert page.evaluate('dmOut.filter(x=>x.type==="reveal-preview").length')==1
  link.focus();page.keyboard.press('Enter');page.wait_for_timeout(80);assert page.evaluate('dmOut.filter(x=>x.type==="reveal-preview").length')==2
  s['pageName']='';page.evaluate('s=>window.postMessage({type:"state",state:s},"*")',s);page.wait_for_timeout(80);assert link.inner_text()=='index.'+mode
  s['pageName']='MiniSite';page.evaluate('s=>window.postMessage({type:"state",state:s},"*")',s);page.wait_for_timeout(80)
  page.locator('#dmreveal').click();page.locator('#dmclose').click()
  for action in ['switch-preview','reveal-preview','close']:assert page.evaluate('a=>dmOut.some(x=>x.type===a)',action),action
  page.evaluate('window.postMessage({type:"health",connected:false},"*")');page.locator('#dmstatus').filter(has_text='reconnexion').wait_for()
  page.evaluate('window.postMessage({type:"health",connected:true},"*")');page.locator('#dmstatus').filter(has_text='connecté').wait_for()
  assert not errors,errors
  print('PASS',mode,'compact header, switch/reveal/close actions, automatic connection state',flush=True);page.close()
 browser.close()
