"""Chromium cross-site iframe regression. Requires playwright and Chromium.
Optional argument: path to the project's real functions.php (read only).
"""
import json, os, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
fixture=Path(__file__).with_name('php-session-browser-server.js')
functions=sys.argv[1] if len(sys.argv)>1 else '-'
mode=sys.argv[2] if len(sys.argv)>2 else ''
server=subprocess.Popen(['node',str(fixture),functions,mode],cwd=root,stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
try:
    a,b=json.loads(server.stdout.readline())
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server','--test-third-party-cookie-phaseout'])
        ctx=browser.new_context()
        page=ctx.new_page();page.set_default_timeout(10000)
        # localhost (parent) and 127.0.0.1 (preview) are distinct schemeful sites.
        page.route('http://localhost:39000/**',lambda r:r.fulfill(content_type='text/html',body=f'<iframe id="a" src="{a}/index.php"></iframe><iframe id="b" src="{b}/index.php"></iframe>'))
        page.goto('http://localhost:39000/')
        f=page.frame_locator('#a');g=page.frame_locator('#b')
        expect(f.locator('#state')).to_have_text('Déconnecté');expect(g.locator('#state')).to_have_text('Déconnecté')
        cookies=ctx.cookies(); print('Initial cookies',[(c['name'],c['sameSite'],c.get('partitionKey'),c['httpOnly']) for c in cookies],flush=True)
        c1=[c for c in cookies if c['name'].endswith('-PHPSESSID')];assert len(c1)==2, 'expected two independent partitioned session cookies'
        assert all(c['sameSite']=='None' and c['secure'] and c['httpOnly'] and c.get('partitionKey') for c in c1)
        # Wrong token must still be rejected. Browser supplies the real same-origin headers.
        frame=page.frame_locator('#a').locator('html'); old=f.locator('input[name=csrf]').input_value()
        status=frame.evaluate("async () => (await fetch('/login.php',{method:'POST',body:new URLSearchParams({csrf:'invalid'})})).status")
        assert status==403,status
        f.locator('form').evaluate('(form) => form.requestSubmit()')
        expect(f.locator('#state')).to_have_text('Connecté');expect(g.locator('#state')).to_have_text('Déconnecté')
        assert f.locator('input[name=csrf]').input_value()!=old
        c2={c['name']:c['value'] for c in ctx.cookies() if c['name'].endswith('-PHPSESSID')};assert sum(c2[c['name']]!=c['value'] for c in c1)==1
        assert 'PHPSESSID' not in f.locator('html').evaluate('() => document.cookie')
        # Parent-triggered reload (new iframe navigation) must keep the session.
        page.locator('#a').evaluate('(f)=>{f.src=f.src}');expect(f.locator('#state')).to_have_text('Connecté')
        # Cookie path, multiple Set-Cookie fields and deletion remain browser-enforced.
        result=f.locator('html').evaluate("async()=>{await fetch('/cookies.php');const a=await(await fetch('/echo.php')).json(),b=await(await fetch('/sub/echo.php')).json();await fetch('/delete.php');const c=await(await fetch('/echo.php')).json();return {a,b,c}}")
        assert 'path_only' not in result['a'] and result['b']['path_only']=='alpha'
        assert result['a']['expires']=='beta' and result['a']['delete_me']=='gamma' and 'delete_me' not in result['c']
        # Separate top-level partition cannot use the authenticated session.
        other=ctx.new_page();other.route('http://127.0.0.2:39000/**',lambda r:r.fulfill(content_type='text/html',body=f'<iframe src="{a}/index.php"></iframe>'))
        other.goto('http://127.0.0.2:39000/');expect(other.frame_locator('iframe').locator('#state')).to_have_text('Déconnecté');other.close()
        f.locator('form').evaluate('(form)=>form.requestSubmit()');expect(f.locator('#state')).to_have_text('Déconnecté');expect(g.locator('#state')).to_have_text('Déconnecté')
        print('PASS cross-site iframe, blocked third-party cookies mode, valid and invalid CSRF, login, logout, session rotation, refresh, HttpOnly, independent previews, partition separation, paths, expiry and deletion',flush=True)
        browser.close()
finally:
    server.stdin.close();server.wait(timeout=15)
