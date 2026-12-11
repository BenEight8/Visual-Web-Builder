"""DEV.3 real pointer release, stable armed target, sequential rejection and return."""
from pathlib import Path
import subprocess,json,re,sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
runtime=(root/'tests/stable_runtime.generated.js').read_text()
hooks="""window.quickLayout=(us,zs,uw=460)=>{stopDockSwap();for(const d of [urlDock,zoomDock]){stopDockRefusal(d);dockLayoutMotions.get(d)?.cancel();clearDockGripFade(d)}saveDockVertical(urlDock,us);saveDockVertical(zoomDock,zs);urlTopPreferredWidth=uw;setPanelPreferredWidth(560);sharedDrawerHeight=300;syncSharedDrawerHeight();positionZoomDock();};
window.quickState=()=>[dockVertical.get(urlDock),dockVertical.get(zoomDock)];
window.quickDragging=()=>!!dockMove;
window.quickSwapping=()=>!!dockSwapMotion;
window.quickDecision=()=>dockMove?.dropDecision;
window.quickLayoutRefresh=()=>{if(dockMove)showDockDropTargets(dockMove,null,true);};
window.quickLoseCapture=()=>{if(dockMove?.grip.hasPointerCapture(dockMove.id))dockMove.grip.releasePointerCapture(dockMove.id);};
window.quickTarget=(name,slot)=>dockSlotRect(name==='url'?urlDock:zoomDock,slot);
window.quickTraceReject=()=>{const trace={start:null,end:null,frames:[],reason:null};window.quickRejectTrace=trace;const hold=holdRejectedDock,settle=settleRejectedDock;const center=d=>{const r=d.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];};holdRejectedDock=function(d,b){const result=hold(d,b);if(d===urlDock&&result){trace.start=performance.now();trace.center=center(d);trace.amplitude=Math.max(0,...d.getAnimations().flatMap(a=>a.effect.getKeyframes().map(k=>Math.abs(parseFloat(k.rotate)||0))));const sample=()=>{if(trace.end!==null)return;const a=d.getAnimations().find(a=>a.effect.getKeyframes().some(k=>k.rotate));trace.frames.push({ms:performance.now()-trace.start,center:center(d),held:d.classList.contains('__vwb_dock_reject_hold'),animationTime:a?.currentTime??null});requestAnimationFrame(sample);};requestAnimationFrame(sample);}return result;};settleRejectedDock=function(d,animate=true){if(d===urlDock&&trace.start!==null&&trace.end===null){trace.end=performance.now()-trace.start;trace.reason=new Error().stack;trace.beforeReturn=center(d);holdRejectedDock=hold;settleRejectedDock=settle;}return settle(d,animate);};};"""
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for native in ([False,True] if len(sys.argv)==1 else [sys.argv[1]=='dm']):
  for mode in ('html','php'):
   page=browser.new_page(viewport={'width':1740,'height':900})
   errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(6000)
   if native:
    html=subprocess.check_output(['node',str(root/'tests/dm7-controller-html.js')]+(['--php'] if mode=='php' else []),text=True)
    html=html.replace('window.parent.postMessage({__vwbNativeReady:true}',hooks.replace('\n','')+'window.parent.postMessage({__vwbNativeReady:true}',1)
    page.set_content(html.replace('const api=acquireVsCodeApi()', 'window.acquireVsCodeApi=()=>({postMessage(){}});const api=acquireVsCodeApi()',1))
    remote=page.frame_locator('#projection').locator('vwb-isolated-root')
   else:
    page.set_content('<html><body><main>Quick drag</main></body></html>')
    page.evaluate("""()=>{let m=new Map();const s={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};Object.defineProperty(window,'localStorage',{value:s});Object.defineProperty(window,'sessionStorage',{value:s});window.fetch=async()=>new Response(JSON.stringify({ok:true,items:[]}));window.EventSource=class{addEventListener(){}close(){}};}""")
    cfg={'panelWidth':560,'panelHeight':300,'extensionVersion':'1.1.5-dev.3','phpPreview':mode=='php'}
    script=re.sub(r'const CONFIG = [^\n]+;',lambda _: 'const CONFIG = '+json.dumps(cfg)+';',runtime,count=1)
    marker='setupDockMoveGrip(urlDock);setupDockMoveGrip(zoomDock);'
    page.add_script_tag(content=script.replace(marker,marker+hooks,1))
    remote=page.locator('vwb-isolated-root')
   panel=remote.locator('#__vwb_root')
   try:panel.wait_for(timeout=15000)
   except Exception as e:raise AssertionError((native,mode,'projection failed to initialize',errors)) from e
   page.wait_for_timeout(650)
   url=remote.locator('#__vwb_url_dock');zoom=remote.locator('#__vwb_zoom_dock');cue=remote.locator('#__vwb_dock_swap_cue')
   def call(name,*args):return panel.evaluate('(e,args)=>e.ownerDocument.defaultView[args[0]](...args.slice(1))',[name,*args])
   def state():return call('quickState')
   def center(r):return r['x']+r['width']/2,r['y']+r['height']/2
   def layout(us,zs,w=460):
    call('quickLayout',us,zs,w);page.wait_for_timeout(450)
   def start(dock):
    dock.hover();page.wait_for_timeout(180);grip=dock.locator('.vwb-dock-move-grip')
    page.mouse.move(*center(grip.bounding_box()));page.mouse.down()
    assert call('quickDragging'),(native,mode,'not grabbed')
   def fast(dock,slot,expected,other=None):
    start(dock)
    target=other if other is not None else remote.locator(f'.__vwb_dock_drop_target[data-side="{slot}"]')
    page.mouse.move(*center(target.bounding_box()),steps=1);page.mouse.up()
    assert state()==expected,(native,mode,slot,state(),expected)
    page.wait_for_timeout(480)
   for w in (460,1000):
    layout('bottom','bottom',w)
    fast(url,'top-left',['top-left','bottom'])
    fast(zoom,'top-right',['top-left','top-right'])
    fast(url,'top-right',['top-right','top-left'],zoom)
    fast(zoom,'top-right',['top-left','top-right'],url)
    fast(url,'bottom',['bottom','top-right'])
   # A layout-only refresh must not overwrite an armed, still legal target.
   # Release after a small pointer drift and lost capture as well.
   layout('bottom','bottom')
   start(url)
   target=remote.locator('.__vwb_dock_drop_target[data-side="top-left"]')
   x,y=center(target.bounding_box());page.mouse.move(x,y,steps=1)
   assert call('quickDecision')['side']=='top-left'
   call('quickLayoutRefresh')
   assert call('quickDecision')['side']=='top-left'
   call('quickLoseCapture')
   page.mouse.move(x+4,y+2,steps=1);page.mouse.up()
   assert state()==['top-left','bottom'],(native,mode,'lost capture / layout refresh',state())
   page.wait_for_timeout(480)
   layout('top-left','top-right')
   start(url);x,y=center(zoom.bounding_box());page.mouse.move(x,y,steps=1)
   assert call('quickDecision')['side']=='top-right'
   call('quickLayoutRefresh')
   assert call('quickDecision')['side']=='top-right'
   call('quickLoseCapture')
   page.mouse.move(x+3,y+3,steps=1);page.mouse.up()
   assert state()==['top-right','top-left'],(native,mode,'swap after capture loss',state())
   page.wait_for_timeout(480)
   # Occupied forbidden target: the target wobbles with a small independent
   # rotate effect, a real release rejects with a stronger finite effect.
   layout('bottom','top-right')
   start(url);dest=center(zoom.bounding_box());page.mouse.move(*dest,steps=1)
   assert zoom.evaluate("e=>e.classList.contains('__vwb_dock_refusing')"),(native,mode,call('quickDecision'))
   assert not url.evaluate("e=>e.classList.contains('__vwb_dock_refusing')")
   def amplitude(dock):
    return dock.evaluate("""e=>{const a=e.getAnimations().find(a=>a.effect.getKeyframes().some(k=>k.rotate));return a?Math.max(...a.effect.getKeyframes().map(k=>Math.abs(parseFloat(k.rotate)||0))):0}""")
   small=amplitude(zoom);assert .5<small<2,small
   page.wait_for_timeout(110)
   assert zoom.evaluate("e=>getComputedStyle(e).rotate") not in ('none','0deg')
   before=url.bounding_box();before_center=center(before)
   call('quickTraceReject')
   page.mouse.up()
   assert state()==['bottom','top-right']
   assert not zoom.evaluate("e=>e.classList.contains('__vwb_dock_refusing')")
   # Sample the real browser animation clock, not the elapsed Python/CDP
   # round trips. DM's larger projection can make locator calls take longer
   # than the entire 460ms wiggle on a busy CI runner.
   page.wait_for_timeout(900)
   trace=panel.evaluate('e=>e.ownerDocument.defaultView.quickRejectTrace')
   print('REJECT TRACE',native,mode,json.dumps(trace),flush=True)
   assert trace['start'] is not None and trace['end'] is not None,(native,mode,'missing hold or return',trace)
   assert small<trace['amplitude']<=4,(small,trace)
   assert trace['end']>=400,(native,mode,'premature return',trace)
   assert trace['frames'],(native,mode,'no sampled animation frames',trace)
   assert any(f['animationTime'] is not None and 50<=f['animationTime']<460 for f in trace['frames']),(native,mode,'no in-place animation sample',trace)
   assert all(f['held'] and abs(f['center'][0]-trace['center'][0])<3 and abs(f['center'][1]-trace['center'][1])<3 for f in trace['frames']),(native,mode,'moved before shake ended',trace)
   assert all(abs(trace['beforeReturn'][i]-trace['center'][i])<3 for i in (0,1)),(native,mode,'position changed before return',trace)
   assert abs(trace['center'][0]-before_center[0])<3 and abs(trace['center'][1]-before_center[1])<3,(native,mode,'hold did not start at release',trace,before_center)
   assert not url.evaluate("e=>e.classList.contains('__vwb_dock_rejected')")
   assert not url.evaluate("e=>e.classList.contains('__vwb_dock_reject_hold')")
   assert abs(center(url.bounding_box())[1]-before_center[1])>100,(native,mode,'did not return')
   assert amplitude(url)==0 and amplitude(zoom)==0
   # Escape is cancellation, not a rejected drop.
   start(url);page.mouse.move(*center(zoom.bounding_box()),steps=1);page.keyboard.press('Escape');page.mouse.up()
   assert not url.evaluate("e=>e.classList.contains('__vwb_dock_rejected')")
   assert not zoom.evaluate("e=>e.classList.contains('__vwb_dock_refusing')")
   page.wait_for_timeout(400)
   # Motion accessibility does not alter legality.
   page.emulate_media(reduced_motion='reduce')
   start(url);page.mouse.move(*center(zoom.bounding_box()),steps=1);page.mouse.up()
   assert state()==['bottom','top-right']
   assert amplitude(url)==0 and amplitude(zoom)==0
   assert not errors,errors
   print('PASS', 'DM V3' if native else 'classic',mode,'instant drops/swaps, stable armed target, lost capture, in-place rejection then return, Escape, reduced motion',flush=True)
   page.close()
 browser.close()
