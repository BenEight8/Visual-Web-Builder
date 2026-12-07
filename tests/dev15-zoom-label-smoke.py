"""DEV.15 reset feedback, absolute geometry and visual layer in Chromium.
Uses synthetic location/storage, not a native VS Code Webview or real POST.
"""
from pathlib import Path
import json, re, subprocess, urllib.request, io
from PIL import Image
from playwright.sync_api import sync_playwright
server=subprocess.Popen(['node',str(Path(__file__).with_name('dev8-dialog-navigation-server.js'))],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
try:
    data=json.loads(server.stdout.readline());url=data['url'];html=urllib.request.urlopen(url).read().decode()
    rt=re.search(r'<script id="__vwb_overlay_script">([\s\S]+)</script>\s*</body>',html)[1]
    host=re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>','',data['html'])
    host=re.sub(r'(<iframe id="vwb-frame" src=")[^"]+',r'\1about:blank',host,count=1)
    host=host.replace('<script nonce=', '<script>window.acquireVsCodeApi=()=>({getState:()=>({}),setState:()=>{},postMessage:()=>{}});</script><script nonce=',1)
    setup='''let loc=new URL(URL_HERE);window.testLocation={get href(){return loc.href},set href(v){loc=new URL(v,loc)},get pathname(){return loc.pathname},get search(){return loc.search},get hash(){return loc.hash},set hash(v){loc.hash=v},get origin(){return loc.origin},get hostname(){return loc.hostname},get protocol(){return loc.protocol},get port(){return loc.port},reload(){},assign(v){loc=new URL(v,loc)}};let m=new Map([['__vwb_php_inspect','0'],['__vwb_edit_mode','0']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async target=>new Response(JSON.stringify({ok:true,pages:[]}),{status:200,headers:{'Content-Type':'application/json'}});window.EventSource=class{addEventListener(){}close(){}};'''
    def document(mode, title):
        target=url if mode=='php' else url.replace('index.php','index.html')
        cfg={'panelWidth':1300,'panelHeight':400,'extensionVersion':'1.1.2-dev.15'}
        if mode=='php':cfg.update(phpPreview=True,phpPublicOrigin=target.rsplit('/',1)[0])
        else:cfg.update(localFileUrl='file:///fixture/index.html',localPagePath='/index.html')
        script=re.sub(r'const CONFIG = [^\n]+;',lambda _:'const CONFIG = '+json.dumps(cfg)+'; const location=window.testLocation;',rt,count=1)
        return '<!doctype html><html><head><title>'+title+'</title></head><body><h1>'+title+'</h1><script>'+setup.replace('URL_HERE',json.dumps(target))+'</script><script>'+script+'</script></body></html>'
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
        for mode,width in [('php',1350),('html',1100)]:
            page=browser.new_page(viewport={'width':width,'height':900},device_scale_factor=2);page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            page.set_content(host);page.evaluate("src=>document.querySelector('#vwb-frame').srcdoc=src",document(mode,'Before'))
            frame=page.frame_locator('#vwb-frame');dock=frame.locator('vwb-isolated-root').locator('#__vwb_zoom_dock');dock.wait_for(state='visible');page.wait_for_timeout(500)
            reset=dock.locator('[data-zoom=reset]')
            if dock.evaluate("e=>e.classList.contains('compact')"):
                dock.locator('[data-zoom=expand]').click();page.wait_for_timeout(350)
            reset.wait_for(state='visible')
            assert reset.locator('.vwb-zoom-reset-label').evaluate("e=>getComputedStyle(e).position==='absolute' && getComputedStyle(e).pointerEvents==='none'")
            def opacity():return float(reset.evaluate("e=>getComputedStyle(e,'::after').opacity"))
            def armed():return reset.get_attribute('aria-pressed')=='true'
            def geometry():return reset.evaluate("""e=>{const nodes=[e,e.closest('#__vwb_zoom_dock'),e.querySelector('.vwb-zoom-reset-label'),...e.querySelectorAll('.vwb-opacity-digit-still,.vwb-opacity-percent-sign')];return nodes.filter(n=>n.getBoundingClientRect().width>0).map(n=>{const b=n.getBoundingClientRect();return [b.x,b.y,b.width,b.height]})}""")
            def same(a,b):assert len(a)==len(b) and all(abs(x-y)<.2 for ra,rb in zip(a,b) for x,y in zip(ra,rb)),(a,b)
            def ink_center():
                # Exclude border and neighbouring controls; measure actual glyph pixels.
                im=Image.open(io.BytesIO(reset.screenshot(animations='allow'))).convert('RGB')
                w,h=im.size
                ys=[y for y in range(8,h-8) for x in range(7,w-7) if min(im.getpixel((x,y)))>=140]
                assert ys, 'no glyph pixels'
                return (min(ys)+max(ys))/2
            def set_zoom(v):
                dock.locator('input[type=range]').evaluate('(e,v)=>{e.value=String(v);e.dispatchEvent(new Event("input",{bubbles:true}));}',v);page.wait_for_timeout(350)
            for v in [100,90,150]:
                set_zoom(v);reset.hover();before=geometry();ink=ink_center();b=reset.bounding_box();page.mouse.move(b['x']+b['width']/2,b['y']+b['height']/2);page.mouse.down();page.wait_for_timeout(80);same(before,geometry());assert abs(ink-ink_center())<=1;page.mouse.up();page.wait_for_timeout(100);same(before,geometry());assert abs(ink-ink_center())<=1;assert armed()==(v!=100)
                assert reset.evaluate('e=>e.getRootNode().activeElement===e');page.keyboard.press('Escape');assert not armed();same(before,geometry())
            set_zoom(100);page.wait_for_timeout(350)
            reset.dblclick();page.wait_for_timeout(350);assert opacity()>.95
            reset.dblclick();page.wait_for_timeout(100);assert opacity()>.95
            page.wait_for_timeout(230);assert opacity()>.95 # past the first timer, still held
            page.wait_for_timeout(350);fading=opacity();assert 0<fading<1,fading
            reset.dblclick();retrigger=opacity();assert retrigger>0,(fading,retrigger)
            page.wait_for_timeout(350);assert opacity()>.95
            page.wait_for_timeout(650);assert opacity()<.05
            reset.dblclick();page.wait_for_timeout(350);assert opacity()>.95
            set_zoom(90);assert opacity()<.05
            reset.click();assert armed();reset.click();page.wait_for_timeout(350);assert reset.locator('.vwb-zoom-sr').text_content()=='100 %' and not armed()
            page.emulate_media(reduced_motion='reduce');reset.dblclick();assert opacity()>.95;page.wait_for_timeout(700);assert opacity()<.05
            assert not errors,errors
            print('PASS',mode,width,'stable absolute geometry and glyph pixels at DPR2 during press/focus/armed; red hold, retrigger during hold/fade, expiry, reset, reduced motion',flush=True)
            page.close()
        browser.close()
finally:
    server.stdin.close();server.wait(timeout=15)
