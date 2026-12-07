from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text().replace('  const noticeObserver=new MutationObserver','  window.testNotice=text=>{notice.textContent=text;};\n  const noticeObserver=new MutationObserver',1).replace('  function markSelfVersion(data){','  window.testChange=markSelfVersion;\n  function markSelfVersion(data){',1)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  page=b.new_page(viewport={'width':1400,'height':900});page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body><main><h1 id="target" data-vwb-node="target">Test Source</h1></main></body></html>')
  page.evaluate('''()=>{let m=new Map([['__vwb_collapsed','1']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,canUndo:true,canRedo:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
  cfg={'panelWidth':1300,'panelHeight':400,'extensionVersion':'1.1.2-dev.38','phpPreview':mode=='php'}
  page.add_script_tag(content=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1));page.wait_for_timeout(600);get=lambda s:page.locator('vwb-isolated-root').locator(s)
  page.locator('#target').click();page.mouse.move(8,150);page.wait_for_timeout(350)
  btn=get('#__vwb_reveal');tip=get('#__vwb_action_tip');before=btn.bounding_box()
  if mode=='php':btn.evaluate("e=>e.setAttribute('data-vwb-action-tip','Ouvrir la balise PHP / HTML source · Shift + clic : règle CSS')")
  btn.hover();page.wait_for_timeout(300)
  def change(file,line,kind,changed=True):page.evaluate('(d)=>testChange(d)',{'ok':True,'changed':changed,'version':1,'change':{'file':file,'line':line,'label':'Modification'},'workspaceChange':{'kind':kind}})
  change('style.css',209,'style');page.wait_for_timeout(160)
  assert '__vwb_source_halo' in btn.get_attribute('class')
  assert tip.locator('.__vwb_source_tip_change').inner_text()=='Dernière modification : style.css:209'
  if mode=='php':assert tip.locator('.__vwb_source_tip_shortcut').inner_text()=='Shift + clic : règle CSS'
  assert tip.locator('.__vwb_source_tip_change').bounding_box()['y']>tip.locator('.__vwb_source_tip_main').bounding_box()['y']
  assert tip.locator('.__vwb_source_tip_change').evaluate("e=>getComputedStyle(e).color")== 'rgb(255, 213, 143)'
  assert btn.evaluate("e=>getComputedStyle(e,'::after').borderTopColor")== 'rgb(255, 213, 143)'
  assert all(abs(before[k]-btn.bounding_box()[k])<1 for k in before)
  page.wait_for_timeout(900);assert '__vwb_source_halo' not in btn.get_attribute('class')
  change('style.css',209,'style',False);page.wait_for_timeout(100);assert '__vwb_source_halo' not in btn.get_attribute('class')
  change('index.html',8,'html');page.wait_for_timeout(200);assert tip.locator('.__vwb_source_tip_change').evaluate('e=>getComputedStyle(e).color')=='rgb(157, 199, 255)'
  page.mouse.move(8,150);page.wait_for_timeout(200)
  bar=get('#__vwb_statusbar');msg=get('#__vwb_notice_message');timer=get('#__vwb_notice_timer')
  def notify(text):page.evaluate('(s)=>testNotice(s)',text)
  def remaining():return float(timer.inner_text().split()[0])
  notify('⚠ Test identique');page.wait_for_timeout(1000);old=remaining();notify('⚠ Autre notification');page.wait_for_timeout(100)
  notify('⚠ Test identique');page.wait_for_timeout(120);assert remaining()>old+.5 and remaining()>4.0,(mode,old,remaining())
  assert msg.inner_text()=='⚠ Test identique';get('#__vwb_notice_close').click();page.mouse.move(8,150);page.wait_for_timeout(450);assert msg.inner_text()=='⚠ Autre notification'
  get('#__vwb_notice_close').click();page.mouse.move(8,150);page.wait_for_timeout(450);assert bar.is_hidden(),msg.inner_text()
  notify('⚠ Test pendant fermeture');page.wait_for_timeout(200);get('#__vwb_notice_close').click();page.mouse.move(8,150);notify('⚠ Test pendant fermeture');page.wait_for_timeout(400);assert msg.inner_text()=='⚠ Test pendant fermeture' and bar.is_visible() and remaining()>3.5
  assert not errors,errors
  print('PASS',mode,'multiline Source, matching halo, no-op, duplicate timer and queue',flush=True);page.close()
 b.close()
