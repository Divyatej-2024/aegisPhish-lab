"""Browser checks for the Aegis Phish Lab front end."""
import os

import pytest
from playwright.sync_api import Page, expect

BASE_URL = os.getenv("AEGISPHISH_BASE_URL", "http://127.0.0.1:3000")
PAGES = ["/", "/training", "/training#case-1", "/training#library", "/training#coach", "/curriculum", "/curriculum/cryptography", "/ctf",
         "/legal", "/privacy", "/terms", "/security", "/copyright", "/acceptable-use"]

# WCAG AA contrast of every piece of visible text against its own background.
CONTRAST = """() => {
  const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgb = (c) => { canvas.clearRect(0, 0, 1, 1); canvas.fillStyle = c; canvas.fillRect(0, 0, 1, 1); return [...canvas.getImageData(0, 0, 1, 1).data]; };
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const bad = [];
  for (const el of document.querySelectorAll('body *')) {
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    if (!el.getClientRects().length || ['SCRIPT', 'STYLE', 'OPTION'].includes(el.tagName) || el.disabled) continue;
    let node = el, back = [0, 0, 0, 0];
    while (node && back[3] < 255) { back = rgb(getComputedStyle(node).backgroundColor); node = node.parentElement; }
    if (back[3] < 255) back = [255, 255, 255, 255];
    const [a, b] = [lum(rgb(getComputedStyle(el).color)), lum(back)].sort((x, y) => y - x);
    const ratio = (a + 0.05) / (b + 0.05);
    if (ratio < 4.5) bad.push(`${el.tagName} "${el.textContent.trim().slice(0, 30)}" ${ratio.toFixed(2)}`);
  }
  return bad;
}"""


@pytest.fixture(autouse=True)
def no_page_errors(page: Page):
    errors: list[str] = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    yield
    assert not errors, " | ".join(errors)


@pytest.mark.parametrize("path", PAGES)
@pytest.mark.parametrize("scheme", ["light", "dark"])
def test_pages_fit_and_are_readable(page: Page, path: str, scheme: str) -> None:
    page.emulate_media(color_scheme=scheme)
    for width in (360, 768, 1365):
        page.set_viewport_size({"width": width, "height": 900})
        page.goto(BASE_URL + path)
        expect(page.get_by_role("heading", level=1)).to_have_count(1)
        extra = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        assert extra <= 0, f"{path} is {extra}px too wide at {width}px"
    assert page.evaluate(CONTRAST) == []


def solve_until_decision(page: Page) -> None:
    page.get_by_role("button", name="Inspect", exact=False).first.click()
    page.get_by_role("button", name="Continue to verify").click()
    page.locator(".compare .primary").click()
    page.get_by_role("button", name="Continue to decide").click()


def test_a_risky_choice_can_be_put_right(page: Page) -> None:
    page.goto(f"{BASE_URL}/training#case-1")
    solve_until_decision(page)
    page.get_by_role("button", name="Reply with your password.").click()
    expect(page.get_by_role("heading", name="Risky choice")).to_be_focused()
    page.get_by_role("link", name="Progress").click()
    expect(page.get_by_role("heading", level=1)).to_have_text("1 done, 1 needs another look")
    page.reload()
    page.get_by_role("button", name="Retry credential requests").click()
    solve_until_decision(page)
    page.get_by_role("button", name="Report the message and open the official service separately.").click()
    expect(page.get_by_role("heading", name="Safe choice")).to_be_visible()
    page.get_by_role("button", name="Next case").click()
    expect(page).to_have_url(f"{BASE_URL}/training#case-2")
    page.go_back()
    page.get_by_role("link", name="Progress").click()
    expect(page.get_by_role("heading", level=1)).to_have_text("1 of 126 handled safely")


def test_copy_a_case_report(page: Page, context) -> None:
    context.grant_permissions(["clipboard-read", "clipboard-write"])
    page.goto(f"{BASE_URL}/training#case-2")
    page.locator(".compare .primary").click()
    page.get_by_role("button", name="Continue to verify").click()
    page.locator(".compare .primary").click()
    page.get_by_role("button", name="Continue to decide").click()
    page.get_by_role("button", name="Verify it using the established purchasing process.").click()
    page.get_by_role("textbox").first.fill("No purchase order matches")
    page.get_by_role("button", name="Copy case report").click()
    expect(page.get_by_text("Report copied")).to_be_visible()
    report = page.evaluate("navigator.clipboard.readText()")
    assert report.startswith("# Case report: Invoice verification") and "No purchase order matches" in report


def test_ctf_does_not_give_the_answer_away(page: Page) -> None:
    page.goto(f"{BASE_URL}/ctf")
    card = page.locator(".questions > li").first
    card.get_by_label("Your answer").fill("encryption")
    card.get_by_role("button", name="Check answer").click()
    expect(card.get_by_text("Not quite.")).to_be_visible()
    expect(card.get_by_text("Encoding changes representation")).to_have_count(0)
    card.get_by_label("Your answer").fill("Encoding.")
    card.get_by_role("button", name="Check answer").click()
    expect(card.get_by_text("Correct.")).to_be_visible()
    page.reload()
    expect(page.get_by_role("heading", level=1)).to_contain_text("1 of")


def test_home_page_case_and_old_addresses(page: Page) -> None:
    page.goto(BASE_URL)
    page.get_by_role("button", name="Check the purchasing ledger").click()
    page.get_by_role("button", name="Pay it before the deadline.").click()
    expect(page.get_by_text("Risky choice.")).to_be_visible()
    for old in ("/login", "/register", "/dashboard"):
        page.goto(BASE_URL + old)
        expect(page).to_have_url(f"{BASE_URL}/training")
