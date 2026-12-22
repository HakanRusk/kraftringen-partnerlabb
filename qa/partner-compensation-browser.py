"""Conditional financial views, persistent admin settings and exact partner preview."""
import asyncio, os, re
from playwright.async_api import async_playwright, expect
BASE=os.environ.get('PARTNERLABB_QA_URL','http://127.0.0.1:8000/')
async def main():
    async with async_playwright() as pw:
        browser=await pw.chromium.launch()
        for width in (1440,390,320):
            context=await browser.new_context(viewport={'width':width,'height':900})
            page=await context.new_page()
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            await page.goto(BASE+'#test-users')
            await page.locator('[data-pu-login="demo-admin"]').click()
            await page.evaluate("Portal.openPartnerWork('estate1','partner-detail')")
            await page.get_by_role('button',name='Ersättningsvillkor',exact=True).click()
            await page.get_by_label('Från månad',exact=True).fill('2026-01')
            await page.get_by_role('button',name='Spara villkor',exact=True).click()
            await expect(page.locator('#portal-dialog')).not_to_be_visible()
            await page.reload()
            await page.get_by_role('button',name='Ersättningsvillkor',exact=True).click()
            await expect(page.locator('#comp-history')).to_contain_text('Ingen ersättning')
            await page.locator('#close-dialog').click()
            await page.get_by_role('button',name='Förhandsvisa',exact=True).click()
            snapshots={}
            for route in ('overview','partner-hub-results','property-results','movein-contracts','estate-home'):
                await page.evaluate('(route)=>Portal.go(route)',route)
                if route=='overview':
                    # Jämför hela vyerna först när rapportkortet har fått sitt svar.
                    cta=page.locator('#view .market-open .market-cta')
                    await expect(cta).to_be_visible()
                    await expect(cta).not_to_have_text('Hämtar …')
                content=await page.locator('#view').inner_text()
                assert not re.search(r'provision|kickback|ersättning|förskott|fakturaunderlag',content,re.I),(width,route)
                assert not re.search(r'provision|ersättning',await page.locator('#nav').inner_text(),re.I)
                assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,route)
                snapshots[route]=content
            await page.locator('#return-internal').click()
            await page.evaluate("Portal.prototypeUsers.signIn('demo-estate-manager')")
            for route,body in snapshots.items():
                await page.evaluate('(route)=>Portal.go(route)',route)
                if route=='overview':
                    # Jämför hela vyerna först när rapportkortet har fått sitt svar.
                    cta=page.locator('#view .market-open .market-cta')
                    await expect(cta).to_be_visible()
                    await expect(cta).not_to_have_text('Hämtar …')
                assert await page.locator('#view').inner_text()==body
            await page.goto(BASE+'#test-users')
            await page.locator('[data-pu-login="demo-admin"]').click()
            await expect(page.locator('#view h1')).to_have_text('Översikt')
            await page.evaluate("Portal.openPartnerWork('estate1','partner-detail')")
            await page.get_by_role('button',name='Ersättningsvillkor',exact=True).click()
            await page.locator('#compensation-form select[name="kind"]').select_option('other')
            await page.get_by_label('Från månad',exact=True).fill('2026-05')
            await page.get_by_label('Till månad (valfri)',exact=True).fill('2026-09')
            await page.get_by_role('button',name='Spara villkor',exact=True).click()
            await page.get_by_role('button',name='Förhandsvisa',exact=True).click()
            await page.evaluate("Portal.go('partner-hub-results')")
            await page.locator('.hub-tabs [data-go="property-results"]').click()
            await expect(page.locator('#view h1')).to_have_text('Ersättningar')
            assert not errors,errors
            await context.close()
            print(f'PASS compensation {width}px: admin save/reload, no disclosures, dated history and preview parity',flush=True)
        await browser.close()
asyncio.run(main())
