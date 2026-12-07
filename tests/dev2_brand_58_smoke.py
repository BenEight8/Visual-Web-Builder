"""Exercise all 59 actual WAAPI families, cleanup, geometry and scheduler in Chromium.
Test-only hooks are injected into the generated runtime, not the distributed code.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
import os
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
needle='const currentGeneration=generation,pattern=chooseBrandPattern();'
assert needle in rt
rt=rt.replace(needle,'const currentGeneration=generation,pattern=window.testForcedBrand||chooseBrandPattern();',1)
needle='    return {stop:stopBrand,schedule:scheduleBrand,sync};'
assert needle in rt
rt=rt.replace(needle,'''    window.testBrandCatalog=[...patterns,...specialPatterns,...rarePatterns];
    window.testBrandRare=[...rarePatterns];
    window.testBrandNext=chooseBrandPattern;
    window.testBrandPlay=playBrand;
    window.testBrandStop=stopBrand;
    return {stop:stopBrand,schedule:scheduleBrand,sync};''',1)
setup='''()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response('{}',{status:200});Object.defineProperty(document,'hasFocus',{value:()=>false});}'''
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':1350,'height':900},reduced_motion='no-preference');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content('<h1>Title</h1>');page.evaluate(setup);page.clock.install();page.add_script_tag(content=rt);page.clock.run_for(150)
 get=lambda s:page.locator('vwb-isolated-root').locator(s)
 brand=get('#__vwb_brand_name'); label=brand.locator('.__vwb_brand_label'); initial_width=brand.bounding_box()['width']; initial_label=label.text_content()
 catalog=page.evaluate('testBrandCatalog');assert len(catalog)==len(set(catalog))==59,catalog
 # Explicitly run every real family (selection is forced only for coverage).
 result=[]
 for name in catalog:
  page.evaluate('name=>{window.testForcedBrand=name;testBrandPlay()}',name)
  assert brand.get_attribute('data-vwb-brand-effect')==name,(name,errors)
  if name=='rgb-glitch':
   glyphs=brand.evaluate("""e=>[...e.querySelectorAll('.vwb-brand-letter .vwb-brand-glyph')].map(g=>[g.textContent,[...g.parentElement.childNodes].filter(n=>n.nodeType===3).map(n=>n.nodeValue).join('')])""")
   assert glyphs and all(a==b and len(a)==1 for a,b in glyphs),glyphs

  details=brand.evaluate('''e=>{const list=e.getAnimations({subtree:true});const active=list.filter(a=>a.effect.target.classList.contains('vwb-brand-letter'));const extras=e.querySelectorAll('.vwb-brand-extra');for(const a of list){const k=a.effect.getKeyframes();const dark=k.reduce((best,f)=>Number(f.opacity??1)<Number(best.opacity??1)?f:best,k[0]);a.currentTime=a.effect.getTiming().delay+a.effect.getTiming().duration*(e.dataset.vwbBrandEffect==='power-outage'?dark.computedOffset:.42);}const visual=active.map(a=>{const s=getComputedStyle(a.effect.target);return [s.color,s.transform,s.opacity,s.textShadow,s.filter,s.clipPath,s.webkitTextStrokeWidth]});return {count:list.length,letters:active.length,extras:extras.length,visibleExtras:[...extras].filter(e=>Number(getComputedStyle(e).opacity)>.05).length,end:Math.max(...list.map(a=>a.effect.getComputedTiming().endTime)),visual}}''')
  assert details['letters']>=1 and 120<=details['end']<=12001,(name,details)
  assert abs(brand.bounding_box()['width']-initial_width)<.15,(name,initial_width,brand.bounding_box())
  assert any(v[0]!='rgb(245, 247, 250)' or v[1]!='matrix(1, 0, 0, 1, 0, 0)' or v[2]!='1' or v[3]!='none' or v[4]!='none' or v[5]!='none' for v in details['visual']),(name,details)
  if name in ['matrix-decode','rgb-glitch','binary-overload','pixel-reconstruction','css-compilation','crt-monitor','cyber-scanner','solar-eclipse','phoenix','frozen-crystal','bioluminescence','letter-roulette','ghost-writing','chromatic-rain','vwb-respawn','developer-mode','multiverse']:
   assert details['extras']>0,(name,details)
   if name not in ['pixel-reconstruction','vwb-respawn','letter-roulette']:assert details['visibleExtras']>0,(name,details)
  if os.environ.get('VWB_BRAND_SCREENSHOTS') and name in ['matrix-decode','css-compilation','ghost-writing','invisible-artist']:
   target=Path(os.environ['VWB_BRAND_SCREENSHOTS']);target.mkdir(parents=True,exist_ok=True)
   page.screenshot(path=str(target/(name+'.png')))
  brand.evaluate('e=>e.getAnimations({subtree:true}).forEach(a=>a.finish())');page.clock.run_for(30)
  assert brand.get_attribute('data-vwb-brand-effect') is None,(name,errors)
  assert brand.locator('.vwb-brand-extra').count()==0,(name,'leaked extras')
  assert label.text_content()==initial_label,(name,label.text_content())
  assert abs(brand.bounding_box()['width']-initial_width)<.15
  result.append([name,details['count'],details['extras'],round(details['end'])])
 print('PASS all 59 actual animations; cleanup and fixed geometry',flush=True)
 # Test shuffled regular bag, rare spacing, no consecutive repeated family.
 sample=page.evaluate('Array.from({length:2500},()=>testBrandNext())');rare=set(page.evaluate('testBrandRare'));regular=[x for x in sample if x not in rare];rar=[x for x in sample if x in rare]
 assert set(sample)==set(catalog) and set(rar)==rare and len(set(regular[:51]))==51
 idx=[i for i,x in enumerate(sample) if x in rare];assert min(b-a for a,b in zip(idx,idx[1:]))>=5
 print('PASS random scheduler: 51 regular families, 8 exceptional, rare share',round(len(rar)/len(sample),3),flush=True)
 # Autonomous real scheduling after forced coverage; the test does not use a pointer.
 page.evaluate('window.testForcedBrand=null');page.clock.fast_forward(29000);assert brand.get_attribute('data-vwb-brand-effect') is not None
 page.emulate_media(reduced_motion='reduce');page.wait_for_timeout(200);page.clock.run_for(300);assert brand.get_attribute('data-vwb-brand-effect') is None;assert brand.locator('.vwb-brand-extra').count()==0
 page.clock.fast_forward(30000);assert brand.get_attribute('data-vwb-brand-effect') is None
 assert not errors,errors
 print('PASS automatic rescheduling and reduced motion cleanup',flush=True)
 print(json.dumps(result),flush=True);b.close()
