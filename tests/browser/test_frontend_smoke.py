"""Browser checks for the Aegis Phish Lab front end."""
import json
import os

import pytest
from playwright.sync_api import Page, expect

BASE_URL = os.getenv("AEGISPHISH_BASE_URL", "http://127.0.0.1:3000")
PAGES = ["/", "/inbox", "/account", "/training", "/training#case-1", "/training#library", "/training#coach", "/curriculum", "/curriculum/cryptography", "/curriculum/networking", "/curriculum/operations", "/curriculum/architecture", "/curriculum/phishing",
         "/simulations", "/simulations#lab-helpdesk", "/checker", "/progress", "/ctf",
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
    # Colours are measured at rest, not halfway through a transition.
    page.emulate_media(color_scheme=scheme, reduced_motion="reduce")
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
    page.get_by_role("link", name="Board").click()
    expect(page.get_by_role("heading", level=1)).to_have_text("1 done, 1 needs another look")
    page.reload()
    page.get_by_role("button", name="Retry credential requests").click()
    solve_until_decision(page)
    page.get_by_role("button", name="Report the message and open the official service separately.").click()
    expect(page.get_by_role("heading", name="Safe choice")).to_be_visible()
    page.get_by_role("button", name="Next case").click()
    expect(page).to_have_url(f"{BASE_URL}/training#case-2")
    page.go_back()
    page.get_by_role("link", name="Board").click()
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
    card = page.locator(".questions > li", has_text="Encoding is not encryption")
    card.get_by_label("Your answer").fill("encryption")
    card.get_by_role("button", name="Check answer").click()
    expect(card.get_by_text("Not quite.")).to_be_visible()
    expect(card.get_by_text("Encoding changes representation")).to_have_count(0)
    card.get_by_label("Your answer").fill("Encoding.")
    card.get_by_role("button", name="Check answer").click()
    expect(card.get_by_text("Correct.")).to_be_visible()
    page.reload()
    expect(page.get_by_role("heading", level=1)).to_contain_text("1 of")


def test_a_lesson_is_marked_and_saved(page: Page) -> None:
    page.goto(f"{BASE_URL}/curriculum")
    expect(page.get_by_role("heading", level=1)).to_have_text("0 of 97 lessons finished")
    page.get_by_label("Search lessons").fill("shadowing")
    expect(page.get_by_text("1 of 97 lessons")).to_be_visible()
    page.get_by_role("link", name="Reviewing firewall rules").click()
    lesson = page.locator("#infrastructure-3")
    lesson.get_by_label("Your answer").fill("1")
    lesson.get_by_role("button", name="Check answer").click()
    expect(lesson.get_by_text("Not quite.")).to_be_visible()
    lesson.get_by_label("Your answer").fill("Rule 2")
    lesson.get_by_role("button", name="Check answer").click()
    expect(lesson.get_by_text("Correct.")).to_be_visible()
    page.goto(f"{BASE_URL}/curriculum")
    expect(page.get_by_role("heading", level=1)).to_have_text("1 of 97 lessons finished")
    page.get_by_role("button", name="Clear my lessons").click()
    page.get_by_role("button", name="Yes, clear them").click()
    expect(page.get_by_role("heading", level=1)).to_have_text("0 of 97 lessons finished")


def test_a_simulation_has_consequences_and_can_be_retried(page: Page) -> None:
    page.goto(f"{BASE_URL}/simulations")
    page.get_by_role("link", name="Approve sign-in?").click()
    page.get_by_role("button", name="Approve one, so the buzzing stops").click()
    expect(page.get_by_role("heading", name="Harm done")).to_be_focused()
    safe = ["Deny them, and report it now", "Hang up, and call IT on the usual number", "New unique password, sign out everywhere, and use a passkey or number matching"]
    page.get_by_role("button", name="What happens next").click()
    page.get_by_role("button", name=safe[1]).click()
    page.get_by_role("button", name="What happens next").click()
    page.get_by_role("button", name=safe[2]).click()
    page.get_by_role("button", name="See how it ended").click()
    expect(page.get_by_role("heading", level=1)).to_have_text("2 of 3 steps handled safely")
    page.get_by_role("button", name="Try it again").click()
    for choice in safe:
        page.get_by_role("button", name=choice).click()
        page.get_by_role("button", name="What happens next").or_(page.get_by_role("button", name="See how it ended")).click()
    expect(page.get_by_role("heading", level=1)).to_have_text("Attack stopped")
    page.goto(f"{BASE_URL}/progress")
    expect(page.locator(".totals li", has_text="Attacks stopped")).to_contain_text("1 of 8")


def test_the_checker_keeps_the_message_in_the_browser(page: Page) -> None:
    page.goto(f"{BASE_URL}/checker", wait_until="networkidle")
    sent: list[str] = []
    page.on("request", lambda request: "/_next/static/" in request.url or sent.append(request.url))
    page.get_by_label("Message").fill("From: a@b.example\n\n<img src=x onerror=alert(1)> Please buy gift cards: https://b.example.evil.example/x")
    page.get_by_role("button", name="Check it").click()
    expect(page.get_by_role("heading", name="2 strong warning signs")).to_be_visible()
    expect(page.locator(".results img, .results a")).to_have_count(0)
    page.wait_for_timeout(500)
    assert sent == []


def test_evidence_can_be_decoded_on_the_page(page: Page) -> None:
    page.goto(f"{BASE_URL}/ctf")
    card = page.locator(".questions > li", has_text="Base64 drop")
    page.get_by_label("Text to decode").fill(card.locator(".artifact").inner_text())
    flag = page.locator(".decoder output")
    expect(flag).to_have_text("CTF{base64_mastery}")
    card.get_by_label("Your answer").fill(flag.inner_text())
    card.get_by_role("button", name="Check answer").click()
    expect(card.get_by_text("Correct.")).to_be_visible()


def test_the_deck_works_with_and_without_webgl(page: Page) -> None:
    page.goto(BASE_URL)
    page.locator(".deck-labels").get_by_role("link", name="Simulations").focus()
    page.keyboard.press("Enter")
    expect(page).to_have_url(f"{BASE_URL}/simulations")
    page.add_init_script("HTMLCanvasElement.prototype.getContext = () => null")
    page.goto(BASE_URL)
    page.wait_for_timeout(1500)
    expect(page.locator(".deck.live")).to_have_count(0)
    page.locator(".deck-labels").get_by_role("link", name="CTF").click()
    expect(page).to_have_url(f"{BASE_URL}/ctf")


def test_home_page_case_and_old_addresses(page: Page) -> None:
    page.goto(BASE_URL)
    page.get_by_role("button", name="Check the purchasing ledger").click()
    page.get_by_role("button", name="Pay it before the deadline.").click()
    expect(page.get_by_text("Risky choice.")).to_be_visible()
    for old in ("/login", "/register", "/dashboard"):
        page.goto(BASE_URL + old)
        expect(page).to_have_url(f"{BASE_URL}/training")


def handle_message(page: Page, genuine: bool) -> None:
    page.get_by_role("button", name="It's genuine" if genuine else "Report it").click()
    page.get_by_role("button", name="Next message").or_(page.get_by_role("button", name="See your score")).click()


def test_an_inbox_round_adapts_and_is_saved(page: Page) -> None:
    page.goto(f"{BASE_URL}/inbox")
    page.get_by_role("button", name="Open your first inbox").click()
    first = page.locator("#message-title").inner_text()
    for number in range(8):
        expect(page.get_by_role("heading", level=1)).to_have_text(f"{number} of 8 checked")
        # Level 1 tricks are a stranger's address or a request for a password.
        trusted = page.locator(".contacts dd").all_inner_texts()
        sender = page.locator(".message dd").first.inner_text()
        genuine = any(sender.endswith(f"@{domain}>") for domain in trusted) and "password" not in page.locator(".message-body").inner_text()
        handle_message(page, genuine)
    expect(page.get_by_role("heading", level=1)).to_have_text("8 of 8 right")
    expect(page.get_by_text("You move up to level 2.")).to_be_visible()
    page.reload()
    page.get_by_role("button", name="Start a level 2 inbox").click()
    subjects = {first}
    for _ in range(3):
        subjects.add(page.locator("#message-title").inner_text())
        handle_message(page, True)
    assert len(subjects) > 1


def test_messages_arrive_over_time(page: Page) -> None:
    page.clock.install()
    page.goto(f"{BASE_URL}/inbox")
    page.get_by_role("button", name="Open your first inbox").click()
    expect(page.locator(".mail-list li")).to_have_count(2)
    for count in range(3, 9):
        page.clock.run_for(2_600)
        expect(page.locator(".mail-list li")).to_have_count(count)
    expect(page.get_by_text("All messages are here")).to_be_visible()


def test_clearing_progress_asks_first(page: Page) -> None:
    page.goto(BASE_URL)
    page.evaluate("localStorage.setItem('enphisim.training.v1.local', '{\"1\":0}')")
    page.goto(f"{BASE_URL}/training")
    page.get_by_role("button", name="Clear my progress").click()
    page.get_by_role("button", name="Cancel").click()
    expect(page.get_by_role("heading", level=1)).to_have_text("1 of 126 handled safely")
    page.get_by_role("button", name="Clear my progress").click()
    page.get_by_role("button", name="Yes, clear them").click()
    expect(page.get_by_role("heading", level=1)).to_have_text("126 cases to investigate")


class FakeSupabase:
    """Just enough of the Supabase API to test the browser side of accounts."""

    def __init__(self) -> None:
        self.answers: dict[int, int] = {}
        self.state: dict | None = None
        self.refreshes = 0
        self.deleted = False
        self.expired = False

    def __call__(self, route) -> None:
        request = route.request
        path = request.url.split("supabase.co", 1)[1]
        cors = {"access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*"}
        reply = lambda status, body=None: route.fulfill(status=status, headers=cors, body="" if body is None else json.dumps(body), content_type="application/json")
        if request.method == "OPTIONS":
            return reply(204)
        body = request.post_data_json if request.post_data else None
        if path.startswith("/auth/v1/otp"):
            return reply(200, {})
        if path.startswith("/auth/v1/verify"):
            return reply(200, self.session()) if body["token"] == "123456" else reply(403, {})
        if path.startswith("/auth/v1/token"):
            self.refreshes += 1
            return reply(400, {}) if self.expired else reply(200, self.session())
        if not request.headers.get("authorization", "").startswith("Bearer good"):
            return reply(401, {})
        if path.startswith("/auth/v1/user"):
            return reply(200, {"id": "u1", "email": "divya@example.com"})
        if path.startswith("/auth/v1/logout"):
            return reply(204)
        if "aegis_delete_account" in path:
            self.deleted = True
            return reply(204)
        if "aegis_training_progress" in path:
            if request.method == "GET":
                return reply(200, [{"lesson_id": k, "answer_index": v} for k, v in self.answers.items()])
            if request.method == "DELETE":
                self.answers = {}
            else:
                self.answers.update({row["lesson_id"]: row["answer_index"] for row in body})
            return reply(201)
        if request.method == "GET":
            return reply(200, [self.state] if self.state else [])
        self.state = None if request.method == "DELETE" else body
        return reply(201)

    @staticmethod
    def session() -> dict:
        return {"access_token": "good", "refresh_token": "r", "expires_in": 3600}


accounts_on = pytest.mark.skipif(os.getenv("AEGISPHISH_ACCOUNTS") != "1", reason="the site was built without Supabase settings")


def sign_in(page: Page) -> None:
    page.goto(f"{BASE_URL}/account")
    page.get_by_label("Email address").fill("divya@example.com")
    page.get_by_role("button", name="Email me a code").click()
    page.get_by_label("Code from the email").fill("123456")
    page.get_by_role("button", name="Sign in").click()
    expect(page.get_by_text("Signed in as divya@example.com")).to_be_visible()


@accounts_on
def test_progress_follows_the_account(page: Page, browser) -> None:
    server = FakeSupabase()
    server.answers = {2: 1}
    page.route("**/*.supabase.co/**", server)
    page.goto(BASE_URL)
    page.evaluate("localStorage.setItem('enphisim.training.v1.local', '{\"1\":0,\"2\":0}')")
    page.goto(f"{BASE_URL}/account")
    page.get_by_label("Email address").fill("divya@example.com")
    page.get_by_role("button", name="Email me a code").click()
    page.get_by_label("Code from the email").fill("000000")
    page.get_by_role("button", name="Sign in").click()
    expect(page.get_by_text("That code is wrong or has expired.")).to_be_visible()
    page.get_by_label("Code from the email").fill("123 456")
    page.get_by_role("button", name="Sign in").click()
    expect(page.get_by_text("Signed in as divya@example.com")).to_be_visible()
    assert server.answers == {1: 0, 2: 1}, "the account's own answer wins, and the new one is added"
    assert page.evaluate("localStorage.getItem('enphisim.training.v1.local')") == "{}"

    other = browser.new_page()
    other.route("**/*.supabase.co/**", server)
    sign_in(other)
    other.get_by_role("link", name="See your progress").click()
    cases = other.locator(".totals li", has_text="Cases handled safely")
    expect(cases).to_contain_text("2 of 126")
    other.reload()
    expect(cases).to_contain_text("2 of 126")
    other.close()

    page.goto(f"{BASE_URL}/ctf")
    card = page.locator(".questions > li", has_text="Encoding is not encryption")
    card.get_by_label("Your answer").fill("encoding")
    card.get_by_role("button", name="Check answer").click()
    expect(page.get_by_role("heading", level=1)).to_contain_text("1 of")
    page.goto(f"{BASE_URL}/curriculum/fundamentals")
    lesson = page.locator("#fundamentals-1")
    lesson.get_by_label("Your answer").fill("c")
    lesson.get_by_role("button", name="Check answer").click()
    expect(page.get_by_text("1 of 5 lessons finished")).to_be_visible()
    page.reload()
    expect(page.get_by_text("1 of 5 lessons finished")).to_be_visible()
    assert server.state["ctf_solved"] == ["CRYPTO-01", "fundamentals-1"]
    page.goto(f"{BASE_URL}/account")
    page.get_by_role("button", name="Sign out").click()
    page.goto(f"{BASE_URL}/training")
    expect(page.get_by_role("heading", level=1)).to_have_text("126 cases to investigate")


@accounts_on
def test_expired_and_deleted_accounts(page: Page) -> None:
    server = FakeSupabase()
    page.route("**/*.supabase.co/**", server)
    sign_in(page)
    expire = "() => { const k = 'enphisim.training.v1.auth'; const s = JSON.parse(localStorage.getItem(k)); s.expires_at = 0; localStorage.setItem(k, JSON.stringify(s)); }"
    page.evaluate(expire)
    page.goto(f"{BASE_URL}/account")
    expect(page.get_by_text("Signed in as")).to_be_visible()
    assert server.refreshes == 1
    page.get_by_role("button", name="Delete my account").click()
    page.get_by_role("button", name="Yes, delete it").click()
    expect(page.get_by_role("heading", name="Save your progress online")).to_be_visible()
    assert server.deleted

    sign_in(page)
    page.evaluate(expire)
    server.expired = True
    page.goto(f"{BASE_URL}/account")
    expect(page.get_by_text("You have been signed out.")).to_be_visible()
    expect(page.get_by_label("Email address")).to_be_visible()
