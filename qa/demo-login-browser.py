"""Lokal demo. Kontrollera formulär, kontoväljare och historik med tangentbord och pekinmatning."""
import os
from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get("PARTNERLABB_QA_URL", "http://127.0.0.1:8000/").rstrip("/") + "/"
LABEL = "Prova portalen med testanvändare"
SIZES = [(1440, 960), (768, 1024), (1024, 768), (390, 844), (375, 667), (320, 568)]


def check_page(page, touch):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    press = page.keyboard.press
    entry = page.get_by_role("button", name=LABEL, exact=True)
    form = page.locator("#pu-login-form")
    email = form.locator('[name="email"]')
    password = form.locator('[name="password"]')
    submit = form.get_by_role("button", name="Logga in", exact=True)
    back = page.get_by_role("button", name="Till inloggningen")
    logout = page.get_by_role("button", name="Logga ut", exact=True)
    cards = page.locator("[data-pu-login]")

    def activate(control):
        if touch:
            control.tap()
        else:
            control.click()

    def fits():
        page.evaluate("document.fonts.ready")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), page.viewport_size

    def login():
        expect(form).to_be_visible()
        expect(page.locator('#view [data-go="test-users"], #view a[href$="#test-users"]')).to_have_count(1)
        expect(entry).to_be_visible()
        assert entry.bounding_box()["height"] >= 44
        fits()

    def picker():
        expect(page.get_by_role("heading", name="Testanvändare", exact=True)).to_be_visible()
        expect(cards).to_have_count(14)
        assert page.url.endswith("#test-users")
        fits()

    page.goto(BASE)
    login()
    activate(email)
    press("Tab")
    expect(password).to_be_focused()
    press("Tab")
    expect(submit).to_be_focused()
    press("Tab")
    expect(entry).to_be_focused()
    assert entry.evaluate("el => el.matches(':focus-visible') && getComputedStyle(el).outlineStyle !== 'none'")
    press("Shift+Tab")
    expect(submit).to_be_focused()
    press("Tab")
    press("Enter")
    picker()
    expect(page.locator("#view")).to_be_focused()
    press("Tab")
    expect(back).to_be_focused()
    press("Tab")
    expect(cards.first).to_be_focused()
    press("Shift+Tab")
    press("Space")
    login()

    activate(entry)
    picker()
    page.go_back()
    login()
    page.go_forward()
    picker()
    activate(back)
    login()
    email.fill("alex@exempelkommun.example")
    password.fill("fel")
    press("Enter")
    alert = form.get_by_role("alert")
    expect(alert).to_be_focused()
    expect(alert).to_contain_text(LABEL)
    password.fill("demo")
    activate(submit)
    expect(logout).to_be_visible()
    assert page.url.endswith("#customer-home")
    activate(logout)
    login()

    page.goto(BASE + "#test-users")
    picker()
    activate(page.locator('[data-pu-login="demo-vast-seller-1"]'))
    expect(page.locator("#profile-role")).to_have_text("Partner · säljare")
    page.reload()
    expect(page.locator("#profile-role")).to_have_text("Partner · säljare")
    activate(logout)
    login()
    assert not errors, errors


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for width, height in SIZES:
            touch = width <= 1024
            context = browser.new_context(viewport={"width": width, "height": height},
                                          is_mobile=touch, has_touch=touch)
            try:
                check_page(context.new_page(), touch)
                print(f"OK demoinloggning {width} × {height}")
            finally:
                context.close()
        browser.close()
