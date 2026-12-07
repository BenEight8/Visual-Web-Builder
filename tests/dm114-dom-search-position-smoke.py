"""Check every animation frame of the real explorer, including collapsed rows,
filtering, small viewports and an anchor moving between top and bottom.
Run after tools/generate-stable-test-runtime.js. Native relay is tested separately.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,re
rt=(Path(__file__).parent/'stable_runtime.generated.js').read_text()
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in ('html','php'):
  for w,h in ((1450,940),(720,480),(520,300)):
   for reduced in (False,True):
    page=b.new_page(viewport={'width':w,'height':h},reduced_motion='reduce' if reduced else 'no-preference');page.set_default_timeout(5000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content('<html><body><main id="main">'+''.join(f'<section id="section{i}"><p>Text {i}</p><p>More {i}</p></section>' for i in range(10))+'</main><aside id="aside">Other root</aside></body></html>')
    page.evaluate('''()=>{let m=new Map([['__vwb_edit_mode','0'],['__vwb_php_inspect','0']]);const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
    cfg={'panelWidth':1380,'panelHeight':400,'extensionVersion':'1.1.4-dev.24','phpPreview':mode=='php'}
    page.add_script_tag(content=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',rt,count=1));page.wait_for_timeout(350)
    get=lambda s:page.locator('vwb-isolated-root').locator(s)
    anchor=get('#__vwb_dom_search');menu=get('#__vwb_dom_search_panel');toggle=get('.vwb-dom-tree-toggle[aria-label$="main#main"]')
    # Put the genuine toolbar button at controlled locations in test only.
    # This isolates popup geometry from the unrelated panel resize constraints.
    for pos in ('bottom','top','middle'):
     anchor.evaluate('''(e,pos)=>{e.style.setProperty('position','fixed','important');e.style.setProperty('left','0px','important');e.style.setProperty('top','0px','important');const r=e.getBoundingClientRect();e.style.setProperty('left',((innerWidth<600?24:Math.round(innerWidth*.30))-r.left)+'px','important');e.style.setProperty('top',((pos==='bottom'?innerHeight-62:pos==='top'?24:Math.round(innerHeight*.48))-r.top)+'px','important');e.style.setProperty('z-index','2147483647','important');}''',pos)
     anchor.evaluate('e=>e.click()');page.wait_for_timeout(250)
     def sample(action):
      # rAF callbacks run before ResizeObserver, so use a subsequent task to
      # measure rendered geometry after each observer delivery.
      result=menu.evaluate('''async(e,action)=>{const s=e.getRootNode(),a=s.getElementById('__vwb_dom_search'),r=s.getElementById('__vwb_dom_search_results');const frames=[];const measure=()=>{const p=e.getBoundingClientRect(),b=a.getBoundingClientRect();return {top:p.top,bottom:p.bottom,left:p.left,right:p.right,h:p.height,at:b.top,ab:b.bottom,sh:r.scrollHeight,ch:r.clientHeight,vh:innerHeight,vw:innerWidth}};const initial=measure();if(action==='toggle')s.querySelector('.vwb-dom-tree-toggle[aria-label$="main#main"]').click();else {const i=e.querySelector('input');i.value=action==='filter'?'Other root':'';i.dispatchEvent(new Event('input',{bubbles:true}));}const end=performance.now()+360;while(performance.now()<end){await new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));frames.push(measure());}return {initial,frames,final:measure()};}''',action)
      for f in [result['initial'],*result['frames'],result['final']]:
       assert f['top']>=7 and f['bottom']<=f['vh']-7 and f['left']>=7 and f['right']<=f['vw']-7,(mode,w,h,pos,action,f)
      f=result['final'];ab=f['ab'];at=f['at'];height=f['h'];above=at-14;below=h-ab-14
      if above>=height+1 or below>=height+1:
       assert abs(f['bottom']-(at-6))<=2 or abs(f['top']-(ab+6))<=2,(mode,w,h,pos,action,f)
      return result
     if toggle.get_attribute('aria-expanded')=='false':sample('toggle')
     collapsed=sample('toggle');expanded=sample('toggle');assert expanded['final']['h']>=collapsed['final']['h'],(mode,w,h,pos,collapsed['final'],expanded['final'])
     assert expanded['final']['sh']>expanded['final']['ch'],expanded['final']
     sample('filter');sample('reset')
     # Close via Escape, not the possibly overlaid anchor.
     page.keyboard.press('Escape');assert not menu.evaluate('e=>e.classList.contains("open")')
     anchor.evaluate('e=>{for(const k of ["position","left","top","z-index"])e.style.removeProperty(k)}')
    assert not errors,errors
    print('PASS',mode,w,h,'reduced' if reduced else 'animated',flush=True);page.close()
 b.close()
