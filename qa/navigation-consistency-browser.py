"""Stable navigation and exact partner previews, including reload and narrow screens."""
import asyncio, os
from pathlib import Path
from playwright.async_api import async_playwright, expect
BASE=os.environ.get('PARTNERLABB_QA_URL','http://127.0.0.1:8000/')
OUT=Path(os.environ.get('PARTNERLABB_QA_SHOTS','/tmp/partnerlabb-shots'))
async def main():
    OUT.mkdir(parents=True,exist_ok=True)
    async with async_playwright() as pw:
        browser=await pw.chromium.launch()
        for width in (1440,390,320):
            context=await browser.new_context(viewport={'width':width,'height':900})
            page=await context.new_page()
            errors=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            await page.goto(BASE+'#test-users')
            await page.locator('[data-pu-login="demo-admin"]').click()
            menu=await page.locator('#nav').inner_text()
            for route in ('internal-orders','commerce-links','movein-contracts','partner-results','partners','price-admin','academy','support'):
                await page.evaluate('(route)=>Portal.go(route)',route)
                assert await page.locator('#nav').inner_text()==menu
                await expect(page.locator('#nav [aria-current="page"]')).to_have_count(1)
                assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,route)
            await page.locator('#role').select_option('partner')
            await page.locator('#partner').select_option('estate1')
            await expect(page.locator('#preview-user')).to_have_value('demo-estate-manager')
            lo_menu=await page.locator('#nav').inner_text()
            snapshots={}
            for route in ('overview','estate-home','movein-contracts','estate-cases','support','academy'):
                await page.evaluate('(route)=>Portal.go(route)',route)
                if route=='overview':
                    # Jämför hela vyerna först när rapportkortet har fått sitt svar.
                    cta=page.locator('#view .market-open .market-cta')
                    await expect(cta).to_be_visible()
                    await expect(cta).not_to_have_text('Hämtar …')
                assert await page.locator('#nav').inner_text()==lo_menu
                snapshots[route]=await page.locator('#view').inner_text()
                assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,route)
            await page.evaluate("Portal.go('movein-contracts')")
            await expect(page.locator('[data-mi-register]')).to_be_visible()
            await expect(page.locator('[data-mi-room]')).to_have_count(0)
            await page.screenshot(path=str(OUT/f'navigation-preview-lo-{width}.png'),full_page=True)
            await page.locator('#return-internal').click()
            assert await page.locator('#nav').inner_text()==menu
            await page.evaluate("Portal.prototypeUsers.signIn('demo-estate-manager')")
            for route,body in snapshots.items():
                await page.evaluate('(route)=>Portal.go(route)',route)
                if route=='overview':
                    # Jämför hela vyerna först när rapportkortet har fått sitt svar.
                    cta=page.locator('#view .market-open .market-cta')
                    await expect(cta).to_be_visible()
                    await expect(cta).not_to_have_text('Hämtar …')
                assert await page.locator('#nav').inner_text()==lo_menu
                assert await page.locator('#view').inner_text()==body,(width,route)
            await expect(page.locator('#portal-demo-controls')).to_be_hidden()
            await page.evaluate("Portal.prototypeUsers.signIn('demo-admin')")
            await page.locator('#role').select_option('partner')
            await page.locator('#partner').select_option('vast')
            await page.locator('#preview-user').select_option('demo-vast-seller-1')
            await page.reload()
            await expect(page.locator('#preview-user')).to_have_value('demo-vast-seller-1')
            await expect(page.locator('#nav [data-go="partner-hub-results"]')).to_have_count(1)
            await page.locator('#return-internal').click()
            await page.evaluate("Portal.openPartnerWork('vast','order-list')")
            await page.reload()
            assert await page.locator('#nav').inner_text()==menu
            await expect(page.locator('#role')).to_have_value('internal')
            await expect(page.locator('.ow-head h1')).to_have_text('Ordrar & resultat')
            assert not errors,errors
            await context.close()
            print(f'PASS stable navigation, exact Lo preview and seller/internal reload at {width}px',flush=True)
        await browser.close()
asyncio.run(main())
