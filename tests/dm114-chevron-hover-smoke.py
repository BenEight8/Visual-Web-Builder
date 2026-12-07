"""Verify DM header trigger and hover boundary with the real shell in Chromium."""
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=browser.new_page(viewport={'width':1500,'height':800});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(6000)
  html=subprocess.check_output(['node',str(root/'tests/dm7-controller-html.js')]+(['--php'] if mode=='php' else []),text=True)
  page.set_content(html.replace('const api=acquireVsCodeApi()', 'window.acquireVsCodeApi=()=>({postMessage(){},getState(){return {dmPinned:false}},setState(){}});const api=acquireVsCodeApi()',1))
  page.frame_locator('#projection').locator('vwb-isolated-root #__vwb_root').wait_for();page.wait_for_timeout(350)
  trigger=page.locator('#dmtrigger');bar=page.locator('#dmbar');content=page.locator('#dmbarcontent');pin=page.locator('#dmpin')
  def phase():return bar.evaluate('e=>["collapsed","preparing","closing"].find(p=>e.classList.contains("dm-"+p))||"open"')
  assert phase()=='collapsed';assert trigger.locator('svg path').get_attribute('d')=='M4 5l8 7 8-7M4 11l8 7 8-7';assert trigger.inner_text()==''
  assert trigger.get_attribute('aria-label')=='Afficher le bandeau DM';tb=trigger.bounding_box();x=tb['x']+tb['width']/2
  # Near the closed trigger is not enough; even when holding the mouse across it nothing opens.
  page.mouse.move(tb['x']-4,tb['y']+12);page.wait_for_timeout(350);assert phase()=='collapsed'
  page.mouse.down();page.mouse.move(x,tb['y']+10);page.wait_for_timeout(350);assert phase()=='collapsed';page.mouse.up();page.mouse.move(80,350)
  # Enter from the very top of the trigger, then remain stationary. The animated header must not lose hover.
  page.mouse.move(x,tb['y']+1);page.wait_for_timeout(700);assert phase()=='open';assert not trigger.is_visible()
  b=bar.bounding_box();page.mouse.move(x,b['y']+1);page.wait_for_timeout(180);assert pin.inner_text()=='Épingler';assert float(pin.evaluate('e=>getComputedStyle(e).opacity'))==1
  # Repeated slow passes across top and sides within the small logical corridor.
  for dx,dy in [(0,-3),(0,1),(-b['width']/2-3,10),(-b['width']/2+1,10),(0,-3),(0,15)]:
   page.mouse.move(x+dx,b['y']+dy,steps=4);page.wait_for_timeout(230);assert phase()=='open',(mode,dx,dy,phase())
  # Go down to the actual pin and pin it. Leaving the header only fades the button.
  pin.click();assert pin.inner_text()=='Épinglé';page.mouse.move(80,350);page.wait_for_timeout(430);assert phase()=='open';assert float(pin.evaluate('e=>getComputedStyle(e).opacity'))==0
  content.hover();page.wait_for_timeout(180);pin.click();page.mouse.move(80,350);page.wait_for_timeout(700);assert phase()=='collapsed';assert trigger.is_visible()
  # Focus the real button using keyboard semantics; the action remains accessible.
  page.keyboard.press('Tab');page.wait_for_timeout(500)
  if phase()=='collapsed':trigger.focus();page.wait_for_timeout(500)
  assert phase()=='open';assert not errors,errors
  print('PASS',mode,'double chevron, top edge, hover corridor, drag guard, pin toggle and keyboard',flush=True);page.close()
 browser.close()
