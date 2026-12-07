from playwright.sync_api import sync_playwright
from pathlib import Path
import subprocess, tempfile, shutil, json
root=Path(__file__).resolve().parent.parent
td=Path(tempfile.mkdtemp(prefix='vwb-dev5-browser-'))
runtime=td/'runtime.js'
subprocess.run(['node',str(root/'tools/dev5-browser-runtime.js'),str(runtime)],check=True)
base='''<!doctype html><html data-vwb-node="html:1"><head data-vwb-node="html:1/head:1"><meta charset="utf-8" data-vwb-node="html:1/head:1/meta:1"><title data-vwb-node="html:1/head:1/title:1">VWB DEV5 Test</title><style data-vwb-node="html:1/head:1/style:1">body{margin:0;font-family:Arial}main{min-height:1500px;padding:8px}p{color:#123}</style><script data-vwb-node="html:1/head:1/script:1">window.__siteRuns=(window.__siteRuns||0)+1;</script></head><body data-vwb-node="html:1/body:1"><main data-vwb-node="html:1/body:1/main:1"><p data-vwb-node="html:1/body:1/main:1/p:1" id="first">Un</p><p data-vwb-node="html:1/body:1/main:1/p:2" id="second">Deux</p></main></body></html>'''
state={'html':base,'version':1,'actions':[]}
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
 page=browser.new_page(viewport={'width':1252,'height':800})
 errors=[]; page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content(base)
 page.evaluate("""() => {const mk=map=>({getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k),clear:()=>map.clear()});Object.defineProperty(window,'sessionStorage',{value:mk(new Map()),configurable:true});Object.defineProperty(window,'localStorage',{value:mk(new Map([['__vwb_drawer_height','86']])),configurable:true});}""")
 page.evaluate("""() => {
   window.__testServerHtml=document.documentElement.outerHTML;
   window.__testServerVersion=1;
   window.__testServerActions=[];
   window.fetch=async function(input,options={}){
     const url=String(input||'');
     if(url.includes('/__vwb/html')&&options.method==='POST'){
       const data=JSON.parse(options.body||'{}'),action=data.action;
       window.__testServerActions.push(action);
       if(action==='duplicate'){
         window.__testServerHtml=window.__testServerHtml.replace(
           '<p data-vwb-node="html:1/body:1/main:1/p:2" id="second">Deux</p>',
           '<p data-vwb-node="html:1/body:1/main:1/p:2">Un</p><p data-vwb-node="html:1/body:1/main:1/p:3" id="second">Deux</p>');
       }else if(action==='delete'){
         window.__testServerHtml=window.__testServerHtml.replace('<p data-vwb-node="html:1/body:1/main:1/p:1" id="first">Un</p>','').replace('p:2" id="second"','p:1" id="second"');
       }
       window.__testServerVersion++;
       return new Response(JSON.stringify({ok:true,version:window.__testServerVersion,change:{file:'test.html',line:3,detail:action},canUndo:true,canRedo:false}),{status:200,headers:{'content-type':'application/json'}});
     }
     if(url.includes('__vwb_soft=')) return new Response(window.__testServerHtml,{status:200,headers:{'content-type':'text/html'}});
     if(url.includes('/__vwb/'))return new Response(JSON.stringify({ok:true}),{status:200,headers:{'content-type':'application/json'}});
     return new Response('{}',{status:200});
   };
 }""")
 page.add_script_tag(content=runtime.read_text())
 page.wait_for_timeout(250)
 print('INSPECT DEBUG',page.evaluate("({host:!!document.querySelector('vwb-isolated-root'),inner:!!document.querySelector('#__vwb_isolation_host'),tabs:document.querySelector('#__vwb_isolation_host')?.shadowRoot.querySelectorAll('#__vwb_tabs button').length,body:document.body.innerHTML.slice(0,250)})"),'ERR',errors)
 def js(code):return page.evaluate('''() => { const s=document.querySelector('#__vwb_isolation_host').shadowRoot; '''+code+''' }''')
 def tab(name):return page.locator('vwb-isolated-root').locator(f'#__vwb_tabs button[data-tab="{name}"]')
 print('Initial script runs:',page.evaluate('window.__siteRuns'))
 # Category tooltip opens at 500ms, closes on exit
 t=tab('Flex');t.scroll_into_view_if_needed();t.hover();page.wait_for_timeout(600)
 tip=js("const t=s.querySelector('#__vwb_category_tip');return {text:t.innerText,display:getComputedStyle(t).display,r:t.getBoundingClientRect().toJSON()};")
 print('Tooltip:',tip)
 assert 'Flexbox' in tip['text'] and tip['display']=='block'
 assert tip['r']['left']>=0 and tip['r']['right']<=1252
 page.mouse.move(100,250);page.wait_for_timeout(100)
 assert js("return getComputedStyle(s.querySelector('#__vwb_category_tip')).display;")=='none'
 # Context menu, menu click moves one tab left; categories saved
 t.click(button='right');page.wait_for_timeout(100)
 menu=js("const m=s.querySelector('#__vwb_category_menu');return {open:m.classList.contains('open'),texts:Array.from(m.querySelectorAll('button')).map(x=>x.textContent.trim())};")
 print('Menu:',menu)
 assert menu['open'] and any('Déplacer à gauche' in x for x in menu['texts'])
 before=page.evaluate('window.__dev5bridge.getCategoryOrder()')
 page.locator('vwb-isolated-root').locator('#__vwb_category_menu button').filter(has_text='Déplacer à gauche').click()
 after=page.evaluate('window.__dev5bridge.getCategoryOrder()')
 print('Order before/after:',before[:8],after[:8]);assert after.index('Flex')==before.index('Flex')-1
 # restore origin
 t=tab('Flex');t.scroll_into_view_if_needed();t.click(button='right');page.locator('vwb-isolated-root').locator('#__vwb_category_menu button').filter(has_text='Rétablir').click()
 assert page.evaluate('window.__dev5bridge.getCategoryOrder()')==before
 # Hold complete: grabbing at ready, do not accidentally drag if pointer leaves before dragging starts.
 t=tab('Flex');t.scroll_into_view_if_needed();r=t.bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2
 page.mouse.move(x,y);page.mouse.down();page.wait_for_timeout(865)
 ready=js("const b=s.querySelector('button[data-tab=Flex]');return {ready:b.classList.contains('__vwb_tab_ready_to_drag'), cursor:getComputedStyle(b).cursor,drag:window.__dev5bridge.getCategoryDrag()};")
 print('Ready state:',ready);assert ready['ready'] and ready['cursor']=='grabbing' and ready['drag']['ready']
 page.mouse.move(x+350,y);page.wait_for_timeout(80)
 canceled=js("const b=s.querySelector('button[data-tab=Flex]');return {ring:!!b.querySelector('svg.__vwb_tab_arm_outline'),drag:window.__dev5bridge.getCategoryDrag(),cursor:getComputedStyle(b).cursor};")
 print('Canceled:',canceled);assert not canceled['ring'] and canceled['drag'] is None
 page.mouse.up();page.wait_for_timeout(100)
 assert page.evaluate('window.__dev5bridge.getCategoryOrder()')==before
 # Grip ready colour has no outline/halo
 grip=js("const h=s.querySelector('#__vwb_resize_handle'),r=h.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};")
 page.mouse.move(grip['x'],grip['y']);page.mouse.down();page.mouse.move(grip['x']+140,grip['y']+80,steps=8);page.wait_for_timeout(100)
 effect=js("const h=s.querySelector('#__vwb_resize_handle'),st=getComputedStyle(h.querySelector('span'));return {armed:h.classList.contains('gesture-armed'),background:st.backgroundColor,outline:st.outlineStyle,shadow:st.boxShadow,animation:st.animationName};")
 print('Grip effect:',effect)
 assert effect['armed'] and effect['background']=='rgb(79, 209, 139)' and effect['outline']=='none' and effect['shadow']=='none' and effect['animation']=='__vwb_ready_shake'
 page.mouse.up();page.wait_for_timeout(120)
 # Dynamic site nodes/styles should survive VWB structural modifications.
 page.evaluate("""() => {const x=document.createElement('span');x.id='js-live';x.textContent='Module JS vivant';document.querySelector('main').appendChild(x);const st=document.createElement('style');st.id='js-style-live';st.textContent='#js-live{color:purple}';document.head.appendChild(st);}""")
 # Duplicate and delete via real HTML action async; a real source site script remains initialized once.
 dup=page.evaluate('''async() => {window.__dev5bridge.select(document.querySelector('#first'));return await window.__dev5bridge.htmlAction('duplicate',{},true);}''')
 print('dup response',dup,'p list',page.locator('main p').all_text_contents());assert dup['ok']
 assert page.locator('main p').all_text_contents()==['Un','Un','Deux']
 assert page.evaluate('window.__siteRuns')==1
 assert page.evaluate("document.querySelector('#second').getAttribute('data-vwb-node')").endswith('p:3')
 deleted=page.evaluate('''async() => {window.__dev5bridge.select(document.querySelector('#first'));return await window.__dev5bridge.requestDeleteSelected('menu');}''')
 print('deleted response',deleted,'p list',page.locator('main p').all_text_contents());assert deleted
 assert page.locator('main p').all_text_contents()==['Un','Deux']
 assert page.evaluate('window.__siteRuns')==1
 assert page.locator('#js-live').text_content()=='Module JS vivant'
 assert page.locator('#js-style-live').count()==1
 assert not errors,errors
 page.screenshot(path=str(Path(td)/'dev5-browser-test.png'))
 browser.close()

shutil.rmtree(td,ignore_errors=True)
