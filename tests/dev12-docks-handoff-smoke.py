"""Generated host + real runtime, offline srcdoc navigation in Chromium.
Uses synthetic location/storage, not a native VS Code Webview or real POST.
"""
from pathlib import Path
import json, re, subprocess, urllib.request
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
        cfg={'panelWidth':1300,'panelHeight':400,'extensionVersion':'1.1.2-dev.13'}
        if mode=='php':cfg.update(phpPreview=True,phpPublicOrigin=target.rsplit('/',1)[0])
        else:cfg.update(localFileUrl='file:///fixture/index.html',localPagePath='/index.html')
        script=re.sub(r'const CONFIG = [^\n]+;',lambda _:'const CONFIG = '+json.dumps(cfg)+'; const location=window.testLocation;',rt,count=1)
        return '<!doctype html><html><head><title>'+title+'</title></head><body><h1>'+title+'</h1><script>'+setup.replace('URL_HERE',json.dumps(target))+'</script><script>'+script+'</script></body></html>'
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
        for mode,width in [('php',1350),('html',720)]:
            page=browser.new_page(viewport={'width':width,'height':900});page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            page.set_content(host);page.evaluate("src=>document.querySelector('#vwb-frame').srcdoc=src",document(mode,'Before'))
            frame=page.frame_locator('#vwb-frame');dock=frame.locator('vwb-isolated-root').locator('#__vwb_zoom_dock');dock.wait_for(state='visible');page.wait_for_timeout(500)
            # If responsive auto compact applies, the visible compact label is tested instead.
            def check(value):
                dock.locator('input[type=range]').evaluate('(e,v)=>{e.value=String(v);e.dispatchEvent(new Event("input",{bubbles:true}));}',value)
                page.wait_for_timeout(300)
                result=dock.evaluate('''(d)=>{let b=d.querySelector(d.classList.contains('compact')?'.pct':'.vwb-zoom-value');let ds=b.querySelector('.vwb-opacity-digits'),sg=b.querySelector('.vwb-opacity-percent-sign'),r=b.getBoundingClientRect(),a=ds.getBoundingClientRect(),z=sg.getBoundingClientRect();return {delta:(a.left+z.right-r.left-r.right)/2,visible:[...ds.children].filter(e=>e.getBoundingClientRect().width>0.5).length,text:b.querySelector('.vwb-zoom-sr').textContent,w:r.width}}''')
                assert abs(result['delta'])<1.6,result
                assert result['visible']==len(str(value)) and result['text']==str(value)+' %',result
                return result['w']
            sizes=[check(v) for v in [100,90,25,100,150]];assert max(sizes)-min(sizes)<1,sizes
            def slide(start,end,reduced=False):
                check(start)
                result=dock.evaluate("""async (d,value)=>{const b=d.querySelector(d.classList.contains('compact')?'.pct':'.vwb-zoom-value');const slot=b.querySelector('.vwb-zoom-leading');const range=d.querySelector('input[type=range]');const measure=()=>({w:slot.getBoundingClientRect().width,x:slot.nextElementSibling.getBoundingClientRect().left-b.getBoundingClientRect().left,bw:b.getBoundingClientRect().width});const samples=[measure()];range.value=String(value);range.dispatchEvent(new Event('input',{bubbles:true}));const start=performance.now();while(performance.now()-start<225){await new Promise(requestAnimationFrame);samples.push(measure());}return samples;}""",end)
                a,z=result[0],result[-1];lo,hi=sorted([a['w'],z['w']]);assert hi-lo>5,result
                assert 2<abs(z['x']-a['x'])<6,result
                assert max(t['bw'] for t in result)-min(t['bw'] for t in result)<.5,result
                if not reduced:assert any(lo+.5<t['w']<hi-.5 for t in result),result
                else:assert all(abs(t['w']-z['w'])<.5 for t in result[1:]),result
            slide(90,100);slide(100,95)
            if not dock.evaluate("e=>e.classList.contains('compact')"):
                check(90)
                reset=dock.locator('[data-zoom=reset]');reset.click()
                assert reset.get_attribute('aria-pressed')=='true'
                assert dock.locator('.vwb-zoom-reset-tip').count()==0
                assert reset.locator('.vwb-zoom-sr').text_content()=='90 %'
                reset.click();page.wait_for_timeout(350)
                assert reset.get_attribute('aria-pressed')=='false'
                assert reset.locator('.vwb-zoom-sr').text_content()=='100 %'
                check(90);reset.click();page.wait_for_timeout(2100)
                assert reset.get_attribute('aria-pressed')=='false'
                assert reset.locator('.vwb-zoom-sr').text_content()=='90 %'
            page.emulate_media(reduced_motion='reduce');slide(90,100,True);page.emulate_media(reduced_motion='no-preference')
            # Explicitly test compact if currently expanded.
            if not dock.evaluate("e=>e.classList.contains('compact')"):
                dock.locator('[data-zoom=compact]').click();page.wait_for_timeout(350)
                assert dock.evaluate("e=>e.classList.contains('compact')")
                for v in [95,100,20]:check(v)
                slide(90,100);slide(100,95)
                dock.locator('[data-zoom=expand]').click();page.wait_for_timeout(350)
            # An unrelated sender cannot trigger the dock relay.
            page.evaluate("window.postMessage({__vwbHost:'preview-reloading',dockToken:'0'.repeat(32),docks:[]},'*')")
            page.wait_for_timeout(60);assert not page.locator('#vwb-navigation-docks').is_visible()
            # Real browser document replacement (native pagehide), then a
            # deliberately slow-to-initialize document. No synthetic message.
            check(90)
            old_rects=[frame.locator('vwb-isolated-root').locator('#__vwb_'+name+'_dock').bounding_box() for name in ['zoom','url']]
            page.evaluate("document.querySelector('#vwb-frame').srcdoc='<html><body><h1>Loading</h1></body></html>'")
            mirror=page.locator('#vwb-navigation-docks');mirror.wait_for(state='visible')
            assert mirror.locator(':scope > div').count()==2
            for i,old in enumerate(old_rects):
                r=mirror.locator(':scope > div').nth(i).bounding_box()
                assert all(abs(r[k]-old[k])<2 for k in ['x','y','width','height']),(r,old)
            assert '90 %' in mirror.inner_text();assert mirror.evaluate("e=>getComputedStyle(e).pointerEvents")=='none'
            page.wait_for_timeout(650);assert mirror.is_visible()
            page.evaluate("src=>document.querySelector('#vwb-frame').srcdoc=src",document(mode,'After'))
            frame.locator('vwb-isolated-root').locator('#__vwb_zoom_dock').wait_for(state='visible');mirror.wait_for(state='hidden')
            assert not errors,errors
            print('PASS',mode,width,'centered zoom, animated leading slot both ways, reduced motion, stable button width, reset without countdown, pagehide handoff',flush=True)
            page.close()
        browser.close()
finally:
    server.stdin.close();server.wait(timeout=15)
