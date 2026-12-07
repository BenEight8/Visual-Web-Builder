"""PIN gate, cancellation, real deck handoff and max-width grip feedback."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
from pin_test_support import test_pin, install_test_crypto
pin_code=test_pin()
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text().replace('  const noticeObserver=new MutationObserver','  window.testNotice=text=>{notice.textContent=text;};\n  const noticeObserver=new MutationObserver',1)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=b.new_page(viewport={'width':1500,'height':920});page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body><main id="contenu"><section class="container"><form class="form-card"><button class="btn" type="button">Test</button></form></section></main></body></html>')
  page.evaluate('''()=>{let m=new Map([["__vwb_developer_enabled","1"]]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
  install_test_crypto(page)
  cfg={'panelWidth':1494,'panelHeight':400,'extensionVersion':'1.1.2-dev.50','phpPreview':mode=='php','developerPin':'6789'}
  page.add_script_tag(content=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1));page.wait_for_timeout(400)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  title=get('#__vwb_brand_name');letters=title.locator('.vwb-brand-letter');pin=get('#__vwb_developer_pin');tab=get('button[data-tab="Développeur"]')
  def pos(i):
   r=letters.nth(i).bounding_box();return r['x']+r['width']/2,r['y']+r['height']/2
  def hold(t):page.mouse.move(*pos(1));page.mouse.down();page.wait_for_timeout(t)
  def unlock():
   for i in [1,8,12]:page.mouse.click(*pos(i))
   hold(1600);page.mouse.up();page.wait_for_timeout(230);assert pin.is_visible() and tab.count()==0
  unlock();ring=pin.locator('rect');a=ring.evaluate('e=>getComputedStyle(e).strokeDashoffset');page.wait_for_timeout(150);assert ring.evaluate('e=>getComputedStyle(e).strokeDashoffset')!=a
  page.keyboard.type('6789');page.keyboard.press('Enter');pin.locator('.vwb-pin-error').filter(has_text='Code incorrect. Réessaie.').wait_for();assert 'incorrect' in pin.locator('.vwb-pin-error').inner_text() and tab.count()==0
  pin.get_by_role('button',name='6',exact=True).click();pin.get_by_role('button',name='Effacer un chiffre').click();assert '0 chiffres' in pin.locator('.vwb-pin-dots').get_attribute('aria-label')
  pin.get_by_role('button',name='Annuler').click();page.wait_for_timeout(520);assert pin.is_hidden() and tab.count()==0
  unlock();page.keyboard.type(pin_code);page.keyboard.press('Enter');page.wait_for_timeout(900);assert pin.is_hidden() and tab.count()==1
  bar=get('#__vwb_statusbar');msg=get('#__vwb_notice_message');assert bar.get_attribute('data-kind')=='developer'
  page.mouse.move(12,120);hold(650);page.mouse.up();page.wait_for_timeout(70);colors=letters.evaluate_all("es=>es.filter(e=>e.textContent.trim()).map(e=>getComputedStyle(e).color)");assert len(set(colors))>1,colors
  page.wait_for_timeout(450);assert len(set(letters.evaluate_all("es=>es.filter(e=>e.textContent.trim()).map(e=>getComputedStyle(e).color)")))==1 and tab.count()==1
  hold(1600);page.mouse.up();page.wait_for_timeout(300);assert tab.count()==0
  # Drain the developer toasts, then verify the same passive card moves forward.
  for _ in range(3):
   if 'show' in (bar.get_attribute('class') or ''):get('#__vwb_notice_close').click();page.mouse.move(12,120);page.wait_for_timeout(350)
  page.evaluate("testNotice('⚠ Règle CSS partagée')");page.wait_for_timeout(350);page.evaluate("testNotice('⚠ Erreur de synchronisation CSS')");page.wait_for_timeout(250)
  stack=get('#__vwb_notice_stack');first=stack.locator('.present').first;start=first.bounding_box();get('#__vwb_notice_close').click();page.mouse.move(12,120);page.wait_for_timeout(160);assert first.bounding_box()['y']<start['y'],(mode,start,first.bounding_box());page.wait_for_timeout(190);assert msg.inner_text()=='⚠ Erreur de synchronisation CSS';assert bar.bounding_box()['y']>=13
  assert 'fichier' in get('#__vwb_notice_details').text_content()
  grip=get('#__vwb_width_grip');marker=grip.locator('span');g=grip.bounding_box();assert 'inside' in grip.get_attribute('class');page.mouse.move(g['x']+5,g['y']+g['height']*.75);page.wait_for_timeout(230)
  lit=marker.evaluate("e=>getComputedStyle(e,'::before').backgroundColor");assert lit!='rgb(132, 149, 173)',lit
  m=marker.bounding_box();page.mouse.move(m['x']+m['width']/2,m['y']+m['height']/2);page.mouse.down();page.wait_for_timeout(160);assert float(grip.evaluate("e=>e.style.getPropertyValue('--vwb-grip-proximity')"))==1;page.mouse.up()
  assert not errors,errors
  print('PASS',mode,'fixed PIN (ignores old config), animated ring, wrong code, delete, cancel, red toast, reverse fill, card promotion, inside grip',flush=True);page.close()
 b.close()
