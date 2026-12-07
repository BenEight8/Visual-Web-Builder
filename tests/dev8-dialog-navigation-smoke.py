"""Real proxy and webview HTML in Chromium; VS Code modal API stubbed."""
from pathlib import Path
import json, subprocess, os
from playwright.sync_api import sync_playwright,expect
server=subprocess.Popen(['node',str(Path(__file__).with_name('dev8-dialog-navigation-server.js'))],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
try:
 data=json.loads(server.stdout.readline())
 with sync_playwright() as p:
  b=p.chromium.launch(headless=True,executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server'])
  page=b.new_page(viewport={'width':1350,'height':900});page.set_default_timeout(12000)
  page.add_init_script("window.acquireVsCodeApi=()=>({getState:()=>({}),setState:()=>{},postMessage:()=>{}}); if(location.hostname==='127.0.0.1')sessionStorage.setItem('__vwb_php_inspect','0');")
  page.route('http://localhost:39000/**',lambda r:r.fulfill(content_type='text/html',body=data['html']))
  page.goto('http://localhost:39000/',wait_until='domcontentloaded');f=page.frame_locator('#vwb-frame')
  expect(f.locator('h1')).to_have_text('Accueil');expect(f.locator('#__vwb_url_dock')).to_be_visible();expect(f.locator('#__vwb_zoom_dock')).to_be_visible()
  f.locator('#alert').click();expect(f.locator('#alert')).to_have_attribute('data-done','yes');f.locator('#prompt').click();expect(f.locator('#prompt')).to_have_attribute('data-result','défaut accepté')
  f.locator('#no button').click();expect(f.locator('h1')).to_have_text('Accueil');f.locator('#cancel-link').click();expect(f.locator('h1')).to_have_text('Accueil');print('PASS alert/prompt, confirm cancellation, link preventDefault',flush=True)
  f.locator('#link').click();expect(page.locator('#vwb-frame-next')).to_have_count(1);expect(f.locator('#__vwb_url_dock')).to_be_visible();expect(f.locator('#__vwb_zoom_dock')).to_be_visible();expect(f.locator('#__vwb_loading')).to_be_visible()
  f.locator('#__vwb_loading').hover();expect(f.locator('#__vwb_loading_tooltip')).to_contain_text('Cliquer sur × pour annuler');assert 'Temps écoulé' not in f.locator('#__vwb_loading_tooltip').inner_text();print('PASS loading, old docks retained, short tooltip',flush=True)
  expect(f.locator('h1')).to_have_text('Deuxième');expect(f.locator('#__vwb_url_dock')).to_be_visible();expect(f.locator('#__vwb_zoom_dock')).to_be_visible();f.locator('a').click();expect(f.locator('h1')).to_have_text('Accueil');f.locator('#yes button').click();expect(f.locator('h1')).to_have_text('Déconnecté');print('PASS atomic navigation and real POST form confirmation',flush=True)
  b.close()
finally:
 server.stdin.close();server.wait(timeout=15)
