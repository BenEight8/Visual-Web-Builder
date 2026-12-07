"""Exercise the autonomous title with virtual timeout time, actual WAAPI keyframes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
assert '},nextBrandDelay(first));' in rt
rt=rt.replace('},nextBrandDelay(first));','},window.testBrandDelay=nextBrandDelay(first));')
# Preserve the legacy 18-family regression independently of the expanded scheduler.
rt=rt.replace('pattern=chooseBrandPattern();','pattern=(bag.length?bag:(bag=shuffle(patterns),bag[0]===lastPattern&&([bag[0],bag[1]]=[bag[1],bag[0]]),bag)).shift();',1)
rt=rt.replace('    function playBrand(){','    window.testBrandCadence=nextBrandDelay;\n    window.testBrandTier=chooseTier;\n    function playBrand(){')
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':1350,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content('<h1>Title</h1>');page.evaluate('''()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response('{}',{status:200});Object.defineProperty(document,'hasFocus',{value:()=>false});}''');page.clock.install();page.add_script_tag(content=rt);page.clock.run_for(500)
 get=lambda s:page.locator('vwb-isolated-root').locator(s)
 brand=get('#__vwb_brand_name');delay=page.evaluate('window.testBrandDelay');assert 1500<=delay<=3000,delay
 assert brand.get_attribute('data-vwb-brand-effect') is None
 brand.hover();page.mouse.move(500,100);page.evaluate("window.dispatchEvent(new Event('blur'));window.postMessage({__vwbHostCommand:'clear-page-hover'},'*')");page.clock.run_for(100)
 assert brand.get_attribute('data-vwb-brand-effect') is None and page.evaluate('testBrandDelay')==delay
 page.clock.fast_forward(int(delay)+5)
 effect=brand.get_attribute('data-vwb-brand-effect');assert effect,(delay,errors)
 assert not page.evaluate('document.hasFocus()')
 print('PASS automatic without focus, mouse hover or focus resets',delay,effect,flush=True)
 effects=[];tiers=[];durations=[];width=brand.bounding_box()['width']
 for i in range(36):
  effect=brand.get_attribute('data-vwb-brand-effect');tier=brand.get_attribute('data-vwb-brand-intensity');assert effect and tier,(i,errors)
  effects.append(effect);tiers.append(tier)
  details=brand.evaluate('''e=>{const animations=e.getAnimations({subtree:true});const list=animations.filter(a=>a.effect.target.classList.contains('vwb-brand-letter'));for(const a of list)a.currentTime=a.effect.getTiming().delay+a.effect.getTiming().duration*.35;return {count:list.length,time:Math.max(...animations.map(a=>a.effect.getComputedTiming().endTime)),colors:[...e.querySelectorAll('.vwb-brand-letter')].map(x=>getComputedStyle(x).color)}}''')
  assert details['count']>=1 and details['time']>=280 and details['time']<=12001,details
  assert len(set(details['colors']))>1,details
  assert abs(brand.bounding_box()['width']-width)<.1
  durations.append(details['time'])
  if i==0:
   brand.hover();page.mouse.move(500,100);page.evaluate("dispatchEvent(new Event('blur'));postMessage({__vwbHostCommand:'clear-page-hover'},'*')");assert brand.get_attribute('data-vwb-brand-effect')==effect
  brand.evaluate('e=>e.getAnimations({subtree:true}).forEach(a=>a.finish())');page.clock.run_for(25)
  assert brand.get_attribute('data-vwb-brand-effect') is None,(i,errors)
  delay=page.evaluate('testBrandDelay');assert 4000<=delay<=28000,delay
  page.clock.fast_forward(int(delay)+5)
 assert len(set(effects[:18]))==18 and len(set(effects[18:]))==18,effects
 assert all(a!=b for a,b in zip(effects,effects[1:])),effects
 assert len(set(tiers))>=3 and max(durations)>4000 and min(durations)<1900,(tiers,durations)
 cadence=page.evaluate('Array.from({length:2000},()=>testBrandCadence(false))');assert min(cadence)<4500 and max(cadence)>26000
 sample=page.evaluate('Array.from({length:1000},()=>testBrandTier().name)');assert len(set(sample))==5
 print('PASS 36 timed effects; 18 families, tiers',sorted(set(tiers)),'durations',round(min(durations)),round(max(durations)),'sample intervals',round(min(cadence)),round(max(cadence)),flush=True)
 page.emulate_media(reduced_motion='reduce');page.wait_for_timeout(250);page.clock.run_for(300);assert brand.get_attribute('data-vwb-brand-effect') is None;page.clock.fast_forward(30000);assert brand.get_attribute('data-vwb-brand-effect') is None
 assert not errors,errors
 print('PASS reduced motion disables automatic effects',flush=True);b.close()
