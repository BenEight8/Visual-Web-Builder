from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=browser.new_page(viewport={'width':1500,'height':750}); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(5000)
  def load(idle=False):
   html=subprocess.check_output(['node',str(root/'tests/dm7-controller-html.js')]+(['--php'] if mode=='php' else [])+(['--idle'] if idle else []),text=True)
   html=html.replace('window.parent.postMessage({__vwbNativeReady:true}', 'window.dmTestLayout=(width,height,us,zs)=>{saveDockVertical(urlDock,us);saveDockVertical(zoomDock,zs);setPanelPreferredWidth(width);sharedDrawerHeight=height;syncSharedDrawerHeight();positionZoomDock();};window.parent.postMessage({__vwbNativeReady:true}',1)
   page.set_content(html.replace('const api=acquireVsCodeApi()', 'window.dmOut=[];window.acquireVsCodeApi=()=>({postMessage:m=>dmOut.push(m),getState:()=>({dmPinned:false})});const api=acquireVsCodeApi()',1))
   if idle:
    page.locator('#dmswitch').wait_for();page.wait_for_timeout(300);return None
   panel=page.frame_locator('#projection').locator('vwb-isolated-root #__vwb_root');panel.wait_for();page.wait_for_timeout(300);return panel
  panel=load();trigger=page.locator('#dmtrigger')
  for w,u,z in [(1200,'bottom','bottom'),(560,'top-left','top-right'),(950,'top-right','bottom')]:
   panel.evaluate('(e,args)=>e.ownerDocument.defaultView.dmTestLayout(...args)',[w,1000,u,z]);page.wait_for_timeout(350)
   h=panel.bounding_box()['height'];trigger.hover();page.wait_for_timeout(650);h2=panel.bounding_box()['height'];assert abs(h-h2)<1,(mode,w,h,h2)
   page.mouse.move(30,300);page.wait_for_timeout(650);assert abs(panel.bounding_box()['height']-h)<1
  trigger.hover();page.wait_for_timeout(650);page.locator('#dmswitch').click();rows=[dict(id='a',name='index.php',title='Home',path='/home/index.php',current=True),dict(id='b',name='other.html',title='Other',path='/home/other.html',current=False),dict(id='c',name='new.html',title='New',path='/home/new.html',unopened=True,current=False)]
  page.evaluate('rows=>window.postMessage({type:"preview-list",rows},"*")',rows);page.locator('#dmchooser').wait_for();assert page.locator('.row-close').count()==2
  x=page.locator('[data-id=b] .row-close');x.hover();page.wait_for_timeout(220);tip=page.locator('#dmrowtip');assert tip.inner_text()=='Fermer l’aperçu';assert float(tip.evaluate('e=>getComputedStyle(e).opacity'))==1
  page.mouse.move(30,300);page.wait_for_timeout(220);assert float(tip.evaluate('e=>getComputedStyle(e).opacity'))==0
  x.click();assert page.evaluate('dmOut.some(x=>x.type==="close-preview"&&x.id==="b")');assert not page.evaluate('dmOut.some(x=>x.type==="switch-target")');assert page.locator('#dmchooser').is_visible()
  page.close();page=browser.new_page(viewport={'width':1500,'height':750});page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(5000);panel=load(True)
  assert not page.locator('#stage').is_visible();assert page.locator('#projection').get_attribute('srcdoc') is None
  assert page.frame_locator('#projection').locator('vwb-isolated-root').count()==0
  assert 'Aucun aperçu associé' in page.locator('#dmstatus').inner_text();assert not page.evaluate('dmOut.some(x=>x.type==="layout-save")')
  assert page.evaluate('dmOut.filter(x=>x.type==="ready").length===1')
  for id in ('dmclose','dmreveal','dmtrigger','dmpin'): assert not page.locator('#'+id).is_visible(),id
  btn=page.locator('#dmswitch');assert btn.is_visible();r=btn.bounding_box();assert abs(r['x']+r['width']/2-750)<1
  page.mouse.move(30,300);page.wait_for_timeout(700);assert btn.is_visible()
  btn.click();page.evaluate('rows=>window.postMessage({type:"preview-list",rows},"*")',[rows[2]]);page.locator('[data-id=c] .row-hit').click();page.wait_for_timeout(250);assert page.evaluate('dmOut.some(x=>x.type==="switch-target"&&x.mode==="open")');assert not errors,errors
  print('PASS',mode,'stable maximum height; close cross & fade; idle no runtime, only web files, open new target',flush=True);page.close()
 browser.close()
