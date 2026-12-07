"""Generated runtime: real Chromium DOM interactions, no native VS Code host."""
from pathlib import Path
from playwright.sync_api import sync_playwright
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
rt=rt.replace('  const noticeObserver=new MutationObserver','  window.testNotice=text=>{notice.textContent=text;};\n  const noticeObserver=new MutationObserver',1)
rt=rt.replace('  function urlIsTruncated(){','  window.testUrlTruncation=()=>urlIsTruncated();\n  function urlIsTruncated(){',1)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':1600,'height':1000});page.set_default_timeout(3000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('<h1 id="title" data-vwb-node="html:1/body:1/h1:1" style="width:220px">Hello</h1><p>Test</p>')
 page.evaluate('''()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true}),{status:200});window.EventSource=class{addEventListener(){}close(){}};}''')
 page.add_script_tag(content=rt);page.wait_for_timeout(600)
 get=lambda s:page.locator('vwb-isolated-root').locator(s)
 root=get('#__vwb_root');grip=get('#__vwb_width_grip');zoom=get('#__vwb_zoom_dock');url=get('#__vwb_url_dock');brand=get('#__vwb_brand_name');cat=get('#__vwb_category_tip');tip=get('#__vwb_action_tip')
 def drag(dx):
  g=grip.bounding_box();x=g['x']+g['width']/2;y=g['y']+g['height']/2
  page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+dx,y,steps=10);page.mouse.up();page.wait_for_timeout(400)
 old=root.bounding_box();drag(150);r=root.bounding_box();assert abs(r['width']-(old['width']-300))<3,(old,r);assert abs(r['x']+r['width']/2-(old['x']+old['width']/2))<1
 assert abs(zoom.bounding_box()['x']+zoom.bounding_box()['width']-(r['x']+r['width']))<3
 assert abs(url.bounding_box()['x']-r['x'])<3
 drag(-400);r=root.bounding_box();assert r['width']<=1594.1 and r['width']>=1590,r;assert r['x']>=2.9
 grip.dblclick();page.wait_for_timeout(350);assert abs(root.bounding_box()['width']-old['width'])<3
 print('PASS centered width, dock alignment, maximum, reset',flush=True)
 brand.hover();page.wait_for_timeout(150);assert '__vwb_brand_hover' in brand.get_attribute('class');colors=brand.evaluate("e=>Array.from(e.querySelectorAll('.vwb-brand-letter'),l=>getComputedStyle(l).color)");assert len(set(colors))>3,colors
 page.wait_for_timeout(3200);assert brand.get_attribute('data-vwb-brand-effect') is None
 page.mouse.move(10,100);page.wait_for_timeout(150);assert '__vwb_brand_hover' not in brand.get_attribute('class');assert brand.evaluate("e=>Array.from(e.querySelectorAll('.vwb-brand-letter')).every(l=>!l.style.color)")
 print('PASS cursor rainbow and paused title scheduling',flush=True)
 # Use slider input and check same button step logic as click.
 zoom.locator('input[type=range]').evaluate("e=>{e.value='95';e.dispatchEvent(new Event('input',{bubbles:true}))}");page.wait_for_timeout(350)
 for button,expected in [('plus','Augmenter'),('minus','Réduire')]:
  zoom.locator('[data-zoom='+button+']').hover();page.wait_for_timeout(220);assert expected+' le zoom de 5 %' in tip.inner_text(),tip.inner_text()
 zoom.locator('[data-zoom=plus]').click();page.wait_for_timeout(350);assert zoom.locator('.vwb-zoom-sr').first.text_content()=='100 %'
 print('PASS dynamic zoom step tooltip',flush=True)
 # URL measurement at fractional edge, direct field width rather than docking animation.
 address=url.locator('.vwb-url-value');address.evaluate("e=>{e.value='file:///d:/Bureau/Dossier%20de%20jeux%20test%20fait%20par%20Grok/game/index.html';}")
 measurement=address.evaluate("e=>{const c=getComputedStyle(e),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');ctx.font=c.font;return ctx.measureText(e.value).width+parseFloat(c.paddingLeft)+parseFloat(c.paddingRight)+parseFloat(c.borderLeftWidth)+parseFloat(c.borderRightWidth)}")
 address.evaluate('(e,w)=>{e.style.setProperty("flex","0 0 auto","important");e.style.setProperty("width",w+"px","important")}',measurement-.35)
 assert page.evaluate('testUrlTruncation()'),measurement
 print('PASS URL detection at fractional clipping threshold',flush=True)
 address.evaluate('e=>{e.style.removeProperty("width");e.style.removeProperty("flex");}');page.mouse.move(10,100)
 # Category tooltip survives click while cursor stays, and fields animate in both directions.
 a=get('#__vwb_tabs [data-tab="Position"]');a.hover();page.wait_for_timeout(650);assert 'show' in cat.get_attribute('class');a.click();assert 'show' in cat.get_attribute('class');assert get('#__vwb_fields').evaluate("e=>e.classList.contains('__vwb_tab_fields_in_forward')");page.wait_for_timeout(350);assert 'show' in cat.get_attribute('class')
 c=get('#__vwb_tabs [data-tab="Essentiel"]');c.hover();page.wait_for_timeout(600);c.click();assert 'show' in cat.get_attribute('class');assert get('#__vwb_fields').evaluate("e=>e.classList.contains('__vwb_tab_fields_in_backward')")
 print('PASS category slides and tooltip retained after click',flush=True)
 # edit text
 page.locator('#title').click();page.wait_for_timeout(200);page.locator('#title').dblclick();page.wait_for_timeout(100);assert page.locator('#title').get_attribute('contenteditable')=='true';box=get('#__vwb_box');assert not box.locator('.h').first.is_visible();assert not box.locator('.edge').first.is_visible();page.keyboard.press('Escape');page.wait_for_timeout(100);assert page.locator('#title').get_attribute('contenteditable') is None;assert box.locator('.h').first.is_visible()
 print('PASS text editing disables handles and restores on Escape',flush=True)
 page.evaluate("testNotice('⚠ Déplacement impossible · Règle CSS partagée')");page.mouse.move(10,100);page.wait_for_timeout(1300);bar=get('#__vwb_statusbar');timer=get('#__vwb_notice_timer');assert float(timer.inner_text().split()[0])<3.6
 bar.hover();page.wait_for_timeout(150);assert timer.inner_text()=='4.4 s',timer.inner_text();page.wait_for_timeout(900);assert timer.inner_text()=='4.4 s';page.mouse.move(10,100);page.wait_for_timeout(450);assert 3.6<float(timer.inner_text().split()[0])<4.4
 print('PASS notice hover resets and pauses',flush=True)
 assert not errors,errors
 b.close()
