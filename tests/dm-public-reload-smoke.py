"""Frame-by-frame reload regression using the real generated host and HTTP documents.
Chromium network navigation is blocked in this runner: srcdoc transport and origin
substitution are test-only. VS Code is simulated, all runtime/CSS is real.
"""
from pathlib import Path
import subprocess,urllib.request,json,re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
for mode in ('html','php'):
    server=subprocess.Popen(['node',str(root/'tests/dm-public-reload-server.js')]+(['--html'] if mode=='html' else []),stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
    try:
        data=json.loads(server.stdout.readline());url=data['url'];base=url.rsplit('/',1)[0]
        def servermode(on):
            v='on' if on else 'off';server.stdin.write(v+'\n');server.stdin.flush();assert server.stdout.readline().strip()==v
        def fetchdoc():return urllib.request.urlopen(url).read().decode()
        off=fetchdoc();assert '"detachedAtBoot":false' in off and '"previewHostHandshake":true' in off
        servermode(True);on=fetchdoc();assert '"detachedAtBoot":true' in on
        host=re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>','',data['html'])
        host=re.sub(r'(<iframe id="vwb-frame"[^>]* src=")[^"]+',r'\1about:blank',host,count=1)
        host=host.replace('<script nonce=', '<script>window.acquireVsCodeApi=()=>({getState:()=>({}),setState:()=>{},postMessage:m=>window.hostOut.push(m)});window.hostOut=[];window.samples=[];window.testBootDelay=400;</script><script nonce=',1)
        host=host.replace('current=new URL(f.src,initialUrl)','current=new URL(initialUrl)')
        host=host.replace('next.src=target.href;f.after(next);fit();','next.srcdoc=window.testNextDocument;f.after(next);fit();')
        host=host.replace('e.origin===new URL(initialUrl).origin','e.origin===window.origin').replace(',new URL(initialUrl).origin)',',\'*\')')
        host=host.replace('if(!isTrustedHostMessage(e))return;const d=e.data;','if(!isTrustedHostMessage(e)&&e.source!==window)return;const d=e.data;')
        # Delay the first mode reply to simulate a busy extension host; ordinary
        # mode updates and the swap path still execute as in production.
        host=host.replace('function syncPreviewDmBoot(frame,dockToken){','function syncPreviewDmBoot(frame,dockToken){setTimeout(()=>{').replace("try{frame.contentWindow.postMessage(message,'*');}catch(_){}\n  }","try{frame.contentWindow.postMessage(message,'*');}catch(_){}\n  },window.testBootDelay);}")
        def doc(raw,label):
            setup='''<script>const store=()=>({getItem:k=>null,setItem(){},removeItem(){}});Object.defineProperty(window,'localStorage',{value:store()});Object.defineProperty(window,'sessionStorage',{value:store()});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};const sampleLabel=LABEL;function sample(){const h=document.querySelector('vwb-isolated-root'),s=h?.shadowRoot;if(s){const ids=['root','url_dock','zoom_dock','fab','loading','loading_tooltip','history_popup','action_tip'];const alpha=Number(getComputedStyle(h).opacity);const visible=ids.filter(id=>{const el=s.getElementById('__vwb_'+id);if(!el||alpha<.001)return false;for(let e=el;e&&e!==h;e=e.parentElement){const st=getComputedStyle(e);if(st.display==='none'||st.visibility==='hidden'||Number(st.opacity)<.001||st.clipPath==='inset(100%)')return false;}return el.getBoundingClientRect().width>0&&el.getBoundingClientRect().height>0;});parent.samples.push({label:sampleLabel,alpha,visible,guard:h.classList.contains('__vwb_dm_boot_guard'),agent:h.classList.contains('__vwb_dm_native_agent')});}requestAnimationFrame(sample);}requestAnimationFrame(sample);</script>'''.replace('LABEL',json.dumps(label))
            return raw.replace('</head>',setup+'</head>',1).replace('Page visible',label)
        with sync_playwright() as p:
            b=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage']);pg=b.new_page(viewport={'width':1350,'height':900});pg.set_default_timeout(6000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));pg.set_content(host)
            frame=pg.frame_locator('#vwb-frame');get=lambda s:frame.locator('vwb-isolated-root').locator(s)
            def direct(raw,label):pg.evaluate('src=>document.querySelector("#vwb-frame").srcdoc=src',doc(raw,label));frame.locator('h1').filter(has_text=label).wait_for()
            def modechange(on):pg.evaluate('d=>window.postMessage(d,"*")',{'command':'dm-control','enabled':on,'channel':'b'*32,'native':True,'mirror':False,'refresh':True})
            def agent():return get('#__vwb_root').evaluate("e=>e.getRootNode().host.classList.contains('__vwb_dm_native_agent')")
            direct(off,'classic');get('#__vwb_root').wait_for(state='visible');pg.wait_for_timeout(650);assert not agent()
            modechange(True);pg.wait_for_timeout(100);assert agent()
            for i,raw in enumerate([on,off,on]):
                label='native-'+str(i);direct(raw,label);pg.wait_for_timeout(650);assert agent(),(mode,label,errors)
                assert get('#__vwb_root').evaluate('e=>getComputedStyle(e).visibility')=='hidden'
            # Actual host two-iframe replacement, queued repeated Ctrl+R.
            pg.evaluate('src=>window.testNextDocument=src',doc(on,'swap'))
            pg.evaluate('()=>{window.vwbReloadPreview();window.vwbReloadPreview();window.vwbReloadPreview();}')
            frame.locator('h1').filter(has_text='swap').wait_for();pg.wait_for_timeout(900);assert agent();assert pg.locator('#vwb-frame-next').count()==0
            samples=pg.evaluate('samples.filter(s=>s.label!=="classic")');assert samples,errors
            assert any(s['guard'] and s['alpha']==0 for s in samples),samples[:10]
            assert all(not s['visible'] for s in samples),[s for s in samples if s['visible']][:10]
            assert not pg.locator('#vwb-navigation-docks').is_visible()
            modechange(False);pg.wait_for_timeout(250);assert not agent() and get('#__vwb_root').is_visible() and get('#__vwb_root').evaluate("e=>getComputedStyle(e.getRootNode().host).opacity==='1'&&!e.getRootNode().host.classList.contains('__vwb_dm_boot_guard')")
            # Old HTTP response generated in DM ON must not keep classic mode hidden.
            direct(on,'reattached');pg.wait_for_timeout(650);assert not agent() and get('#__vwb_root').is_visible() and get('#__vwb_root').evaluate("e=>getComputedStyle(e.getRootNode().host).opacity==='1'&&!e.getRootNode().host.classList.contains('__vwb_dm_boot_guard')")
            assert not errors,errors
            print('PASS',mode,len(samples),'sampled frames, no VWB chrome in DM reloads; classic and reattach visible',flush=True);b.close()
    finally:
        if server.poll() is None:server.stdin.write('close\n');server.stdin.flush();server.wait(timeout=10)
