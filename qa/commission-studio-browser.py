"""Integrated studio opens without cross-site authentication and exports real XLSX."""
import asyncio, os, zipfile
from playwright.async_api import async_playwright, expect
BASE=os.environ.get('PARTNERLABB_QA_URL','http://127.0.0.1:8000/')
async def main():
    async with async_playwright() as pw:
        browser=await pw.chromium.launch()
        context=await browser.new_context(accept_downloads=True)
        page=await context.new_page()
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)))
        await page.goto(BASE+'#test-users')
        await page.locator('[data-pu-login="demo-admin"]').click()
        await page.get_by_role('button',name='Provisionsmodeller',exact=True).click()
        frame=page.frame_locator('iframe')
        await expect(frame.locator('#title')).to_have_text('Partner & modell')
        for view,title in [('versions','Modellversioner'),('simulation','Simulering'),('comparison','Jämför versioner'),('tests','Beslut & tester'),('report','Provisionsrapport')]:
            await frame.locator('#nav [data-go="'+view+'"]').click()
            await expect(frame.locator('#title')).to_have_text(title)
        await frame.locator('#partner').select_option(label='Lindgården Fastigheter · Fastighetspartner')
        await frame.locator('#from').fill('2026-05')
        await frame.locator('#from').dispatch_event('change')
        await frame.locator('#to').fill('2026-09')
        await frame.locator('#to').dispatch_event('change')
        await expect(frame.locator('[data-export]')).to_have_count(5)
        async with page.expect_download() as event:
            await frame.locator('[data-export="2026-05"]').click()
        download=await event.value
        assert download.suggested_filename.endswith('2026-05.xlsx')
        with zipfile.ZipFile(await download.path()) as book:
            assert 'xl/workbook.xml' in book.namelist()
            assert 'Fakturaunderlag' in book.read('xl/workbook.xml').decode()
        # Year-crossing UI and actual downloads for all three partner types.
        for partner in ['f1','b1','e1']:
            await frame.locator('#partner').select_option(partner)
            await frame.locator('#nav [data-go="versions"]').click()
            await frame.locator('[data-addversion]').click()
            await expect(frame.locator('[name="from"]')).to_have_value('2027-01-01')
            await expect(frame.locator('[name="to"]')).to_have_value('2027-12-31')
            await frame.locator('#modelform button[type="submit"]').click()
            await frame.locator('#to').fill('2027-02')
            await frame.locator('#to').dispatch_event('change')
            await frame.locator('#from').fill('2026-12')
            await frame.locator('#from').dispatch_event('change')
            await frame.locator('#nav [data-go="report"]').click()
            await expect(frame.locator('[data-export]')).to_have_count(3)
            async with page.expect_download() as exported:
                await frame.locator('#exportsummary').click()
            workbook=await exported.value
            assert workbook.suggested_filename==f'DEMO-{partner}-2026-12-2027-02.xlsx'
            with zipfile.ZipFile(await workbook.path()) as book:
                from xml.etree import ElementTree as ET
                ns={'m':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
                strings=[''.join(t.itertext()) for t in ET.fromstring(book.read('xl/sharedStrings.xml')).findall('m:si',ns)]
                rows=ET.fromstring(book.read('xl/worksheets/sheet2.xml')).findall('m:sheetData/m:row',ns)
                assert len(rows)==4
                dates=[strings[int(row.find('m:c/m:v',ns).text)] for row in rows[1:]]
                assert dates==['2026-12','2027-01','2027-02'],dates
                assert len([n for n in book.namelist() if n.startswith('xl/worksheets/sheet') and n.endswith('.xml')])==5
        await page.get_by_role('button',name='Logga ut',exact=True).click()
        await expect(page.locator('iframe')).to_have_count(0)
        await page.goto(BASE+'admin-studio/index.html')
        await expect(page.get_by_role('heading',name='Öppna via administrationen')).to_be_visible()
        assert not errors,errors
        print('PASS integrated studio: six views, five months, three partner types across years with actual XLSX, logout, direct URL denial')
        await browser.close()
asyncio.run(main())
