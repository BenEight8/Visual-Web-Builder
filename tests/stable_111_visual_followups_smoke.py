"""Visual regression for VWB 1.1.1 public: category selection, crumbs, DOM search centering."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html='''<!doctype html><html><head><style>body{margin:0} section{height:410px;margin:10px;background:#fafafa} #target{height:105px;background:#e5eefa}</style></head><body>
<main id="main"><section id="start"><h1>Beginning</h1><p>Paragraph with text</p></section>
<section>Middle 1</section><section>Middle 2</section><section>Middle 3</section><section>Middle 4</section>
<section><div id="target"><span id="deep">Destination element</span></div></section><section>Final</section>
</main></body></html>'''
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    for viewport in (1350,720):
        page=browser.new_page(viewport={'width':viewport,'height':820})
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        page.set_content(html)
        page.evaluate('''() => {const mk=m=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()}); Object.defineProperty(window,'sessionStorage',{value:mk(new Map()),configurable:true});Object.defineProperty(window,'localStorage',{value:mk(new Map()),configurable:true});window.fetch=async()=>new Response('{}',{status:200});}''')
        page.add_script_tag(content=(root/'tests/stable_runtime.generated.js').read_text())
        page.wait_for_timeout(450)
        loc=lambda s:page.locator('vwb-isolated-root').locator(s)
        page.evaluate("document.querySelector('#start h1').dispatchEvent(new MouseEvent('click',{bubbles:true}))")
        # Force select by actual pointer for breadcrumb creation
        page.evaluate("document.querySelector('#start h1').click()")
        page.wait_for_timeout(150)
        # The previous category active selection must be a full-size button even after animation.
        def check_indicator():
            return loc('#__vwb_tab_selection_indicator').evaluate('''e=>{const b=e.parentElement.querySelector('button[data-tab].active');const r=e.getBoundingClientRect(),br=b.getBoundingClientRect();return {dw:Math.abs(br.width-r.width),dh:Math.abs(br.height-r.height),dx:Math.abs(br.left-r.left),dy:Math.abs(br.top-r.top),vis:getComputedStyle(e).opacity}}''')
        print('before hide',viewport,check_indicator())
        assert check_indicator()['dw']<1.6,check_indicator()
        loc('#__vwb_hide').click()
        page.wait_for_timeout(450)
        loc('#__vwb_fab').click()
        page.wait_for_timeout(490)
        ind=check_indicator();print('after show',viewport,ind)
        assert ind['dw']<1.6 and ind['dh']<1.6 and ind['dx']<1.6,ind
        # Hover breadcrumb -> ONLY details card, not the unrelated instruction tooltip.
        crumbs=loc('#__vwb_breadcrumbs button.__vwb_crumb')
        assert crumbs.count()>0, 'Breadcrumbs missing'
        crumb=crumbs.last
        crumb.hover()
        page.wait_for_timeout(70)
        info=loc('#__vwb_crumb_info')
        print('crumb tip',viewport, info.evaluate('e=>({visible:e.classList.contains("show"),text:e.textContent})'))
        assert info.evaluate('e=>e.classList.contains("show")'), 'Detail tooltip missing'
        assert not loc('#__vwb_action_tip').evaluate('e=>e.classList.contains("show")'), 'Unexpected instruction tooltip'
        crumb.click()
        page.mouse.move(900,280)
        page.wait_for_timeout(210)
        assert not info.evaluate('e=>e.classList.contains("show")'), 'Detail tip did not close'
        # The child explorer uses the SAME animated info card, not the old help tooltip.
        page.evaluate("document.querySelector('#start').click()")
        page.wait_for_timeout(80)
        toggle=loc('#__vwb_child_toggle')
        assert toggle.count()==1,'Child explorer toggle missing'
        toggle.click()
        page.wait_for_timeout(120)
        rows=loc('#__vwb_children_panel .__vwb_child_row')
        assert rows.count()>0,'Child rows missing'
        rows.first.hover()
        page.wait_for_timeout(60)
        assert info.evaluate('e=>e.classList.contains("show")'), 'Animated child info missing'
        assert not loc('#__vwb_action_tip').evaluate('e=>e.classList.contains("show")'), 'Instruction tip on child row'
        page.mouse.move(900,280)
        page.wait_for_timeout(210)
        # Click the DOM search and hover a far result. The page must be centered before preview.
        loc('#__vwb_dom_search').click()
        loc('#__vwb_dom_search_panel input').fill('#target')
        page.wait_for_timeout(100)
        buttons=loc('#__vwb_dom_search_results button[role=option]:not(.vwb-dom-tree-context)')
        assert buttons.count()>=1,'target not found'
        y0=page.evaluate('window.scrollY')
        buttons.first.hover()
        page.wait_for_timeout(120)
        y1=page.evaluate('window.scrollY')
        rect=page.evaluate('''() => {const r=document.querySelector('#target').getBoundingClientRect();return {top:r.top,height:r.height,mid:r.top+r.height/2}}''')
        print('search scroll',viewport, y0,y1,rect)
        assert y1>y0+200,(y0,y1)
        assert abs(rect['mid']-820/2)<135,rect
        assert not errors,errors
        page.close()
        print('PASS visual followups',viewport)
    browser.close()
