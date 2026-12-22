"""Lokal Chromiumkontroll. Fångar alla URL:er och använder riktiga serversvar från SQLite-provet."""
import json
import mimetypes
import os
from pathlib import Path
import shutil
import subprocess
from urllib.parse import urlparse, parse_qs

from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
dist = root / 'dist'
# Webbläsarjobbet kan ha en äldre Node i PATH. Använd dess installerade Node 24.
node = 'node'
if os.getenv('RUNNER_TOOL_CACHE'):
    versions = sorted((Path(os.environ['RUNNER_TOOL_CACHE']) / 'node').glob('24.*/x64/bin/node'))
    if versions:
        node = str(versions[-1])
responses = json.loads(subprocess.check_output([node, 'qa/market/responses.mjs', '--json'], cwd=root))
entry = 'https://portal.example/'
calls, errors = [], []
state = dict(key='w51', auth=False, corrupt=False, offline=False)
def intercept(route):
    parsed = urlparse(route.request.url)
    if parsed.hostname != 'portal.example':
        return route.abort()
    if parsed.path == '/api/market-report.json':
        params = parse_qs(parsed.query)
        if params.get('view')==['archive']:
            return route.fulfill(json={'items':[{'id':'2026-W51-r1','start':'2026-12-14','end':'2026-12-20','revision':1}],'next':None})
        if 'history' in params:
            assert params['history']==['2026-W51-r1']
            data=responses['w51']['full']['body']
            return route.fulfill(json={**data,'meta':{**data['meta'],'historical':True}})
        kind = ('internal' if state['auth'] else 'denied') if 'actions' in params else ('summary' if 'view' in params else 'full')
        calls.append(kind)
        if state['offline']:
            return route.abort()
        reply = responses[state['key']][kind]
        if state['corrupt']:
            return route.fulfill(json={'meta':{},'report':{}})
        return route.fulfill(json=reply['body'],status=reply['status'])
    path=(dist / (parsed.path.lstrip('/') or 'index.html')).resolve()
    if path.is_relative_to(dist) and path.is_file():
        return route.fulfill(path=path,content_type=mimetypes.guess_type(path)[0] or 'application/octet-stream')
    return route.fulfill(status=404,body='')

def sign(user):
    ok=p.evaluate('(user) => Portal.prototypeUsers.signIn("demo-"+user).ok',user)
    assert ok
    if not user.startswith('customer'):
        expect(p.locator('.market-quote')).to_be_visible()

def close():
    p.keyboard.press('Escape')
    expect(p.locator('.market-reader')).to_have_count(0)
    expect(card).to_be_focused()

def check_fit(selector):
    assert p.locator(selector).evaluate('(el)=>el.scrollWidth <= el.clientWidth+1'),selector

with sync_playwright() as pw:
    executable = os.getenv('CHROMIUM') or (None if Path(pw.chromium.executable_path).exists() else shutil.which('chromium'))
    browser=pw.chromium.launch(executable_path=executable,headless=True)
    p=browser.new_page(viewport={'width':1440,'height':1000},service_workers='block',locale='sv-SE')
    p.on('pageerror',lambda error: errors.append(str(error)))
    p.route('**/*',intercept)
    p.goto(entry)
    card=p.locator('.market-open')
    expect(card).to_have_count(0)
    assert not calls
    for user in ['customer','customer-manager','customer-admin']:
        sign(user)
        expect(card).to_have_count(0)
    assert not calls
    print('PASS Inloggning och tre kundroller utan kort eller anrop')
    for user in ['vast-manager','vast-seller-1','estate-manager']:
        calls.clear()
        sign(user)
        assert calls==['summary'],calls
        card.focus()
        p.keyboard.press('Enter')
        expect(p.locator('.market-se4')).to_contain_text('112,5')
        assert calls==['summary','full']
        expect(p.locator('.market-internal')).to_have_count(0)
        expect(p.locator('.market-reader a')).to_have_count(3)
        assert p.locator('.market-reader a').evaluate_all('(links)=>links.every(a=>a.protocol==="https:"&&a.rel.includes("noopener"))')
        close()
    print('PASS Säljledare, säljare, fastighetspartner, källor, Enter, Escape och fokus')
    state['auth']=True
    for user in ['admin','internal']:
        sign(user)
        card.click()
        expect(p.locator('.market-internal li')).to_have_count(3)
        close()
    p.evaluate('Portal.previewPartner("vast")')
    expect(p.locator('.market-quote')).to_be_visible()
    calls.clear()
    card.click()
    expect(p.locator('.market-se4')).to_be_visible()
    assert calls==['full']
    expect(p.locator('.market-internal')).to_have_count(0)
    close()
    state['auth']=False
    sign('internal')
    card.click()
    expect(p.locator('.market-internal')).to_contain_text('inte tillgängliga')
    expect(p.locator('.market-internal li')).to_have_count(0)
    close()
    print('PASS Intern åtkomst, nekad åtkomst och partnerförhandsvisning')
    sign('estate-manager')
    for key,week,value,change in [('w52',52,'135,0','+20 %'),('w53',53,'108,0','−20 %'),('w01',1,'108,0','0 %')]:
        state['key']=key
        card.click()
        expect(p.locator('.market-se4')).to_contain_text(value)
        expect(p.locator('.market-change')).to_have_text(change)
        expect(p.locator('.market-se4 td').last).to_have_text(change)
        expect(card).to_contain_text('Vecka '+str(week)+' ·')
        expect(card).to_contain_text(value)
        expect(p.locator('.market-date').first).to_have_text(p.locator('.market-edition span').first.inner_text())
        close()
    p.reload()
    expect(card).to_contain_text('11 januari 2027')
    print('PASS Veckobyten mellan kort och klick, prisriktning, årsskifte och omladdning')
    for width in [320,390,768,1440]:
        p.set_viewport_size({'width':width,'height':850})
        check_fit('.market-open')
        card.click()
        expect(p.locator('.market-reader')).to_be_visible()
        for sel in ['.market-reader','.market-article','.market-prices']:
            check_fit(sel)
        p.locator('.market-article .market-close').click()
        expect(card).to_be_focused()
        print('PASS Bredd',width,'px och återgång med knapp')
    card.click()
    p.locator('.market-history summary').click()
    p.locator('.market-list button').first.click()
    expect(p.locator('dialog[open] .market-status')).to_contain_text('Arkiverad')
    expect(p.locator('.market-reader')).to_have_count(1)
    expect(p.locator('.market-se4')).to_contain_text('112,5')
    close()
    expect(card).to_contain_text('11 januari 2027')
    print('PASS Arkivet öppnar vald utgåva utan att ändra aktuellt rapportkort')
    state['offline']=True
    card.click()
    expect(p.locator('.market-reader .market-status')).to_contain_text('misslyckades')
    close()
    state.update(offline=False,corrupt=True)
    card.click()
    expect(p.locator('.market-se4')).to_contain_text('108,0')
    close()
    state.update(corrupt=False,key='w51')
    card.click()
    expect(p.locator('.market-reader .market-status')).to_contain_text('misslyckades')
    expect(card).to_contain_text('11 januari 2027')
    close()
    print('PASS Nätfel, skadat svar och skydd mot äldre svar i en öppen vy')
    for key,warning in [('late','Uppdatering saknas'),('invalid','senast godkända'),('bad','kan inte hämtas'),('empty','Ingen rapport')]:
        state['key']=key
        p.reload()
        expect(p.locator('.market-status')).to_contain_text(warning)
        if key in ['bad','empty']:
            expect(p.locator('.market-quote')).to_have_count(0)
            expect(card).to_contain_text('Försök igen')
        else:
            expect(card).to_contain_text('112,5')
            card.click()
            expect(p.locator('dialog .market-status')).to_contain_text(warning)
            close()
    state['key']='w52'
    card.click()
    expect(p.locator('.market-se4')).to_contain_text('135,0')
    close()
    state['key']='w53'
    p.evaluate('window.dispatchEvent(new Event("online"))')
    expect(card).to_contain_text('Vecka 53')
    p.evaluate('Portal.prototypeUsers.signOut()')
    expect(card).to_have_count(0)
    assert not errors,errors
    print('PASS Försenad, ogiltig och saknad rapport, nytt försök, återanslutning och utloggning')
    browser.close()
