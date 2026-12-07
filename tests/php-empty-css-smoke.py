"""Compare all CSS categories in HTML and PHP with no selection (Chromium)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in (1350,720):
  snapshots={}
  for mode in ('html','php','external'):
   page=b.new_page(viewport={'width':width,'height':900});page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.set_content('<html><head><title>Fixture</title></head><body><h1 id="target" style="width:200px">Fixture</h1></body></html>')
   page.evaluate('''()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.requests=[];window.fetch=async (target,opts)=>{requests.push([String(target),opts?.method]);return new Response(JSON.stringify({ok:true,items:[]}));};window.EventSource=class{addEventListener(){}close(){}};}''')
   cfg={'panelWidth':1480,'panelHeight':400,'extensionVersion':'1.1.2-dev.4'}
   if mode=='php':cfg['phpPreview']=True
   if mode=='external':cfg['externalReadOnly']=True
   script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1)
   page.add_script_tag(content=script);page.wait_for_timeout(250);get=lambda s:page.locator('vwb-isolated-root').locator(s)
   if mode=='external':
    assert get('#__vwb_fields .__vwb_read_mode').count()==1
    assert get('label[data-field-prop]').count()==0
   else:
    tabs=get('button[data-tab]').evaluate_all('(es)=>es.map(e=>e.dataset.tab)')
    tabs=[x for x in tabs if x not in ('HTML','Avancé','Modifs','Favoris')]
    result={}
    for tab in tabs:
     get('button[data-tab='+json.dumps(tab)+']').evaluate('(e)=>e.click()')
     page.wait_for_timeout(160)
     rows=get('label[data-field-prop]').evaluate_all('''es=>es.map(e=>({prop:e.dataset.fieldProp,kind:e.dataset.fieldKind,inactive:e.dataset.applicable,reason:e.querySelector('.__vwb_applicability .why')?.textContent,controls:[...e.querySelectorAll('input,select,textarea,button')].filter(c=>!c.classList.contains('__vwb_favorite_btn')).map(c=>[c.tagName,c.disabled]),favorite:e.querySelector('.__vwb_favorite_btn').disabled}))''')
     assert rows and all(r['inactive']=='0' and all(c[1] for c in r['controls']) and not r['favorite'] for r in rows),(mode,tab,rows[:1])
     assert not get('#__vwb_php_css_editor').count()
     result[tab]=rows
    snapshots[mode]=result
    get('button[data-tab="Essentiel"]').evaluate('(e)=>e.click()')
    get('[data-favorite-prop="width"]').evaluate('(e)=>e.click()')
    get('button[data-tab="Favoris"]').evaluate('(e)=>e.click()')
    assert get('label[data-field-prop="width"]').count()==1
    get('button[data-tab="Essentiel"]').evaluate('(e)=>e.click()')
    page.locator('#target').click(position={'x':40,'y':10});page.wait_for_timeout(150)
    assert get('label[data-field-prop="width"]').get_attribute('data-applicable')=='1'
    page.keyboard.press('Escape');page.wait_for_timeout(100)
    assert get('#__vwb_box').is_hidden()
    assert get('label[data-field-prop="width"]').get_attribute('data-applicable')=='0'
    assert get('label[data-field-prop="width"] input[data-role="number"]').is_disabled()
    get('#__vwb_toggle').evaluate('(e)=>e.click()');assert get('.__vwb_read_hero h3').inner_text()=='Mode lecture'
    get('#__vwb_read_resume').evaluate('(e)=>e.click()');assert get('label[data-field-prop="width"]').count()==1
    assert not page.evaluate("requests.some(r=>/php-css-apply|\\/style(?:-batch)?$|\\/html$/.test(r[0]))"),page.evaluate('requests')
   assert not errors,errors
   page.close()
  if snapshots["php"]!=snapshots["html"]:
   for tab in snapshots["html"]:
    for h,ph in zip(snapshots["html"][tab],snapshots["php"][tab]):
     if h!=ph: print(tab,h,ph);break
  assert snapshots['php']==snapshots['html'],width
  print('PASS',width,'px',len(snapshots['html']),'CSS categories',sum(map(len,snapshots['html'].values())),'property rows; HTML/PHP equal; favorites, deselection, reading mode, external isolation',flush=True)
 b.close()
