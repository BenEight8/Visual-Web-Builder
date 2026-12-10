"""Verify the real update popup and trusted click routing for DEV-to-Public."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
popup=(root/'src/extension/update-popup.js').read_text()
with sync_playwright() as p:
    browser=p.chromium.launch(headless=True)
    page=browser.new_page(viewport={'width':1000,'height':750})
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_content('<!doctype html><html><body></body></html>')
    page.evaluate("()=>{const a=Element.prototype.attachShadow;Element.prototype.attachShadow=function(o){return a.call(this,{...o,mode:'open'});};}")
    page.add_script_tag(content=popup.replace('module.exports={mountUpdatePopup};','window.mountUpdatePopup=mountUpdatePopup;'))
    page.evaluate("""()=>{window.actions=[];window.popup=mountUpdatePopup((a,i)=>actions.push([a,i]));window.show=(s)=>popup.receive({open:true,instance:'dev50',state:{phase:'available',current:'1.1.4-dev.50',channel:'DEV',version:'1.1.4',transition:true,publicVersion:'1.1.4',notes:'Version stable test',notesCount:1,...s}});show({});}""")
    assert page.get_by_text('Version de développement',exact=False).count()==1
    assert page.get_by_text('Version publique disponible',exact=True).is_visible()
    page.get_by_role('button',name='Télécharger Public').click()
    assert page.evaluate('actions.at(-1)')==['download','dev50']
    page.evaluate("show({phase:'ready'})")
    page.get_by_role('button',name='Installer Public').click()
    assert page.evaluate('actions.at(-1)')==['install','dev50']
    page.evaluate("show({transition:false,version:'1.1.4-dev.51',devVersion:'1.1.4-dev.51'})")
    page.get_by_role('button',name='Passer en Public').click()
    assert page.evaluate('actions.at(-1)')==['select-public','dev50']
    page.evaluate("show({devVersion:'1.1.4-dev.51'})")
    page.get_by_role('button',name='Rester en DEV').click()
    assert page.evaluate('actions.at(-1)')==['select-dev','dev50']
    page.evaluate("show({phase:'current',current:'1.1.4',channel:'Public',transition:false,publicVersion:null,devVersion:null})")
    assert page.get_by_text('Version de développement',exact=False).count()==0
    assert not errors,errors
    print('PASS DEV.50 transition popup: warning, public notes, trusted actions and stable UI')
    browser.close()
