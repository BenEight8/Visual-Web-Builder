"""CSS Preview V1: real HTTP server, browser CSSOM and locked VWB runtime."""
import subprocess, urllib.request, urllib.error
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
server=subprocess.Popen(['node',str(root/'tests/css-preview-browser-server.js')],cwd=root,stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
try:
 url=server.stdout.readline().strip()
 assert url.startswith('http://127.0.0.1:') and url.endswith('/__vwb-css-preview'),url
 with sync_playwright() as p:
  b=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
  page=b.new_page(viewport={'width':1500,'height':1000})
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(url)
  grid=page.locator('#css-preview-rules')
  assert grid.locator('article').count()==11
  assert page.locator('#css-preview-summary').inner_text().startswith('11 règles')
  assert page.evaluate('!window.injected')
  rule=lambda selector:grid.locator('article').filter(has=page.locator('.css-preview-selector',has_text=selector)).first
  stage=grid.locator('article').nth(1).locator('.css-preview-stage')
  color=stage.evaluate("e=>{const d=e.shadowRoot.querySelector('.dummy'),c=getComputedStyle(d);return [c.backgroundColor,d.style.cssText,c.getPropertyValue('--accent')];}")
  assert color[0]=='rgb(37, 99, 235)',color
  assert grid.locator('article').nth(2).locator('.css-preview-stage').evaluate("e=>getComputedStyle(e.shadowRoot.querySelector('.dummy')).backgroundColor")=='rgb(30, 64, 175)'
  assert rule('.layout').locator('.css-preview-stage').evaluate("e=>e.shadowRoot.querySelectorAll('.child').length")==3
  assert rule('.badge::before').locator('.css-preview-stage').evaluate("e=>getComputedStyle(e.shadowRoot.querySelector('.dummy'),'::before').content")=='"Test"'
  assert grid.locator('article').nth(1).locator('.css-preview-source').inner_text()=='Ligne 3'
  ui=page.locator('vwb-isolated-root')
  ui.locator('#__vwb_toggle').wait_for()
  assert ui.locator('#__vwb_environment').inner_text()=='CSS'
  toggle=ui.locator('#__vwb_toggle')
  assert toggle.inner_text()=='Édition OFF' and toggle.get_attribute('aria-disabled')=='true'
  assert ui.locator('#__vwb_source').inner_text()==''
  assert ui.locator('#__vwb_search_toggle').is_disabled()
  toggle.hover()
  neutral=toggle.evaluate("e=>getComputedStyle(e).color")
  toggle.evaluate('e=>e.click()')
  page.wait_for_timeout(350)
  assert toggle.inner_text()=='Édition OFF'
  assert toggle.evaluate("e=>getComputedStyle(e,'::after').opacity")=='1'
  assert toggle.evaluate("e=>getComputedStyle(e).color")==neutral
  props=grid.locator('article').nth(1).locator('.css-preview-properties')
  propbtn=props.locator('.css-props-toggle')
  slide=props.locator('.css-props-slide')
  rect=propbtn.bounding_box();page.mouse.click(rect['x']+rect['width']-3,rect['y']+rect['height']/2);page.wait_for_timeout(280)
  assert propbtn.get_attribute('aria-expanded')=='true' and slide.evaluate("e=>e.offsetHeight")>10
  assert slide.evaluate("e=>getComputedStyle(e).transitionProperty").find('grid-template-rows')>=0
  propbtn.click();page.wait_for_timeout(280)
  assert slide.evaluate("e=>e.offsetHeight")<=1 and propbtn.get_attribute('aria-expanded')=='false'
  chip=grid.locator('article').nth(1).locator('.css-usage-trigger')
  assert chip.inner_text()=='5 ×',chip.inner_text()
  assert page.locator('#css-preview-usage .css-usage-trigger').inner_text()=='3 fichiers repérés'
  chip.hover();page.wait_for_timeout(220)
  pop=grid.locator('article').nth(1).locator('.css-usage-popover')
  assert pop.locator('.css-usage-title').inner_text()=='3 fichiers · 5 occurrences'
  assert pop.locator('.css-usage-token').inner_text()=='.button'
  assert ui.locator('.__vwb_static_notice').inner_text().startswith('Visual Web Builder')
  assert 'Aperçu CSS en lecture seule' in ui.locator('.__vwb_static_notice').inner_text()
  assert 'PHP' not in ui.locator('.__vwb_static_notice').inner_text()
  assert pop.locator('.css-usage-file').count()==3
  assert pop.locator('.css-usage-file').filter(has_text='other.html').inner_text().endswith('2 ×')
  assert pop.locator('.css-usage-file').filter(has_text='page.php').inner_text().endswith('2 ×')
  assert pop.locator('.css-usage-file').filter(has_text='fragment.php').inner_text().endswith('1 ×')
  assert pop.locator('.css-usage-file').filter(has_text='unrelated.html').count()==0
  identity=grid.locator('article').nth(1).locator('.css-preview-identity')
  assert identity.locator('.css-usage-trigger').count()==1
  selector=identity.locator('.css-preview-selector').bounding_box();counter=chip.bounding_box()
  assert counter['x']>selector['x'] and abs(counter['y']-selector['y'])<8
  # The disappearing popup stays above neighbouring cards throughout fade-out.
  page.mouse.move(10,10);page.wait_for_timeout(155)
  assert chip.get_attribute('aria-expanded')=='false'
  wrap=identity.locator('.css-usage-wrap')
  assert 'closing' in (wrap.get_attribute('class') or '')
  assert pop.evaluate("e=>getComputedStyle(e).visibility")=='visible'
  page.wait_for_timeout(230)
  assert pop.evaluate("e=>getComputedStyle(e).visibility")=='hidden'
  chip.hover();page.wait_for_timeout(220)
  page.evaluate("window.cssNav=[];window.addEventListener('message',e=>{if(e.data?.__vwbHost==='css-preview-source')window.cssNav.push(e.data)})")
  pop.locator('.css-usage-file').filter(has_text='page.php').click()
  page.wait_for_timeout(100)
  assert page.evaluate("cssNav.some(x=>x.fileId&&x.line===2)")
  page.mouse.click(10,10);page.wait_for_timeout(250)
  assert chip.get_attribute('aria-expanded')=='false'
  zero=rule('.badge::before').locator('.css-usage-trigger')
  assert zero.inner_text()=='0 ×'
  zero.hover();page.wait_for_timeout(220)
  assert rule('.badge::before').locator('.css-usage-token').inner_text()=='.badge'
  assert rule('.badge::before').locator('.css-usage-empty').is_visible()
  page.mouse.move(10,10)
  # Chromium canonicalizes the explicit universal pseudo-elements and nth formula.
  assert grid.locator('article').nth(8).locator('.css-preview-source').inner_text()=='Ligne 10'
  assert grid.locator('article').nth(9).locator('.css-preview-source').inner_text()=='Ligne 11'
  assert grid.locator('article').nth(10).locator('.css-preview-source').inner_text()=='Ligne 13'
  search=page.locator('#css-preview-search')
  search.fill('.button')
  assert grid.locator('article').count()==2
  assert all('.button' in v for v in grid.locator('.css-preview-selector').all_text_contents())
  search.fill('nth-child')
  assert grid.locator('article').count()==1
  search.fill('not-a-real-rule')
  assert grid.locator('article').count()==0 and grid.locator('.css-preview-empty').is_visible()
  search.fill('')
  assert grid.locator('article').count()==11
  base=url.rsplit('/',1)[0]
  assert page.request.get(base+'/other.html').status==403
  assert page.request.post(base+'/__vwb/undo',data={}).status==403
  server.stdin.write('save\n');server.stdin.flush();assert server.stdout.readline().strip()=='saved'
  page.reload()
  assert grid.locator('article').count()==12
  assert not errors,errors
  b.close()
 print('PASS CSS preview render, isolated rules, source line, edit lock and protected routes',flush=True)
finally:
 try:
  server.stdin.write('close\n');server.stdin.flush()
 except BrokenPipeError: pass
 try:server.wait(timeout=10)
 except subprocess.TimeoutExpired:server.kill()
