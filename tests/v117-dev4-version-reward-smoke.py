"""DEV.4: protected tooltip, softened synchronized palette, durable repeat count, off-hover and fixed GitHub link."""
from pathlib import Path
import json, os, subprocess
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
cfg={'panelWidth':1300,'panelHeight':400,'extensionVersion':'1.1.7-dev.4'}
subprocess.run(['node','tools/generate-stable-test-runtime.js'],cwd=root,env={**os.environ,'VWB_TEST_CONFIG':json.dumps(cfg)},check=True)
script=(root/'tests/stable_runtime.generated.js').read_text()
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1500,'height':1000})
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content('<html><body><main>Version reward test</main></body></html>')
    page.evaluate("""()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};window.opened=[];window.open=(...args)=>{window.opened.push(args);return null;};}""")
    page.add_script_tag(content=script)
    ui=page.locator('vwb-isolated-root');badge=ui.locator('#__vwb_brand_version');tip=ui.locator('#__vwb_version_reward_tip')
    badge.wait_for(state='visible')
    for _ in range(7): badge.click()
    assert tip.count()==0
    badge.click()
    tip.wait_for(state='visible')
    assert tip.get_by_role('link').get_attribute('href')=='https://github.com/BenEight8/Visual-Web-Builder'
    assert tip.get_by_role('link').is_visible()
    page.mouse.move(20,20)
    page.wait_for_timeout(250)
    assert tip.is_visible()
    def colors():
        # Canvas normalizes CSSOM serializations (rgb(), hsl(), etc.) to sRGB.
        return page.evaluate("""()=>{const s=document.querySelector('vwb-isolated-root').shadowRoot,b=s.getElementById('__vwb_brand_version'),t=s.getElementById('__vwb_version_reward_tip'),ctx=document.createElement('canvas').getContext('2d');return [b,t].map(e=>['background','color','border-color'].map(k=>{ctx.fillStyle=e.style.getPropertyValue(k);return ctx.fillStyle;}))}""")
    def hls(value):
        import colorsys
        assert value.startswith('#') and len(value)==7,value
        return colorsys.rgb_to_hls(*(int(value[i:i+2],16)/255 for i in (1,3,5)))
    def same_hue(left,right):
        delta=abs(hls(left)[0]-hls(right)[0])
        return min(delta,1-delta)<.02
    a,b=colors()
    assert a!=b and same_hue(a[0],b[0]),(a,b)
    _,light,saturation=hls(b[0])
    assert abs(light-.20)<.02 and abs(saturation-.30)<.04,(b,light,saturation)
    assert hls(b[1])[1]<hls(a[1])[1] and hls(b[1])[2]<hls(a[1])[2],(a,b)
    page.wait_for_timeout(180)
    c,d=colors()
    assert c!=a and d!=b and same_hue(c[0],d[0]),(a,c,d)
    assert 'Tu as trouvé' in tip.inner_text()
    assert not tip.locator('small').is_visible()
    assert page.evaluate("window.localStorage.getItem('visualWebBuilderDev.versionDiscoveries')")=='1'
    assert tip.evaluate("e=>getComputedStyle(e).transitionProperty.includes('opacity') && getComputedStyle(e).transitionProperty.includes('transform')")
    badge.hover();page.wait_for_timeout(120)
    assert tip.is_visible() and not ui.locator('#__vwb_action_tip').evaluate("e=>e.classList.contains('show')")
    assert tip.evaluate("e=>[e,...e.querySelectorAll('*')].every(x=>getComputedStyle(x).userSelect==='none')")
    assert tip.evaluate("""e=>['contextmenu','selectstart','dragstart'].every(type=>!e.querySelector('a').dispatchEvent(new Event(type,{bubbles:true,cancelable:true,composed:true})))""")
    tip.get_by_role('link').click(button='right',timeout=1500)
    assert page.evaluate('opened.length===0')
    tip.get_by_role('link').click(timeout=1500)
    assert page.evaluate("opened.length===1 && opened[0][0]==='https://github.com/BenEight8/Visual-Web-Builder'")
    tip.wait_for(state='detached',timeout=6500)
    assert badge.evaluate("e=>!e.style.getPropertyValue('background') && !e.dataset.vwbCelebrating")
    # Another successful sequence, after the existing cooldown, keeps the count.
    page.wait_for_timeout(2100)
    for _ in range(8): badge.click()
    tip.wait_for(state='visible')
    assert 'Tu as retrouvé' in tip.inner_text()
    assert tip.locator('small').inner_text()=='Découvert 2 fois'
    assert page.evaluate("window.localStorage.getItem('visualWebBuilderDev.versionDiscoveries')")=='2'
    assert not errors,errors
    browser.close()
print('PASS eight clicks, softened synchronized colors, first/repeat counter, fixed repository link and cleanup',flush=True)
