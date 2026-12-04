"""Exercise the booking form against the running Compose stack and save its real result."""

import re
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


with sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    page = browser.new_page(viewport={"width": 1360, "height": 950}, reduced_motion="reduce")
    page.goto("http://localhost:8080/")
    submit = page.locator("#submit")
    score = page.locator("#probability")
    expect(page.locator("h1")).to_be_visible()
    expect(submit).to_be_enabled()
    expect(score).not_to_have_text(re.compile(r"\d"))

    with page.expect_response("http://localhost:8080/predict", timeout=65_000) as request:
        submit.click()
    response = request.value
    assert response.ok and response.request.method == "POST"
    assert len(response.request.post_data_json) == 22
    prediction = response.json()
    assert round(prediction["cancellation_probability"] * 100, 1) == 12.6
    assert prediction["flag_for_follow_up"] is False
    expect(score).to_contain_text("12.6")
    expect(page.locator("#decision")).to_contain_text(re.compile(r"no follow.up", re.I))

    screenshots = Path("screenshots")
    screenshots.mkdir(exist_ok=True)
    page.screenshot(path=screenshots / "booking-panel.png", full_page=True, animations="disabled")
    page.set_viewport_size({"width": 390, "height": 844})
    expect(page.locator(".result")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth <= document.documentElement.clientWidth")
    page.screenshot(path=screenshots / "booking-panel-mobile.png", full_page=True, animations="disabled")

    lead_time = page.locator("[name=lead_time]")
    if not lead_time.is_visible():
        page.locator("#advanced summary").click()
    lead_time.fill("10")
    expect(score).not_to_have_text(re.compile(r"\d"))
    page.locator("#reset").click()
    expect(lead_time).to_have_value("1")
    expect(score).not_to_have_text(re.compile(r"\d"))
    browser.close()
