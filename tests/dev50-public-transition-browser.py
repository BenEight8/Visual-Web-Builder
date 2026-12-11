"""Verify the real update popup: channels, warnings, collapse and no press animation."""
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
    page.evaluate("""()=>{window.actions=[];window.popup=mountUpdatePopup((a,i)=>actions.push([a,i]));window.show=(s,id='dev1')=>popup.receive({open:true,instance:id,state:{phase:'available',current:'1.1.4-dev.50',channel:'DEV',selectedChannel:'Public',version:'1.1.4',transition:true,publicVersion:'1.1.4',notes:'Version stable test',notesCount:1,...s}});show({});}""")
    assert page.get_by_text('Version de développement',exact=False).count()==1
    assert page.get_by_text('Version publique disponible',exact=True).is_visible()
    page.get_by_role('button',name='Télécharger Public').click()
    assert page.evaluate('actions.at(-1)')==['download','dev1']
    page.evaluate("show({phase:'ready'})")
    page.get_by_role('button',name='Installer Public').click()
    assert page.evaluate('actions.at(-1)')==['install','dev1']
    page.evaluate("show({transition:false,selectedChannel:'DEV',version:'1.1.4-dev.51',devVersion:'1.1.4-dev.51'})")
    page.get_by_role('button',name='Public',exact=True).click()
    assert page.evaluate('actions.at(-1)')==['select-public','dev1']
    page.evaluate("show({devVersion:'1.1.4-dev.51'})")
    page.get_by_role('button',name='DEV',exact=True).click()
    assert page.evaluate('actions.at(-1)')==['select-dev','dev1']
    page.evaluate("""show({phase:'current',current:'1.1.4',channel:'Public',selectedChannel:'Public',transition:false,publicVersion:null,devVersion:'1.1.5-dev.1',notesCatalog:JSON.stringify([{version:'1.1.4',body:'- Version stable test'}])},'fresh')""")
    assert page.get_by_text('Version de développement',exact=False).count()==0
    assert page.locator('.release-toggle').get_attribute('aria-expanded')=='false'
    assert page.get_by_role('button',name='Tout déplier').is_visible()
    def no_press(button):
        box=button.bounding_box()
        page.mouse.move(box['x']+box['width']/2,box['y']+box['height']/2)
        page.mouse.down()
        page.wait_for_timeout(160)
        assert button.evaluate("e=>getComputedStyle(e).transform")=='none'
        page.mouse.up()
    no_press(page.get_by_role('button',name='Tout déplier'))
    assert page.locator('.release-toggle').get_attribute('aria-expanded')=='true'
    no_press(page.get_by_role('button',name='Tout replier'))
    assert page.locator('.release-toggle').get_attribute('aria-expanded')=='false'
    no_press(page.get_by_role('button',name='Vérifier à nouveau'))
    assert page.evaluate('actions.at(-1)')==['check','fresh']
    no_press(page.get_by_role('button',name='DEV',exact=True))
    assert page.evaluate('actions.at(-1)')==['select-dev','fresh']
    page.evaluate("show({phase:'confirm-dev',channel:'Public',selectedChannel:'Public',message:'Les versions DEV sont expérimentales.'},'fresh')")
    assert page.get_by_text('Passer sur le canal DEV ?',exact=True).is_visible()
    no_press(page.get_by_role('button',name='Continuer en DEV'))
    assert page.evaluate('actions.at(-1)')==['confirm-dev','fresh']
    page.evaluate("show({channel:'Public',selectedChannel:'DEV',transition:false,toDev:true,version:'1.1.5-dev.1'},'fresh')")
    assert page.get_by_text('Version de développement',exact=False).count()==1
    assert page.get_by_role('button',name='Télécharger DEV').is_visible()
    assert not errors,errors
    print('PASS bidirectional channels, confirmation, collapsed installed notes and static buttons')
    browser.close()
