"""Chromium: one persistent tooltip, timed story and cancellation."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re,os
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 real=os.environ.get('VWB_REAL_TIMING')=='1'
 for mode in (('html',) if real else ('html','php')):
  page=b.new_page(viewport={'width':1350,'height':900},reduced_motion='reduce' if mode=='php' else 'no-preference');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.set_content('<html><body><p>Demo</p></body></html>')
  page.evaluate('''()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
  cfg={'panelWidth':1100,'panelHeight':400,'extensionVersion':'1.1.2-dev.24','phpPreview':mode=='php'}
  script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1)
  # Accelerate idle dwell only; preserve actual 180/220ms animations in HTML.
  if not real: script=script.replace('isVersion?8000:','isVersion?800:').replace('6500,nextFact','800,nextFact').replace('5200);','650);')
  page.add_script_tag(content=script);page.wait_for_timeout(500)
  get=lambda s:page.locator('vwb-isolated-root').locator(s)
  version=get('#__vwb_brand_version');tip=get('#__vwb_action_tip');story=tip.locator('.__vwb_version_story_text')
  version.hover();page.wait_for_timeout(350);assert 'show' not in (tip.get_attribute('class') or '')
  story.wait_for(timeout=10000 if real else 4000,state='visible');assert story.text_content()=='👋😀';assert 'show' in (tip.get_attribute('class') or '')
  tip.evaluate('e=>window.secretTip=e');story.evaluate('e=>window.secretText=e');print(mode,'greeting',flush=True)
  page.wait_for_timeout(5500 if real else 850);assert 'Crédits : Ben’ & ChatGPT' in story.text_content();assert tip.evaluate('e=>e===window.secretTip');assert story.evaluate('e=>e===window.secretText');assert 'show' in (tip.get_attribute('class') or '')
  print(mode,'credits',flush=True)
  page.wait_for_timeout(6700 if real else 950);assert story.text_content()!='👋😀' and 'Crédits' not in story.text_content();first=story.text_content();print(mode,'fact',first,flush=True)
  page.wait_for_timeout(6700 if real else 950);assert story.text_content()!=first;assert story.evaluate('e=>e===window.secretText');assert 'show' in (tip.get_attribute('class') or '');print(mode,'second fact',story.text_content(),flush=True)
  page.mouse.move(20,20);page.wait_for_timeout(250);assert 'show' not in (tip.get_attribute('class') or '');previous=tip.text_content()
  page.wait_for_timeout(1100);assert 'show' not in (tip.get_attribute('class') or '') and tip.text_content()==previous
  if real:
   assert not errors,errors;print('PASS real timing',mode,flush=True);page.close();continue
  version.hover();page.wait_for_timeout(300);assert 'show' not in (tip.get_attribute('class') or '');story.wait_for(timeout=10000 if real else 4000,state='visible');assert story.text_content()=='👋😀'
  page.mouse.move(20,20);page.wait_for_timeout(250);assert 'show' not in (tip.get_attribute('class') or '');assert not errors,errors;print('PASS',mode,flush=True);page.close()
 b.close()
