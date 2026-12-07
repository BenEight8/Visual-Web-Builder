"""Run actual title animations in Chromium. Test-only hooks expose the random choices."""
from pathlib import Path
from playwright.sync_api import sync_playwright
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
rt=rt.replace('const currentGeneration=generation,pattern=chooseBrandPattern();','const currentGeneration=generation,pattern=window.testForcedBrand||chooseBrandPattern();',1)
rt=rt.replace('    return {stop:stopBrand,schedule:scheduleBrand,sync};','    window.testBrandPlay=playBrand;window.testBrandStop=stopBrand;\n    return {stop:stopBrand,schedule:scheduleBrand,sync};',1)
# Capture, not alter, the selections in the actual algorithm.
rt=rt.replace("        if(mode==='legacy-outage'){", "        window.testOutage={scope,mode,affected:[...affected],words};\n        if(mode==='legacy-outage'){",1)
rt=rt.replace("        const fadeTime=recovery", "        Object.assign(window.testOutage,{speed,recovery});\n        const fadeTime=recovery",1)
rt=rt.replace("        for(const plan of plans){", "        Object.assign(window.testOutage,{duration,plans,fault,offLevel});\n        for(const plan of plans){",1)
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in [720,1350]:
  page=b.new_page(viewport={'width':width,'height':900},reduced_motion='no-preference');errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content('<h1>Title</h1>')
  page.evaluate('''()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response('{}',{status:200});Object.defineProperty(document,'hasFocus',{value:()=>false});}''');page.clock.install();page.add_script_tag(content=rt);page.clock.run_for(100)
  brand=page.locator('vwb-isolated-root').locator('#__vwb_brand_name');label=brand.locator('.__vwb_brand_label');initial=label.text_content();w=brand.bounding_box()['width'];
  scopes=set();modes=set();recoveries=set();speeds=set();words=set();mins=[];maxs=[];single=False
  # Repeated real WAAPI animations, with actual keyframes and sampled opacity.
  for trial in range(220):
   page.evaluate("window.testForcedBrand='power-outage';testBrandPlay()")
   assert brand.get_attribute('data-vwb-brand-effect')=='power-outage',errors
   plan=page.evaluate('testOutage');scopes.add(plan['scope']);modes.add(plan['mode']);single|=len(plan['affected'])==1
   assert len(set(plan['affected']))==len(plan['affected'])
   if plan['scope']=='word':
    groups=[g for g in plan['words'] if set(g).issubset(plan['affected'])];words.add(len(groups));assert set(sum(groups,[]))==set(plan['affected'])
   if plan['scope']=='letters':assert 1<=len(plan['affected'])<=5
   if plan['scope'].startswith('global') or plan['scope']=='dramatic':assert len(plan['affected'])==16
   if 'recovery' in plan:
    recoveries.add(plan['recovery']);speeds.add(plan['speed']);mins.append(plan['duration']);maxs.append(plan['duration']);assert 280<=plan['duration']<=12000
    for a,c in zip(plan['fault'][::2],plan['fault'][2::2]):assert c[0]-a[0]>=349.99
    if plan['recovery']=='instant': assert all(a['fade']==0 for a in plan['plans'])
    else: assert all(a['fade']>0 for a in plan['plans'])
   result=brand.evaluate('''e=>{const list=e.getAnimations({subtree:true});return list.filter(a=>a.effect.target.classList.contains('vwb-brand-letter')).map(a=>{const frames=a.effect.getKeyframes();const dur=a.effect.getTiming().duration;const dark=frames.reduce((x,y)=>Number(y.opacity??1)<Number(x.opacity??1)?y:x,frames[0]);a.pause();a.currentTime=dur*dark.computedOffset;const value=Number(getComputedStyle(a.effect.target).opacity);return {index:Number(a.effect.target.dataset.index),value,offsets:frames.map(f=>f.computedOffset),start:Number(frames[0].opacity),end:Number(frames.at(-1).opacity)}})}''')
   assert {a['index'] for a in result}==set(plan['affected']),plan
   for a in result:
    assert a['start']==a['end']==1 and a['value']<.45,(a,plan)
    assert a['offsets']==sorted(a['offsets']) and a['offsets'][0]==0 and a['offsets'][-1]==1
   if trial%20==0:assert abs(brand.bounding_box()['width']-w)<.15 and label.text_content()==initial
   page.evaluate('testBrandStop()');assert brand.get_attribute('data-vwb-brand-effect') is None
  assert scopes=={'letters','word','global-short','global-recovery','dramatic'} and single and words=={1,2},(scopes,single,words)
  assert modes=={'false-contact','full-cut','brownout','flicker-cut','chain-failure','legacy-outage'},modes
  assert recoveries=={'instant','soft','random','words','chain'} and speeds=={'fast','mixed','slow'}
  assert not errors,errors
  print('PASS',width,'px: 220 outbreaks, all scopes, modes, recoveries and speeds; duration range',round(min(mins)),round(max(maxs)),'ms',flush=True)
  page.close()
 b.close()
