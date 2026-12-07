"""Visual Web Builder 1.1.1-dev.7: real Chromium pointer and animation regressions."""
from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).resolve().parents[1]
base='''<!doctype html><html data-vwb-node="html:1"><head data-vwb-node="html:1/head:1"><meta charset="utf-8"></head><body data-vwb-node="html:1/body:1" style="margin:0;min-height:100vh;background:#eef1f7"><h1 data-vwb-node="html:1/body:1/h1:1" id="target" style="margin:110px">Test VWB</h1></body></html>'''
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 page=browser.new_page(viewport={'width':1280,'height':830}); errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(base)
 page.evaluate("""() => {const mk=m=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),clear:()=>m.clear()});Object.defineProperty(window,'sessionStorage',{value:mk(new Map()),configurable:true});Object.defineProperty(window,'localStorage',{value:mk(new Map()),configurable:true});window.fetch=async()=>new Response('{}',{status:200});} """)
 page.add_script_tag(content=(root/'tests/dev7_runtime.generated.js').read_text());page.wait_for_timeout(250)
 def js(code):return page.evaluate('''() => {const s=document.querySelector('#__vwb_isolation_host').shadowRoot;'''+code+'''}''')
 def loc(sel):return page.locator('vwb-isolated-root').locator(sel)
 # 1. Menu CSS: header/actions are centered without moving icons or position.
 tab=loc('button[data-tab="Fond"]');tab.scroll_into_view_if_needed();tab.click(button='right');page.wait_for_timeout(210)
 look=js("""const m=s.querySelector('#__vwb_category_menu'),b=m.querySelector('button'),a=m.querySelector('.__vwb_category_menu_action'),mark=m.querySelector('.__vwb_category_menu_mark'),position=m.querySelector('.__vwb_category_menu_position');return {open:m.classList.contains('open'),label:getComputedStyle(a).textAlign,header:getComputedStyle(m.querySelector('.__vwb_category_menu_header_text')).textAlign,group:getComputedStyle(m.querySelector('.__vwb_category_menu_group')).textAlign,markLeft:mark.getBoundingClientRect().left,positionRight:position.getBoundingClientRect().right,menuRight:m.getBoundingClientRect().right,items:m.querySelectorAll('button').length};""")
 assert look['open'] and look['label']=='center' and look['header']=='center' and look['group']=='center' and look['items']==5,look
 print('CSS menu aligned:',look)
 # 2. Closing fade-down is rendered while menu is visible; no empty flash.
 page.mouse.click(900,240);page.wait_for_timeout(35)
 fading=js("""const m=s.querySelector('#__vwb_category_menu');return {closing:m.classList.contains('closing'),display:getComputedStyle(m).display,animation:getComputedStyle(m).animationName,stillContainsText:m.innerText.includes('Placer en')};""")
 assert fading['closing'] and fading['display']=='block' and fading['animation']=='__vwb_category_menu_out' and fading['stillContainsText'],fading
 page.wait_for_timeout(210)
 hidden=js("""const m=s.querySelector('#__vwb_category_menu');return {closing:m.classList.contains('closing'),display:getComputedStyle(m).display,childCount:m.children.length};""")
 assert not hidden['closing'] and hidden['display']=='none' and hidden['childCount']==0,hidden
 print('CSS menu closed with fade-down:',fading,'->',hidden)
 # 3. DEV.9: the active-tab frame slides independently of the subtle fields entrance.
 def tab_indicator():return js("""const t=s.querySelector('#__vwb_tabs'),b=t.querySelector('button.active'),i=t.querySelector('#__vwb_tab_selection_indicator'),a=b.getBoundingClientRect(),r=i.getBoundingClientRect();return {tab:b.dataset.tab,activeX:a.x,outlineX:r.x,activeWidth:a.width,outlineWidth:r.width,transition:getComputedStyle(i).transitionProperty,fieldsAnimation:s.querySelector('#__vwb_fields').getAnimations().length};""")
 loc('button[data-tab="Position"]').click();page.wait_for_timeout(28)
 forwards=tab_indicator()
 assert forwards['fieldsAnimation']>0 and forwards['tab']=='Position' and forwards['transition'].find('transform')>=0,forwards
 loc('button[data-tab="Essentiel"]').click();page.wait_for_timeout(25)
 backwards=tab_indicator()
 assert backwards['fieldsAnimation']>0 and backwards['tab']=='Essentiel',backwards
 page.wait_for_timeout(350)
 settled=tab_indicator()
 assert abs(settled['outlineX']-settled['activeX'])<1.25 and abs(settled['outlineWidth']-settled['activeWidth'])<1.25 and settled['fieldsAnimation']==0,settled
 print('CSS active-tab border slide + fields entrance:',forwards,backwards,settled)
 # 4. Grip tooltip must remain visible throughout click and active dragging.
 grip=loc('#__vwb_resize_handle');r=grip.bounding_box();assert r and r['width']>0,r
 x=r['x']+r['width']/2;y=r['y']+r['height']/2
 page.mouse.move(x,y);page.wait_for_timeout(260)
 init=js("""const t=s.querySelector('#__vwb_action_tip');return {visible:t.classList.contains('show'),text:t.innerText,gripRect:s.querySelector('#__vwb_resize_handle').getBoundingClientRect().toJSON()};""")
 assert init['visible'],init
 page.evaluate("""() => {const s=document.querySelector('#__vwb_isolation_host').shadowRoot,t=s.querySelector('#__vwb_action_tip');window.__vwbTooltipMutations=[];new MutationObserver(()=>{window.__vwbTooltipMutations.push({show:t.classList.contains('show'),text:t.innerText});}).observe(t,{attributes:true,attributeFilter:['class']});} """)
 page.mouse.down();page.wait_for_timeout(65)
 pressed=js("""const sroot=s.querySelector('#__vwb_root'),t=s.querySelector('#__vwb_action_tip');return {dragging:sroot.classList.contains('__vwb_menu_grabbing')||document.documentElement.classList.contains('__vwb_menu_grabbing'),visible:t.classList.contains('show'),text:t.innerText};""")
 assert pressed['dragging'] and pressed['visible'],pressed
 page.mouse.move(x+10,y-16,steps=6);page.wait_for_timeout(60)
 midway=js("""const t=s.querySelector('#__vwb_action_tip');return {visible:t.classList.contains('show'),text:t.innerText};""")
 assert midway['visible'],midway
 page.mouse.move(x,y,steps=3);page.mouse.up();page.wait_for_timeout(100)
 released=js("""const t=s.querySelector('#__vwb_action_tip');return {visible:t.classList.contains('show'),text:t.innerText};""")
 mutations=page.evaluate('window.__vwbTooltipMutations')
 # No tooltip hidden/reshown on the same active grip, even at release.
 assert all(m['show'] for m in mutations),mutations
 assert released['visible'],released
 print('Grip tooltip continuous hover -> down -> drag -> up:',init,pressed,midway,released,'mutations',mutations)
 # 5. Motion accessibility: the tab frame jumps instantly under reduced motion.
 page.emulate_media(reduced_motion='reduce')
 loc('button[data-tab="Position"]').click();page.wait_for_timeout(30)
 reduced=tab_indicator()
 assert reduced['fieldsAnimation']==0 and abs(reduced['outlineX']-reduced['activeX'])<1.25,reduced
 assert not errors,errors
 print('DEV7 CHROMIUM: ALL PASS, zero page errors')
 browser.close()
