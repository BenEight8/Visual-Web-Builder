from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
HTML='''<!doctype html><html><head><style>body{margin:0;background:#f9fbff}main{min-height:3200px}section{height:540px;margin:10px;background:#eef3ff;padding:20px}section:nth-child(2){background:#eaf7ea}h1{padding:30px}</style></head><body><main id="main"><section id="a"><h1 id="heading">First</h1><p>First text</p></section><section id="b"><h2>Second</h2></section><section id="c"><p>third</p></section><section id="d"><p>Fourth</p></section><section id="e"><p>fifth</p></section></main></body></html>'''
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 for width in [1350,720]:
  page=browser.new_page(viewport={'width':width,'height':820})
  errs=[];page.on('pageerror',lambda e: errs.append(str(e)))
  page.set_content(HTML)
  page.evaluate('''() => { const m=map=>({getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),clear:()=>map.clear()});Object.defineProperty(window,'localStorage',{configurable:true,value:m(new Map([['__vwb_ui_opacity_v1','38']]))});Object.defineProperty(window,'sessionStorage',{configurable:true,value:m(new Map())});window.fetch=async()=>new Response('{}',{status:200});}''')
  page.add_script_tag(content=(root/'tests/stable_runtime.generated.js').read_text())
  page.wait_for_timeout(500)
  loc=lambda s:page.locator('vwb-isolated-root').locator(s)
  toggle=loc('#__vwb_opacity_toggle')
  avatar=loc('#__vwb_opacity_avatar')
  # DEV.2 intentionally keeps the whole opacity button opaque, not just its glyph.
  assert avatar.evaluate('e=>getComputedStyle(e).backgroundColor')=='rgb(29, 33, 39)',avatar.evaluate('e=>getComputedStyle(e).backgroundColor')
  # Compare native button skin with Reduce (both neutral, no blue fill).
  compare=page.evaluate('''() => {const rt=document.querySelector('vwb-isolated-root').shadowRoot;const a=rt.querySelector('#__vwb_opacity_toggle'),b=rt.querySelector('#__vwb_collapse');const s=e=>getComputedStyle(e);return [s(a).backgroundColor,s(b).backgroundColor,s(a).borderColor,s(b).borderColor];}''')
  print('neutral',width,compare)
  assert compare[0]==compare[1]
  toggle.click()
  panel=loc('#__vwb_opacity_panel')
  assert panel.evaluate('e=>getComputedStyle(e.querySelector(".vwb-opacity-head")).userSelect')=='none'
  assert panel.evaluate('e=>getComputedStyle(e.querySelector("#__vwb_opacity_value")).userSelect')=='none'
  toggle.click()
  # Blue hover border animation must not restart on movement over the same target.
  page.mouse.move(90,100);page.wait_for_timeout(145)
  box=loc('#__vwb_hover_box')
  def anim_time():return box.evaluate('''e=>e.getAnimations({subtree:true}).filter(a=>a.animationName==='__vwb_clockwise_dashes').map(a=>a.currentTime)''')
  before=anim_time();page.mouse.move(105,115);page.wait_for_timeout(110);after=anim_time()
  print('dashes',width,before,after)
  assert before and after and after[0]>before[0]+50,(before,after)
  # Explorer: original scroll before popup; previews can jump, but moving off rows restores.
  page.evaluate("document.querySelector('#main').click()")
  page.wait_for_timeout(100)
  toggle_child=loc('#__vwb_child_toggle')
  assert toggle_child.count()==1
  page.evaluate('window.scrollTo(0,300)');page.wait_for_timeout(50)
  orig=page.evaluate('scrollY')
  toggle_child.click();page.wait_for_timeout(180)
  rows=loc('#__vwb_children_panel .__vwb_child_row')
  assert rows.count()>=5
  rows.nth(4).hover();page.wait_for_timeout(100)
  moved=page.evaluate('scrollY')
  print('scroll preview',width,orig,moved)
  assert abs(moved-orig)>200
  page.mouse.move(3,15);page.wait_for_timeout(120)
  restored=page.evaluate('scrollY')
  print('scroll restored',width,restored)
  assert abs(restored-orig)<4,(orig,restored)
  # Button positioning while collapsing/reexpanding.
  loc('#__vwb_child_toggle').click(force=True) if loc('#__vwb_child_toggle').count() else None
  page.wait_for_timeout(200)
  loc('#__vwb_collapse').click(force=True)
  gaps=[]
  for _ in range(5):
   page.wait_for_timeout(65)
   x=page.evaluate('''()=>{let r=document.querySelector('vwb-isolated-root').shadowRoot;let a=r.querySelector('#__vwb_opacity_avatar'),b=r.querySelector('#__vwb_opacity_toggle');let ar=a.getBoundingClientRect(),br=b.getBoundingClientRect();return {shown:getComputedStyle(a).display!=='none',gap:Math.hypot(ar.x-br.x,ar.y-br.y)}}''')
   if x['shown']: gaps.append(x['gap'])
  print('avatar during collapse',width,gaps)
  assert all(v<2 for v in gaps),gaps
  assert not errs,errs
  page.close()
 browser.close()
print('PASS full hover & opacity regression')
