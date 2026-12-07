"""Regression: independent rolling opacity digits, fixed percent, no close X."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
    for width in (1440,720):
        pg=browser.new_page(viewport={'width':width,'height':850})
        errors=[]
        pg.on('pageerror', lambda e:errors.append(str(e)))
        pg.set_content('<!DOCTYPE html><html><head><title>Test</title></head><body><main><h1>Bonjour VWB</h1></main></body></html>')
        pg.evaluate('''() => {
          const m=new Map();const storage=()=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()});
          Object.defineProperty(window,'localStorage',{value:storage(),configurable:true});
          Object.defineProperty(window,'sessionStorage',{value:storage(),configurable:true});
          window.fetch=async()=>new Response('{}',{status:200});
        }''')
        pg.add_script_tag(content=(root/'tests/stable_runtime.generated.js').read_text())
        pg.wait_for_timeout(320)
        loc=lambda selector: pg.locator('vwb-isolated-root').locator(selector)
        loc('#__vwb_opacity_toggle').click()
        pg.wait_for_timeout(260)
        panel=loc('#__vwb_opacity_panel')
        assert panel.locator('.vwb-opacity-close').count()==0,'Close X must not exist'
        head=panel.locator('.vwb-opacity-head')
        title=head.locator('strong').first
        counter=head.locator('#__vwb_opacity_value')
        assert title.inner_text()=='Opacité des interfaces'
        assert abs(title.bounding_box()['y']-counter.bounding_box()['y'])<11
        percent=counter.locator('.vwb-opacity-percent-sign')
        assert percent.count()==1
        pct_id=percent.evaluate('(e)=>{window.__opacityPercentSign=e;return true}')
        range_el=loc('#__vwb_opacity_range')
        def setvalue(value):
            range_el.evaluate('''(e,value)=>{e.value=String(value);e.dispatchEvent(new Event('input',{bubbles:true}));}''',value)
        def settle(value):
            pg.wait_for_function("""value=>{const r=document.querySelector('vwb-isolated-root')?.shadowRoot;const e=r?.querySelector('#__vwb_opacity_value');return e&&!e.querySelector('.vwb-opacity-digit-roll')&&[...e.querySelectorAll('.vwb-opacity-digit')].map(x=>x.textContent).join('').trim()===String(value)}""",arg=value,timeout=4000)
            got=int(range_el.input_value())
            state=counter.locator('.vwb-opacity-digit').all_inner_texts()
            assert got==value,(got,value)
            assert ''.join(state).replace('\u00a0',' ').strip()==str(value),(value,state)
            assert counter.locator('.vwb-opacity-digit-roll').count()==0,'Pending animated digit'
            assert percent.inner_text()=='%'
            assert percent.evaluate('(e)=>e===window.__opacityPercentSign'),'Percent symbol replaced'
        setvalue(50);settle(50)
        setvalue(49);pg.wait_for_timeout(43)
        state=counter.evaluate('''(e)=>[...e.querySelectorAll('.vwb-opacity-digit')].map(x=>({text:x.innerText,rolling:!!x.querySelector('.vwb-opacity-digit-roll'),delay:x.style.getPropertyValue('--vwb-roll-delay'),dir:x.querySelector('.vwb-opacity-digit-roll')?.className||''}))''')
        assert state[0]['rolling']==False and state[1]['rolling'] and state[2]['rolling'],state
        assert state[1]['delay']=='34ms' and state[2]['delay']=='0ms',state
        assert 'down' in state[2]['dir']
        settle(49)
        setvalue(100);settle(100)
        setvalue(99);pg.wait_for_timeout(43)
        state=counter.evaluate('''e=>[...e.querySelectorAll('.vwb-opacity-digit')].map(x=>({rolling:!!x.querySelector('.vwb-opacity-digit-roll'),delay:x.style.getPropertyValue('--vwb-roll-delay')}))''')
        assert all(x['rolling'] for x in state),state
        assert [x['delay'] for x in state]==['68ms','34ms','0ms'],state
        settle(99)
        setvalue(100);pg.wait_for_timeout(43)
        state=counter.evaluate('''e=>[...e.querySelectorAll('.vwb-opacity-digit')].map(x=>({rolling:!!x.querySelector('.vwb-opacity-digit-roll'),delay:x.style.getPropertyValue('--vwb-roll-delay')}))''')
        assert all(x['rolling'] for x in state),state
        settle(100)
        setvalue(55);settle(55)
        setvalue(54);pg.wait_for_timeout(43)
        state=counter.evaluate('''(e)=>[...e.querySelectorAll('.vwb-opacity-digit')].map(x=>({rolling:!!x.querySelector('.vwb-opacity-digit-roll')}))''')
        assert [x['rolling'] for x in state]==[False,False,True],state
        settle(54)
        loc('#__vwb_opacity_toggle').click()
        assert not panel.evaluate('(e)=>e.classList.contains("open")')
        assert not errors,errors
        print('PASS odometer + popup',width)
        pg.close()
    browser.close()
