"""DEV.19 interaction regression test; real Chromium, mock host/network."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=b.new_page(viewport={'width':1600,'height':1000});page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('''<html><body style="margin:20px"><main id="main"><h1 id="one">Alpha text element</h1><p id="two" style="width:220px">Bravo text element</p><section id="section" style="height:1500px"><p>Section child</p></section><footer id="footer"><div id="deep">Bottom child</div></footer></main></body></html>''')
  page.evaluate('''()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.requests=[];window.fetch=async (target,opts)=>{requests.push([String(target),opts?.method]);return new Response(JSON.stringify({ok:true,items:[]}));};window.EventSource=class{addEventListener(){}close(){}};}''')
  cfg={'panelWidth':1480,'panelHeight':400,'extensionVersion':'1.1.2-dev.19','phpPreview':mode=='php'}
  page.add_script_tag(content=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1));page.wait_for_timeout(500)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  root=get('#__vwb_root');grip=get('#__vwb_width_grip'); hint=get('#__vwb_gesture_hint'); hover=get('#__vwb_hover_info'); preview=get('#__vwb_preview_box')
  # Empty states, safe actions and no mutation.
  for tab,button in [('HTML','#__vwb_html_pick_body'),('Avancé','#__vwb_advanced_pick_body')]:
   get('button[data-tab='+json.dumps(tab,ensure_ascii=False)+']').evaluate('e=>e.click()');page.wait_for_timeout(420)
   assert get('.__vwb_empty_state').count()==1,(mode,tab)
   assert get(button).is_enabled();get(button).click();page.wait_for_timeout(150)
   if mode=='php':
    controls=get('#__vwb_fields input,#__vwb_fields textarea,#__vwb_fields button');assert controls.evaluate_all('es=>es.every(e=>e.disabled)')
   # Escape with focus on page, without selecting another element.
   page.locator('#one').hover();page.evaluate('document.activeElement?.blur()');page.keyboard.press('Escape');page.wait_for_timeout(120)
   assert get('.__vwb_empty_state').count()==1,(mode,tab,'escape')
  get('button[data-tab="Essentiel"]').evaluate('e=>e.click()');page.wait_for_timeout(420)
  page.locator('#one').click();page.locator('#two').hover();page.wait_for_timeout(350);assert hover.is_visible(),mode
  page.keyboard.down('Alt');page.wait_for_timeout(120);assert hover.is_visible(),(mode,'Alt unrelated');assert not hint.is_visible();page.keyboard.up('Alt')
  page.locator('#one').hover();page.keyboard.down('Shift');page.wait_for_timeout(100);assert hint.is_visible();page.keyboard.up('Shift')
  get('button[data-tab="Texte"]').hover();page.keyboard.down('Shift');page.wait_for_timeout(100);assert not hint.is_visible(),(mode,'UI shift');page.keyboard.up('Shift')
  tab=get('button[data-tab="Texte"]');tab.click();page.wait_for_timeout(400);assert tab.evaluate('e=>getComputedStyle(e).backgroundColor')!='rgba(0, 0, 0, 0)';page.mouse.move(10,100);page.wait_for_timeout(200);assert tab.evaluate('e=>getComputedStyle(e).backgroundColor')=='rgba(0, 0, 0, 0)'
  # Native Shift selection should not leave a Range even when prior native text was selected.
  page.locator('#one').click();page.keyboard.down('Shift');page.locator('#two').click();page.keyboard.up('Shift');assert page.evaluate('getSelection().toString()')=='',mode
  if mode=='php':
   page.locator('#two').dblclick();assert page.evaluate('getSelection().toString()')=='';assert page.locator('#two').get_attribute('contenteditable') is None
  # Grip should follow the actual collapsing panel, without an opaque bar.
  assert grip.evaluate('e=>getComputedStyle(e).backgroundColor')=='rgba(0, 0, 0, 0)'
  for _ in range(2):
   get('#__vwb_collapse').click();page.wait_for_timeout(110)
   g,r=root.evaluate('e=>[e.querySelector("#__vwb_width_grip").getBoundingClientRect().toJSON(),e.getBoundingClientRect().toJSON()]');assert g and abs(g['height']-r['height'])<2,(mode,g,r)
   page.wait_for_timeout(500);g=grip.bounding_box();r=root.bounding_box();assert abs(g['height']-r['height'])<2
  # Select body through HTML empty state; use child list (main contains nested elements).
  page.locator('#one').hover();page.evaluate('document.activeElement?.blur()');page.keyboard.press('Escape');get('button[data-tab="HTML"]').evaluate('e=>e.click()');page.wait_for_timeout(420);get('#__vwb_html_pick_body').click();page.wait_for_timeout(150)
  get('#__vwb_child_toggle').dblclick();page.wait_for_timeout(280);assert not get('#__vwb_children_panel').evaluate('e=>e.classList.contains("open")');assert page.locator('body').evaluate('e=>e.classList.contains("__vwb_selected")')
  get('#__vwb_child_toggle').click();page.wait_for_timeout(280)
  twist=get('#__vwb_children_tree .twisty').first;twist.dblclick();page.wait_for_timeout(280);assert get('#__vwb_children_tree .twisty').first.get_attribute('aria-expanded')=='false';assert get('#__vwb_children_tree').is_visible();assert page.locator('body').evaluate('e=>e.classList.contains("__vwb_selected")')
  twist.click();page.wait_for_timeout(300);assert twist.get_attribute('aria-expanded')=='true'
  row=get('#__vwb_children_tree .__vwb_child_row').filter(has_text='footer#footer').first;row.hover();page.wait_for_timeout(450)
  assert page.evaluate('scrollY')>300,(mode,page.evaluate('scrollY'));assert preview.is_visible(),(mode,'preview cleared after scroll');assert preview.bounding_box()['height']>0
  if mode=='php':
   get('#__vwb_toggle').click();page.wait_for_timeout(250);page.evaluate('window.scrollTo(0,0)');page.locator('#two').dblclick(position={'x':20,'y':8});assert page.evaluate('getSelection().toString()')!='', 'PHP read mode should permit native selection'
  assert not errors,errors
  assert not page.evaluate("requests.some(r=>/php-css-apply|\\/style(?:-batch)?$|\\/html$/.test(r[0]))"),page.evaluate('requests')
  page.close();print('PASS',mode,'empty states, modifiers, native selection, tab hover, grip, child toggle and scroll preview',flush=True)
 b.close()
