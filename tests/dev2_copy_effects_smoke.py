from pathlib import Path
from playwright.sync_api import sync_playwright
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
    b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    for width in (490,1350):
        page=b.new_page(viewport={'width':width,'height':850});page.set_content('<h1>Hello</h1>');page.evaluate('''()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response('{}',{status:200});}''');page.add_script_tag(content=rt);page.wait_for_timeout(300)
        tip=page.locator('vwb-isolated-root').locator('#__vwb_dock_tip')
        # Directly exercise each visual style separately from the progression test.
        for tone,expected in [('mint','bounce'),('electric','scan'),('orbit','orbit'),('glitch','glitch'),('prism','crown'),('finale','crown')]:
            tip.evaluate('''(e,tone)=>{e.classList.remove('show');e.dataset.copyTone=tone;e.innerHTML='<span class="vwb-copy-message">Test visuel · message de copie</span>';e.style.top='30px';e.style.left='10px';void e.offsetWidth;e.classList.add('show')}''',tone)
            assert expected in tip.locator('span').evaluate('e=>getComputedStyle(e).animationName')
            if tone in ('prism','finale'):
                assert 'rainbow' in tip.evaluate('e=>getComputedStyle(e).animationName')
                a=tip.evaluate('e=>getComputedStyle(e).backgroundPosition');page.wait_for_timeout(450);c=tip.evaluate('e=>getComputedStyle(e).backgroundPosition');assert a!=c,(tone,a,c)
                assert 'sweep' in tip.evaluate('e=>getComputedStyle(e,"::before").animationName')
            if tone=='electric':
                a=tip.evaluate('e=>getComputedStyle(e).boxShadow');page.wait_for_timeout(450);c=tip.evaluate('e=>getComputedStyle(e).boxShadow');assert a!=c,(a,c)
            assert tip.evaluate('e=>e.getBoundingClientRect().right')<=width
        page.emulate_media(reduced_motion='reduce');assert tip.evaluate('e=>getComputedStyle(e).animationName')=='none';assert tip.locator('span').evaluate('e=>getComputedStyle(e).animationName')=='none';assert tip.evaluate('e=>getComputedStyle(e,"::before").display')=='none'
        print('PASS animated gradient, glow, entrance, reduced motion',width,flush=True);page.close()
    b.close()
