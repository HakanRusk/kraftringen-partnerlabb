"""Shared customer/order/price/commission flows using only fictive local data."""
import asyncio, os, zipfile
from playwright.async_api import async_playwright, expect
BASE = os.environ.get('PARTNERLABB_QA_URL', 'http://127.0.0.1:8000/')

async def main():
    async with async_playwright() as pw:
        browser = await pw.chromium.launch()
        context = await browser.new_context(accept_downloads=True)
        page = await context.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        await page.goto(BASE + '#test-users')
        await page.locator('[data-pu-login="demo-admin"]').click()
        await page.get_by_role('button', name='Testdata & affärsdatum', exact=True).click()
        await page.get_by_role('button', name='Installera testpaket 2026–2027', exact=True).click()
        await expect(page.locator('#co-clock')).to_be_visible()
        await page.locator('#co-clock [name="date"]').fill('2027-01-01')
        await page.locator('#co-clock button').click()
        await page.get_by_role('button', name='Öppna årsskiftesutkast', exact=True).click()
        await expect(page.locator('#ow-order-form')).to_contain_text('Aktuellt pris på affärsdatum 2027-01-01')
        await page.locator('#ow-order-form [value="draft"]').click()
        await expect(page.locator('#ow-order-form [role="alert"]')).to_contain_text('Priset har ändrats')
        await page.locator('[name="acceptPrice"]').check()
        await page.locator('#ow-order-form [value="draft"]').click()
        await expect(page.locator('#ow-order-form')).to_be_hidden()
        # Return to the internal workspace through the actual demo selector.
        await page.get_by_role('combobox', name='Demovy', exact=True).select_option('internal')
        await page.goto(BASE + '#commerce-demo')
        await page.locator('#co-clock [name="date"]').fill('2027-03-31')
        await page.locator('#co-clock button').click()
        await page.goto(BASE + '#commerce-links')
        await page.locator('[data-co-deal="unified-open-0"]').click()
        await expect(page.locator('#ow-order-form')).to_be_visible()
        await page.locator('#ow-order-form [value="draft"]').click()
        await expect(page.locator('#ow-order-form')).to_be_hidden()
        await page.get_by_role('combobox', name='Demovy', exact=True).select_option('internal')
        await page.goto(BASE + '#commission-models')
        await expect(page.locator('[data-co-select="partner"]')).to_have_value('vast')
        await expect(page.locator('#view')).to_contain_text('9 600 kr')
        async with page.expect_download() as downloaded:
            await page.locator('[data-co-excel="vast|2026-12"]').click()
        book = await downloaded.value
        with zipfile.ZipFile(await book.path()) as archive:
            xml = archive.read('xl/workbook.xml').decode()
            assert all(name in xml for name in ['Rapport', 'Orderrader', 'Modeller'])
        await page.goto(BASE + '#channel-economics')
        await expect(page.locator('#view')).to_contain_text('2 900 kr')
        await page.locator('#co-coverage input[value="Webb"]').uncheck()
        await page.locator('#co-coverage button').click()
        await expect(page.locator('#view')).to_contain_text('Underlag saknas: kontrollera kostnadstäckning')
        await page.reload()
        await expect(page.locator('#co-coverage input[value="Webb"]')).not_to_be_checked()
        await page.goto(BASE + '#test-users')
        await page.locator('[data-pu-login="demo-vast-manager"]').click()
        await page.goto(BASE + '#shared-commission')
        await expect(page.locator('#view')).to_contain_text('9 600 kr')
        await expect(page.locator('[data-co-approve]')).to_have_count(0)
        await page.goto(BASE + '#price-admin')
        await expect(page.get_by_role('heading', name='Prisadministration', exact=True)).to_have_count(0)
        assert not errors, errors
        await browser.close()
        print('PASS shared browser flow: year-end draft review, CRM order, XLSX, channel coverage, reload and partner roles')

asyncio.run(main())
