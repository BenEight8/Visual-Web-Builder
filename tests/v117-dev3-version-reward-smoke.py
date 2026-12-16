"""DEV.3: softened synchronized palette, durable repeat count, off-hover and fixed GitHub link."""
from pathlib import Path
import json, os, subprocess
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
cfg={'panelWidth':1300,'panelHeight':400,'extensionVersion':'1.1.7-dev.3'}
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
        return page.evaluate("""()=>{const s=document.querySelector('vwb-isolated-root').shadowRoot,b=s.getElementById('__vwb_brand_version'),t=s.getElementById('__vwb_version_reward_tip');return [b,t].map(e=>['background','color','border-color'].map(k=>e.style.getPropertyValue(k)))}""")
    def hue(value):
        import re
        return float(re.search(r'hsl\\(([-.0-9]+)',value).group(1))
    a,b=colors();assert a!=b and abs(hue(a[0])-hue(b[0]))<0.1,(a,b)
    assert '30%' in b[0] and '20%' in b[0] and '36%' in b[1],b
    page.wait_for_timeout(180)
    c,d=colors();assert c!=a and d!=b and abs(hue(c[0])-hue(d[0]))<0.1,(a,c,d)
    assert 'Tu as trouvé' in tip.inner_text()
    assert not tip.locator('small').is_visible()
    assert page.evaluate("window.localStorage.getItem('visualWebBuilderDev.versionDiscoveries')")=='1'
    assert tip.evaluate("e=>getComputedStyle(e).transitionProperty.includes('opacity') && getComputedStyle(e).transitionProperty.includes('transform')")
    badge.hover();page.wait_for_timeout(120)
    assert tip.is_visible() and not ui.locator('#__vwb_action_tip').evaluate("e=>e.classList.contains('show')")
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
