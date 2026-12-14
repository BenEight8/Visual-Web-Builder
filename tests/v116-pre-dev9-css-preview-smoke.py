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
  assert grid.locator('article').count()==8
  assert page.locator('#css-preview-summary').inner_text().startswith('8 règles')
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
  toggle.evaluate('e=>e.click()')
  assert toggle.inner_text()=='Édition OFF'
  base=url.rsplit('/',1)[0]
  assert page.request.get(base+'/other.html').status==403
  assert page.request.post(base+'/__vwb/undo',data={}).status==403
  server.stdin.write('save\n');server.stdin.flush();assert server.stdout.readline().strip()=='saved'
  page.reload()
  assert grid.locator('article').count()==9
  assert not errors,errors
  b.close()
 print('PASS CSS preview render, isolated rules, source line, edit lock and protected routes',flush=True)
finally:
 try:
  server.stdin.write('close\n');server.stdin.flush()
 except BrokenPipeError: pass
 try:server.wait(timeout=10)
 except subprocess.TimeoutExpired:server.kill()
