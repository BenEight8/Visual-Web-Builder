"""Chromium message provenance test: generated Webview, same-origin outer shell,
masked window.parent and actual cross-frame postMessage. No VS Code/macOS claim.
All documents are served by Playwright routes; no network to external hosts.
"""
from pathlib import Path
import json, os, re, subprocess
from playwright.sync_api import sync_playwright
server = subprocess.Popen(['node', str(Path(__file__).with_name('dev8-dialog-navigation-server.js'))], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
try:
    data = json.loads(server.stdout.readline())
    host = 'https://vwb-shell.test'
    # Emulate VS Code's API bootstrap and masked parent, not the host response itself.
    bootstrap = '''<script nonce="NONCE">
    const realShell=window.parent;
    window.acquireVsCodeApi=()=>({getState:()=>({}),setState:()=>{},postMessage:m=>realShell.postMessage(m,window.origin)});
    window.parent=window;window.top=window;window.frameElement=null;
    </script>'''
    nonce = re.search(r'<script nonce="([^"]+)"', data['html']).group(1)
    inner = data['html'].replace('<script nonce="'+nonce+'">', bootstrap.replace('NONCE', nonce)+'<script nonce="'+nonce+'">', 1)
    shell = '''<!doctype html><iframe id="inner" src="/content"></iframe><script>
    window.drop=false;window.pings=0;window.dialogOpen=false;window.revision=0;
    addEventListener('message',e=>{
      const target=document.getElementById('inner').contentWindow;
      if(e.source!==target)return;
      const d=e.data;if(d.command==='hostPing')window.pings++;
      if(!window.drop&&(d.command==='hostPing'||d.command==='recovery-probe'))
         target.postMessage({command:d.command==='hostPing'?'hostPong':'recovery-probe-result',id:d.id,dialogOpen:window.dialogOpen,revision:window.revision},window.origin);
    });</script>'''
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True, executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'), args=['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server'])
        page=browser.new_page();page.clock.install()
        page.route(host+'/**',lambda r:r.fulfill(content_type='text/html', body=inner if r.request.url.endswith('/content') else shell))
        page.route('http://127.0.0.1:*/**',lambda r:r.fulfill(content_type='text/html',body='<html><body>test</body></html>'))
        page.goto(host+'/',wait_until='domcontentloaded'); frame=page.frame(url=host+'/content');assert frame
        frame.wait_for_function('typeof window.__vwbHostApi !== "undefined"')
        assert frame.evaluate('window.parent===window')
        # Avoid recovery unrelated to the tested host bridge: open authorized dialog.
        page.evaluate('window.dialogOpen=true;window.revision=1;document.querySelector("iframe").contentWindow.postMessage({command:"javascript-dialog-state",open:true,revision:1},window.origin)')
        page.clock.run_for(16000)
        assert page.evaluate('window.pings')>=3
        assert not frame.locator('#vwb-connection-status').evaluate("el=>el.classList.contains('visible')")
        page.evaluate('window.dialogOpen=false;window.revision=2;document.querySelector("iframe").contentWindow.postMessage({command:"javascript-dialog-state",open:false,revision:2},window.origin)')
        page.clock.run_for(16000)
        assert not frame.locator('#vwb-connection-status').evaluate("el=>el.classList.contains('visible')")
        page.evaluate('window.drop=true')
        page.clock.run_for(22000)
        assert frame.locator('#vwb-connection-status').evaluate("el=>el.classList.contains('visible')")
        page.evaluate('window.drop=false')
        page.clock.run_for(6000)
        assert not frame.locator('#vwb-connection-status').evaluate("el=>el.classList.contains('visible')")
        print('PASS Chromium: genuine same-origin parent messages with masked window.parent, modal, resumed pings, loss and reconnect')
        browser.close()
finally:
    server.stdin.close();server.wait(timeout=15)
