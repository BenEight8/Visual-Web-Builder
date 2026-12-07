"""Exercise production Update Center and category CSS in Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
popup=(root/'src/extension/update-popup.js').read_text()
css=(root/'src/client/overlay.css').read_text()
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_page(viewport={'width':1000,'height':750})
    page.set_content('<!doctype html><html><body></body></html>')
    page.evaluate("""() => {const a=Element.prototype.attachShadow;Element.prototype.attachShadow=function(o){return a.call(this,{...o,mode:'open'});};}""")
    page.add_script_tag(content=popup.replace('module.exports={mountUpdatePopup};','window.mountUpdatePopup=mountUpdatePopup;'))
    page.evaluate("""() => {window.popup=mountUpdatePopup(()=>{});window.show=(phase,notes='')=>popup.receive({open:true,instance:'test',state:{phase,current:'1.1.4-dev.37',channel:'DEV',version:'1.1.4-dev.38',notes,progress:0,message:'Test'}});show('current');}""")
    def samples():
        return page.evaluate("""async () => {const a=[];const s=document.querySelector('#vwb-update-popup-host').shadowRoot;const c=s.querySelector('.content');for(let i=0;i<24;i++){a.push([c.scrollHeight,c.clientHeight]);await new Promise(requestAnimationFrame);}return a;}""")
    short=samples()
    assert all(a<=b+1 for a,b in short),short
    page.evaluate("show('available','- Petite correction')")
    short=samples()
    assert all(a<=b+1 for a,b in short),short
    page.set_viewport_size({'width':650,'height':360})
    page.evaluate("show('available',Array(45).fill('- Notes de mise à jour longues, à lire intégralement.').join('\\n'))")
    long=samples()
    assert long[-1][0]>long[-1][1]+50,long
    bounds=page.evaluate("""() => {const s=document.querySelector('#vwb-update-popup-host').shadowRoot;const c=s.querySelector('.content'),a=s.querySelector('.actions').getBoundingClientRect();c.scrollTop=c.scrollHeight;return {scroll:c.scrollTop,top:a.top,bottom:a.bottom,vh:innerHeight};}""")
    assert bounds['scroll']>0 and bounds['top']>=0 and bounds['bottom']<=bounds['vh'],bounds
    page.set_viewport_size({'width':1000,'height':750})
    page.set_content('<!doctype html><html><body><div id="__vwb_root"><div id="__vwb_drawer" style="width:650px;height:220px;max-height:220px"><div id="__vwb_fields" style="grid-template-columns:repeat(4,minmax(0,1fr))">'+''.join('<div style="height:80px">Option</div>' for _ in range(24))+'</div></div></div></body></html>')
    page.add_style_tag(content=css)
    for direction in ('forward','backward'):
        values=page.evaluate("""async direction=>{const f=document.querySelector('#__vwb_fields'),d=document.querySelector('#__vwb_drawer');f.className='';void f.offsetWidth;f.classList.add('__vwb_tab_fields_in_'+direction);const a=[];for(let i=0;i<24;i++){a.push({x:getComputedStyle(d).overflowX,y:getComputedStyle(d).overflowY,h:d.clientHeight,scroll:d.scrollHeight});await new Promise(requestAnimationFrame);}f.className='';return {samples:a,after:getComputedStyle(d).overflowX};}""",direction)
        assert all(x['x']=='hidden' and x['y']=='auto' and x['scroll']>x['h'] for x in values['samples']),values
        assert len({x['h'] for x in values['samples']})==1,values
        assert values['after']=='auto',values
    print('DEV.37: popup frames, long-note scroll and both category directions PASS')
    browser.close()
