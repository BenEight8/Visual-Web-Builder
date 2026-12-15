"""Check release metadata and the actual version label in the generated runtime."""
from pathlib import Path
import json, os, subprocess
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
manifest=json.loads((root/'package.json').read_text())
parts=json.loads((root/'tools/parts.json').read_text())
assert manifest['version']==parts['targetVersion']=='1.1.6'
assert manifest['publisher']+'.'+manifest['name']=='local-ben.visual-web-builder-dev'
assert parts['profile']=='public-stable'
assert not any('developerPin' in k for k in manifest['contributes']['configuration']['properties'])
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    for mode in ('html','php'):
        page=browser.new_page(viewport={'width':1450,'height':900});errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
        page.set_content('<html><body><main><h1>VWB release</h1></main></body></html>')
        page.evaluate('''()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}''')
        cfg={'panelWidth':1300,'panelHeight':400,'extensionVersion':manifest['version'],'phpPreview':mode=='php'}
        subprocess.run(['node', 'tools/generate-stable-test-runtime.js'], cwd=root, env={**os.environ,'VWB_TEST_CONFIG':json.dumps(cfg)}, check=True)
        runtime=(root/'tests/stable_runtime.generated.js').read_text()
        page.add_script_tag(content=runtime)
        version=page.locator('vwb-isolated-root').locator('#__vwb_brand_version')
        version.wait_for(state='visible')
        actual=version.text_content()
        assert actual=='V1.1.6', {'mode':mode,'text':actual,'rendered':version.inner_text(),'errors':errors}
        assert page.locator('vwb-isolated-root').locator('button[data-tab="Développeur"]').count()==0
        assert not errors,errors
        print('PASS',mode,'public version label V1.1.6 and laboratory hidden by default',flush=True)
        page.close()
    browser.close()
