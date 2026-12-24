"""Portalens interna rapport och arkiv med fiktiva svar i Chromium."""
import os
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright, expect
base = os.environ.get('PARTNERLABB_QA_URL', 'http://127.0.0.1:8000/')
path = 'digital-kundanskaffning'
items = [
    dict(id='2026-W52', publishedOn='2026-12-28', headline='Så testar vi om fler som flyttar vill teckna elavtal via webbplatsen'),
    dict(id='start', publishedOn='2026-12-23', headline='Första rapporten')
]
def serve(route):
    params = parse_qs(urlparse(route.request.url).query)
    filtered = 'q' in params or 'category' in params
    item = items[1 if params.get('id') == ['start'] else 0]
    section = dict(status='exempel', observation='Exempel i testmiljön.', example='En egen landningssida för flytt.',
                   implication='Testa flödet på mobil.', sources=[dict(title='Exempelkälla', url='https://example.org/')])
    action = dict(owner='Webb och marknad', task='Mät andelen kunder som slutför köpet.', metric='Avtal per besök')
    report = dict(**item, start='2026-12-01', end='2026-12-23', summary='Testunderlag',
                  seo=section, ads=section, affiliate=section, actions=[action]*3)
    if item['id'] != 'start':
        report.update(schemaVersion=2, start='2026-12-21', end='2026-12-27',
                      flow=dict(section, observation='BankID före signering'))
    route.fulfill(json=dict(items=items[:1] if filtered else items, report=report, latestId=items[0]['id']))
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    for width in (320, 390, 768, 1440):
        page = browser.new_page(viewport=dict(width=width, height=920))
        page.route('**/api/'+path+'*', serve)
        page.goto(base+'#test-users')
        page.locator('[data-pu-login="demo-internal"]').click()
        nav = page.locator('#nav [data-go="'+path+'"]')
        if page.locator('#menu-toggle').is_visible():
            page.locator('#menu-toggle').click()
        nav.click()
        expect(page.locator('.acq-story a')).to_have_count(4)
        expect(page.locator('.acq-actions li')).to_have_count(3)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
        page.locator('.acq input').fill('BankID')
        expect(page.locator('#acq-issue option')).to_have_count(1)
        page.locator('[data-channel="flow"]').click()
        expect(page.locator('.acq-story')).to_have_count(1)
        expect(page.locator('.acq-story')).to_contain_text('BankID')
        page.locator('[data-latest]').press('Enter')
        expect(page.locator('#acq-issue option')).to_have_count(2)
        page.locator('#acq-issue').select_option('start')
        expect(page.locator('.acq-story a')).to_have_count(3)
        expect(page.locator('#acq-head')).to_have_text('Första rapporten')
        page.locator('[data-latest]').press('Enter')
        expect(page.locator('#acq-head')).to_have_text(items[0]['headline'])
        page.reload()
        expect(page.locator('#acq-head')).to_have_text(items[0]['headline'])
        page.close()
        print('PASS digital kundanskaffning', width, flush=True)
    browser.close()
