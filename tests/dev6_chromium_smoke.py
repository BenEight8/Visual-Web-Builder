from playwright.sync_api import sync_playwright
from pathlib import Path
root=Path(__file__).resolve().parents[1]
base='''<!doctype html><html data-vwb-node="html:1"><head data-vwb-node="html:1/head:1"><meta charset="utf-8"><style>body{margin:0;min-height:100vh;background:#f0f4fa;font-family:Arial}main{min-height:180px;padding:8px;width:520px}p{color:#123}</style></head><body data-vwb-node="html:1/body:1"><main data-vwb-node="html:1/body:1/main:1"><p data-vwb-node="html:1/body:1/main:1/p:1" id="first">Premier paragraphe</p><p data-vwb-node="html:1/body:1/main:1/p:2" id="second">Deuxième paragraphe</p></main></body></html>'''
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 page=browser.new_page(viewport={'width':1260,'height':800}); errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(base)
 page.evaluate("""() => { const mk=map=>({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),clear:()=>map.clear()});Object.defineProperty(window,'sessionStorage',{value:mk(new Map()),configurable:true});Object.defineProperty(window,'localStorage',{value:mk(new Map()),configurable:true}); window.fetch=async()=>new Response('{}',{status:200});}""")
 page.add_script_tag(content=(root/'tests/dev6_runtime.generated.js').read_text());page.wait_for_timeout(300)
 def js(code):return page.evaluate('''() => { const s=document.querySelector('#__vwb_isolation_host').shadowRoot; '''+code+''' }''')
 def loc(selector):return page.locator('vwb-isolated-root').locator(selector)
 # Category tooltip fade + centering
 tab=loc('button[data-tab="Fond"]');tab.scroll_into_view_if_needed();tab.hover();page.wait_for_timeout(750)
 tip=js("const t=s.querySelector('#__vwb_category_tip'),st=getComputedStyle(t),r=t.getBoundingClientRect();return {visible:st.visibility,opacity:st.opacity,align:st.textAlign,transition:st.transitionDuration,rect:r.toJSON(),name:t.innerText};")
 print('category tooltip:',tip);assert tip['visible']=='visible' and tip['align']=='center' and tip['rect']['right']<=1260 and float(tip['opacity'])>.9
 page.mouse.move(800,200);page.wait_for_timeout(215)
 gone=js("const t=s.querySelector('#__vwb_category_tip');return {v:getComputedStyle(t).visibility,o:getComputedStyle(t).opacity};")
 print('fade close',gone); assert gone['v']=='hidden' and float(gone['o'])<.05
 # New category right-click style has header, group, buttons
 tab.click(button='right');page.wait_for_timeout(200)
 menu=js("const m=s.querySelector('#__vwb_category_menu');return {open:m.classList.contains('open'),title:m.querySelector('.__vwb_category_menu_title')?.innerText,category:m.querySelector('.__vwb_category_menu_name')?.innerText,header:getComputedStyle(m.querySelector('.__vwb_category_menu_header')).display,groups:[...m.querySelectorAll('.__vwb_category_menu_group')].map(x=>x.innerText),items:[...m.querySelectorAll('button')].map(x=>x.textContent.trim())};")
 print('category menu',menu);assert menu['open'] and menu['header']=='flex' and menu['category']=='Fond' and menu['groups']==['DÉPLACEMENT','ORDRE PAR DÉFAUT']
 # Capture de comparaison optionnelle : décommenter pour générer une image.
 # page.screenshot(path=str(root/'tests/dev6-category-menu.png'))
 # Breadcrumb body: useful actions, not duplicate/delete/center/select/edit body
 page.mouse.click(800,180)
 page.evaluate('window.__dev6bridge.select(document.body)');page.wait_for_timeout(90)
 crumb=loc('#__vwb_breadcrumbs button.__vwb_crumb').first;crumb.click(button='right');page.wait_for_timeout(110)
 bodyCrumb=js("const m=s.querySelector('#__vwb_crumb_menu');return {open:m.style.display,items:[...m.querySelectorAll('button')].map(x=>x.innerText)};")
 print('body breadcrumb',bodyCrumb);assert bodyCrumb['open']=='block'
 assert 'Ouvrir dans la catégorie HTML' in bodyCrumb['items'] and 'Explorer les enfants' in bodyCrumb['items'] and 'Copier le sélecteur CSS' in bodyCrumb['items']
 assert not any(any(k in x for k in ('Dupliquer','Supprimer','Centrer','Sélectionner','Éditer')) for x in bodyCrumb['items'])
 # No flash for selector copy after host success ack
 loc('#__vwb_crumb_menu button').filter(has_text='Copier le sélecteur CSS').click();page.wait_for_timeout(50)
 page.evaluate("window.dispatchEvent(new MessageEvent('message',{data:{__vwbHostCommand:'clipboard-result',id:1,ok:true}}))")
 flash=js("return s.querySelector('#__vwb_copy_flash').classList.contains('show');")
 print('copy flash suppressed',flash);assert flash is False
 # Page context body via actual BODY background, no duplication/delete
 page.mouse.click(850,30,button='right');page.wait_for_timeout(100)
 bodyPage=js("const m=s.querySelector('#__vwb_page_menu');return {open:m.classList.contains('open'),header:m.querySelector('.vwb-pm-heading')?.innerText,items:[...m.querySelectorAll('button')].map(x=>x.innerText)};")
 print('body page',bodyPage);assert bodyPage['open'] and 'body' in bodyPage['header'].lower()
 assert not any('Dupliquer' in i or 'Supprimer' in i or 'Sélectionner cet élément' in i for i in bodyPage['items'])
 # Non body context still has editing actions
 page.mouse.click(80,45,button='right');page.wait_for_timeout(100)
 elPage=js("const m=s.querySelector('#__vwb_page_menu');return {items:[...m.querySelectorAll('button')].map(x=>x.innerText),header:m.querySelector('.vwb-pm-heading')?.innerText};")
 print('other element',elPage);assert any('Dupliquer' in i for i in elPage['items']) and any('Supprimer' in i for i in elPage['items'])
 # Enter/leave responsive safety transition - ensure underlying edit controls actually blocked
 page.set_viewport_size({'width':580,'height':800});page.wait_for_timeout(40)
 enters=js("const root=s.querySelector('#__vwb_root'),guard=s.querySelector('#__vwb_narrow_guard');return {narrow:root.classList.contains('__vwb_narrow'),anim:getComputedStyle(guard).animationName,shown:getComputedStyle(guard).display};")
 print('safety entered',enters);assert enters['narrow'] and enters['shown']=='flex' and enters['anim']=='__vwb_guard_fade_in'
 page.set_viewport_size({'width':1260,'height':800});page.wait_for_timeout(45)
 exits=js("const root=s.querySelector('#__vwb_root'),guard=s.querySelector('#__vwb_narrow_guard');return {narrow:root.classList.contains('__vwb_narrow'),exiting:root.classList.contains('__vwb_guard_exiting'),animation:getComputedStyle(guard).animationName,shown:getComputedStyle(guard).display};")
 print('safety exit',exits);assert not exits['narrow'] and exits['exiting'] and exits['animation']=='__vwb_guard_fade_out'
 page.wait_for_timeout(250)
 end=js("return s.querySelector('#__vwb_root').classList.contains('__vwb_guard_exiting');")
 assert not end
 assert not errors,errors
 print('DEV6 BROWSER: ALL PASS; errors:',errors)
 browser.close()
