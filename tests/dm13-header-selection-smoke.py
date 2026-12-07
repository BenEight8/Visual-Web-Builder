"""Verify native DM chrome cannot be text-selected while controls remain usable."""
from pathlib import Path
import subprocess
from playwright.sync_api import sync_playwright
root = Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox','--disable-dev-shm-usage'])
    for mode in ('html', 'php'):
        html = subprocess.check_output(['node', str(root/'tests/dm7-controller-html.js')]+(['--php'] if mode=='php' else []), text=True)
        page = browser.new_page(viewport={'width':1000,'height':750})
        page.set_content(html.replace('const api=acquireVsCodeApi()', 'window.dmOut=[];window.acquireVsCodeApi=()=>({postMessage:m=>dmOut.push(m)});const api=acquireVsCodeApi()', 1))
        for selector in ('#dmstatus','#dmclose','#dmreveal'):
            el=page.locator(selector)
            assert el.evaluate('e=>getComputedStyle(e).userSelect')=='none'
            b=el.bounding_box(); y=b['y']+b['height']/2
            page.mouse.move(b['x']+8,y);page.mouse.down();page.mouse.move(b['x']+b['width']-8,y,steps=12);page.mouse.up()
            assert page.evaluate('getSelection().toString()')=='',selector
        page.evaluate('dmOut.length=0')
        page.locator('#dmclose').click();page.locator('#dmreveal').click()
        assert page.evaluate('dmOut.map(m=>m.type)')[-2:]==['close','reveal-preview']
        page.locator('#dmclose').focus();page.keyboard.press('Enter')
        page.locator('#dmreveal').focus();page.keyboard.press('Space')
        assert page.evaluate('dmOut.map(m=>m.type)')[-2:]==['close','reveal-preview']
        assert page.locator('#stage').evaluate('e=>getComputedStyle(e).userSelect')=='auto'
        frame=page.frame_locator('#projection'); frame.locator('body').wait_for()
        frame.locator('body').evaluate('e=>{const i=e.ownerDocument.createElement("input");i.id="selection-check";i.value="test selection";e.append(i);i.select()}')
        assert frame.locator('#selection-check').evaluate('e=>e.value.slice(e.selectionStart,e.selectionEnd)')=='test selection'
        print('PASS',mode,'header drag selection, clicks, keyboard, editable field')
        page.close()
    browser.close()
